import { prisma } from "@/lib/db";

export default async function DashboardTestPage() {
  try {
    const count = await prisma.category.count();
    return <div>DB Works! Count: {count}</div>;
  } catch (e: any) {
    return <div>DB Error: {e.message}</div>;
  }
}
