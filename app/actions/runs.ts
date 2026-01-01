"use server";

import { prisma } from "@/lib/db";
import { runQueue } from "@/lib/queue";
import { generatePromptsForCategory } from "@/lib/prompts";
import { revalidatePath } from "next/cache";

export async function triggerRun(categoryId: string) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!category) throw new Error("Category not found");

  // Create Run Record
  const run = await prisma.run.create({
    data: {
      categoryId,
      status: "PENDING",
    },
  });

  // Generate prompts
  const prompts = generatePromptsForCategory(category);

  // Add job to queue
  await runQueue.add("process-run", {
    runId: run.id,
    categoryId: categoryId,
    prompts,
  });

  revalidatePath("/dashboard");
}
