import { Worker } from "bullmq";
import { prisma } from "./lib/db";
import { createAIProvider } from "./lib/ai/factory";
import { parseResponse } from "./lib/analysis/parser";
import * as dotenv from "dotenv";

dotenv.config();

const connection = {
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
};

const ai = createAIProvider();

console.log("Starting AI Worker...");

const worker = new Worker(
  "ai-runs",
  async (job) => {
    const { runId, categoryId, prompts } = job.data;
    console.log(`Processing Run ${runId} for Category ${categoryId}`);

    try {
      const brands = await prisma.brand.findMany({ where: { categoryId } });

      // Update status to processing
      await prisma.run.update({
        where: { id: runId },
        data: { status: "PROCESSING" },
      });

      for (const prompt of prompts) {
        console.log(`Generating for prompt: ${prompt}`);

        // Artificial delay to avoid rate limits (free tier)
        await new Promise((r) => setTimeout(r, 4000));

        try {
          const content = await ai.generateResponse(prompt);

          // Save raw result
          const result = await prisma.result.create({
            data: {
              runId,
              content,
              provider: ai.providerName,
              model: "default",
            },
          });

          // Parse mentions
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
          }
        } catch (err) {
          console.error(`Failed prompt "${prompt}":`, err);
          // Continue to next prompt even if one fails
        }
      }

      await prisma.run.update({
        where: { id: runId },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
      console.log(`Run ${runId} Completed`);
    } catch (err) {
      console.error(`Run ${runId} Failed:`, err);
      await prisma.run.update({
        where: { id: runId },
        data: { status: "FAILED" },
      });
    }
  },
  { connection, concurrency: 1 }
); // Concurrency 1 for free tier safety

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed with ${err.message}`);
});
