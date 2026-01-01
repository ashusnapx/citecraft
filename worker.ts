import { Worker } from "bullmq";
import { prisma } from "./lib/db";
import { parseResponse } from "./lib/analysis/parser";
import * as dotenv from "dotenv";

dotenv.config();

const connection = {
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
};

console.log("Starting AI Worker...");

const worker = new Worker(
  "ai-runs",
  async (job) => {
    const { runId, categoryId, prompts } = job.data;
    const log = async (msg: string, level: string = "INFO") => {
      console.log(`[Run ${runId}] ${msg}`);
      await prisma.runLog.create({
        data: { runId, message: msg, level },
      });
    };

    await log(`Starting analysis for Category ID: ${categoryId}`);

    try {
      // Fetch API Key from DB or Env
      const configKey = await prisma.config.findUnique({
        where: { key: "GEMINI_API_KEY" },
      });
      const apiKey = configKey?.value || process.env.GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error("No Gemini API Key found in Settings or Environment");
      }

      // Dynamic AI Provider
      const ai = new (await import("./lib/ai/gemini")).GeminiProvider({
        apiKey,
      });

      const brands = await prisma.brand.findMany({ where: { categoryId } });
      await log(
        `Found ${brands.length} brands to track: ${brands
          .map((b: { name: string }) => b.name)
          .join(", ")}`
      );

      await prisma.run.update({
        where: { id: runId },
        data: { status: "PROCESSING" },
      });

      for (const [index, prompt] of prompts.entries()) {
        // Check for cancellation
        const currentRun = await prisma.run.findUnique({
          where: { id: runId },
          select: { status: true },
        });
        if (currentRun?.status === "CANCELLED") {
          await log("Run cancelled by user. Stopping worker.", "WARN");
          return;
        }

        await log(`[${index + 1}/${prompts.length}] Generating: "${prompt}"`);

        // Artificial delay to avoid rate limits (Safe buffer for Free Tier)
        await new Promise((r) => setTimeout(r, 6000));

        try {
          const content = await ai.generateResponse(prompt);
          await log(`Received response (${content.length} chars). Parsing...`);

          const result = await prisma.result.create({
            data: {
              runId,
              content,
              provider: ai.providerName,
              model: "default",
            },
          });

          const mentions = parseResponse(content, brands);

          if (mentions.length > 0) {
            await prisma.mention.createMany({
              data: mentions.map((m) => ({
                resultId: result.id,
                brandId: m.brandId,
                rank: m.rank,
                sentiment: m.sentiment,
                context: m.context,
              })),
            });
            await log(`Found ${mentions.length} mentions.`);
          } else {
            await log(`No mentions found in response.`, "WARN");
          }
        } catch (err: any) {
          await log(`Failed prompt "${prompt}": ${err.message}`, "ERROR");
        }
      }

      await prisma.run.update({
        where: { id: runId },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
      await log(`Run Completed Successfully.`);
    } catch (err: any) {
      await log(`Run Failed: ${err.message}`, "ERROR");
      await prisma.run.update({
        where: { id: runId },
        data: { status: "FAILED" },
      });
    }
  },
  { connection, concurrency: 1 }
);

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed with ${err.message}`);
});
