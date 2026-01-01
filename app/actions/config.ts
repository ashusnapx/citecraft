"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateConfig(formData: FormData) {
  const apiKey = formData.get("apiKey") as string;

  // Save or update GEMINI_API_KEY
  await prisma.config.upsert({
    where: { key: "GEMINI_API_KEY" },
    update: { value: apiKey },
    create: { key: "GEMINI_API_KEY", value: apiKey },
  });

  revalidatePath("/dashboard/settings");
}

export async function getConfig(key: string) {
  const config = await prisma.config.findUnique({ where: { key } });
  return config?.value || "";
}
