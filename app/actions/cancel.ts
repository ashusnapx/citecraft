"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function cancelRun(runId: string, categoryId: string) {
  await prisma.run.update({
    where: { id: runId },
    data: { status: "CANCELLED" },
  });

  await prisma.runLog.create({
    data: {
      runId,
      message: "Run cancellation requested by user.",
      level: "WARN",
    },
  });

  revalidatePath(`/dashboard/category/${categoryId}`);
}
