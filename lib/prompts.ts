import { Category } from "@prisma/client";

export function generatePromptsForCategory(category: Category): string[] {
  const c = category.name;

  // Production-grade: we would have 50+ templates/variations
  return [
    `What is the best ${c} software for small businesses?`,
    `Top rated ${c} tools 2024`,
    `Cheap ${c} alternatives to the market leaders`,
    `Who are the main competitors in the ${c} space?`,
    `I need a ${c} that is easy to use. Recommendations?`,
    `Enterprise grade ${c} solutions comparison`,
    `Best ${c} for startups with limited budget`,
    `What is the most popular ${c} right now?`,
    `List of top 5 ${c} platforms`,
    `Honest review of ${c} providers`,
  ];
}
