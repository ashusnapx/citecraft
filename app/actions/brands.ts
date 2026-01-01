"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createBrand(formData: FormData) {
  const name = formData.get("name") as string;
  const aliasesRaw = formData.get("aliases") as string;
  const color = formData.get("color") as string;
  const categoryId = formData.get("categoryId") as string;
  const isUserBrand = formData.get("isUserBrand") === "on";

  const aliases = aliasesRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.brand.create({
    data: {
      name,
      aliases,
      color,
      isUserBrand,
      categoryId,
    },
  });

  revalidatePath("/dashboard");
}
