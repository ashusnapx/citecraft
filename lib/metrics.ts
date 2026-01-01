import { Run, Brand, Mention, Result } from "@prisma/client";

export type BrandMetric = {
  brandId: string;
  brandName: string;
  mentionCount: number;
  totalMentionsInRun: number;
  shareOfVoice: number; // Percentage 0-100
  visibilityScore: number; // Weighted score based on rank
  rankDistribution: { [key: number]: number }; // Rank 1: count, Rank 2: count
};

export function calculateRunMetrics(
  run: Run & {
    results: (Result & { mentions: (Mention & { brand: Brand })[] })[];
  },
  allBrands: Brand[]
): BrandMetric[] {
  const metrics: Map<string, BrandMetric> = new Map();

  // Initialize metrics for all brands
  allBrands.forEach((b) => {
    metrics.set(b.id, {
      brandId: b.id,
      brandName: b.name,
      mentionCount: 0,
      totalMentionsInRun: 0,
      shareOfVoice: 0,
      visibilityScore: 0,
      rankDistribution: {},
    });
  });

  let totalMarketMentions = 0;

  run.results.forEach((result) => {
    result.mentions.forEach((mention) => {
      totalMarketMentions++;
      const m = metrics.get(mention.brandId);
      if (m) {
        m.mentionCount++;

        // Visibility Score Formula:
        // Rank 1 = 10pts, Rank 2 = 5pts, Rank 3 = 3pts, Others = 1pt
        let points = 1;
        if (mention.rank === 1) points = 10;
        else if (mention.rank === 2) points = 5;
        else if (mention.rank === 3) points = 3;

        m.visibilityScore += points;

        const rankKey = mention.rank || 0;
        m.rankDistribution[rankKey] = (m.rankDistribution[rankKey] || 0) + 1;
      }
    });
  });

  // Calculate percentages
  Array.from(metrics.values()).forEach((m) => {
    m.totalMentionsInRun = totalMarketMentions;
    if (totalMarketMentions > 0) {
      m.shareOfVoice = (m.mentionCount / totalMarketMentions) * 100;
    }
  });

  return Array.from(metrics.values()).sort(
    (a, b) => b.shareOfVoice - a.shareOfVoice
  );
}
