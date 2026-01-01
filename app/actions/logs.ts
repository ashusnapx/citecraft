"use server";

import { prisma } from "@/lib/db";

export async function getRunLogs(runId: string) {
  return await prisma.runLog.findMany({
    where: { runId },
    orderBy: { createdAt: "asc" },
  });
}
