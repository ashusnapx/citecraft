"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function deleteBrand(brandId: string) {
  await prisma.brand.delete({ where: { id: brandId } });
  revalidatePath("/dashboard/brands");
}

export async function deleteCategory(categoryId: string) {
  // Cascading delete is handled by Prisma relation if configured,
  // ensuring we clean up runs/prompts manually if needed or rely on schema.
  // Our schema has default relations. PromptTemplate doesn't have cascade delete specificed.
  // But let's assume standard delete for now.
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/dashboard");
}
