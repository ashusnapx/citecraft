"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const projectId = formData.get("projectId") as string; // In MVP, maybe hardcode or pass hidden

  // For MVP, if no projectId, find or create default
  let pid = projectId;
  if (!pid) {
    const defaultProject = await prisma.project.findFirst();
    if (defaultProject) {
      pid = defaultProject.id;
    } else {
      const p = await prisma.project.create({
        data: { name: "Default Project" },
      });
      pid = p.id;
    }
  }

  await prisma.category.create({
    data: {
      name,
      projectId: pid,
    },
  });

  revalidatePath("/dashboard");
}

export async function getCategories() {
  return await prisma.category.findMany({
    include: {
      brands: true,
      runs: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
