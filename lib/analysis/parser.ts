import { Brand } from "@prisma/client";

export interface ParsedMention {
  brandId: string;
  sentiment: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
  rank: number;
  context: string;
}

export function parseResponse(
  response: string,
  brands: Brand[]
): ParsedMention[] {
  const mentions: ParsedMention[] = [];
  const normalizedResponse = response.toLowerCase();

  brands.forEach((brand) => {
    // Check main name
    const matches = [brand.name, ...brand.aliases];
    let foundIndex = -1;
    let MatchedAlias = "";

    for (const alias of matches) {
      const idx = normalizedResponse.indexOf(alias.toLowerCase());
      if (idx !== -1) {
        if (foundIndex === -1 || idx < foundIndex) {
          foundIndex = idx;
          MatchedAlias = alias;
        }
      }
    }

    if (foundIndex !== -1) {
      // Crude ranking approximation based on position
      // In real prod, we'd iterate through the whole string and order occurrences
      // For MVP, we use first appearance index to determine rank roughly relative to others?
      // No, we should find ALL mentions of ALL brands and sort them by index to get rank.
    }
  });

  // Better approach: Find all occurrences of any brand, sort by index.
  const allOccurrences: { brandId: string; index: number; name: string }[] = [];

  brands.forEach((brand) => {
    const searchTerms = [brand.name, ...brand.aliases];
    searchTerms.forEach((term) => {
      const regex = new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi");
      let match;
      while ((match = regex.exec(response)) !== null) {
        // Prevent duplicate counting for same brand in same context?
        // For visibility, usually once per list is enough or count frequency.
        // Let's just take the first occurrence for "Rank" purposes.
        if (!allOccurrences.find((o) => o.brandId === brand.id)) {
          allOccurrences.push({
            brandId: brand.id,
            index: match.index,
            name: term,
          });
        }
      }
    });
  });

  allOccurrences.sort((a, b) => a.index - b.index);

  return allOccurrences.map((occ, i) => ({
    brandId: occ.brandId,
    rank: i + 1,
    sentiment: "NEUTRAL", // Placeholder for actual sentiment analysis
    context: getContext(response, occ.index, occ.name.length),
  }));
}

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getContext(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 50);
  const end = Math.min(text.length, index + length + 50);
  return "..." + text.slice(start, end) + "...";
}
