import { prisma } from "@/lib/prisma";
import { fromPer100g } from "@/lib/nutrition";
import type { ExtractedFoodItem, MatchedFoodItem } from "@/lib/types";

function normalize(input: string): string {
  return input.toLowerCase().replace(/ё/g, "е").trim();
}

function scoreMatch(name: string, target: string): number {
  if (name === target) return 1;
  if (target.includes(name) || name.includes(target)) return 0.8;

  const nameWords = new Set(name.split(/\s+/));
  const targetWords = target.split(/\s+/);
  const overlap = targetWords.filter((word) => nameWords.has(word)).length;

  if (overlap === 0) return 0;
  return overlap / Math.max(nameWords.size, targetWords.length);
}

export async function matchCatalogItems(items: ExtractedFoodItem[]): Promise<MatchedFoodItem[]> {
  const catalog = await prisma.productCatalog.findMany();

  return items.map((item) => {
    const raw = normalize(item.name);

    let best:
      | {
          product: (typeof catalog)[number];
          score: number;
        }
      | undefined;

    for (const product of catalog) {
      const aliases = [product.nameRu, ...((product.aliases as string[]) ?? [])].map(normalize);
      const aliasScore = aliases.reduce((max, alias) => Math.max(max, scoreMatch(raw, alias)), 0);

      if (!best || aliasScore > best.score) {
        best = { product, score: aliasScore };
      }
    }

    const hasStrongMatch = Boolean(best && best.score >= 0.55);
    const confidence = Math.min(1, hasStrongMatch ? (item.confidence + best!.score) / 2 : item.confidence * 0.8);
    const needsUserConfirm = !hasStrongMatch || confidence < 0.75 || item.grams === null;

    if (hasStrongMatch) {
      const totals = fromPer100g(item.grams, {
        kcal100g: best!.product.kcal100g,
        protein100g: best!.product.protein100g,
        fat100g: best!.product.fat100g,
        carbs100g: best!.product.carbs100g
      });

      return {
        productId: best!.product.id,
        nameRaw: item.name,
        nameNormalized: best!.product.nameRu,
        grams: item.grams,
        confidence,
        notes: item.notes,
        needsUserConfirm,
        rangeMin: needsUserConfirm ? Math.round(totals.kcal * 0.75 * 100) / 100 : null,
        rangeMax: needsUserConfirm ? Math.round(totals.kcal * 1.25 * 100) / 100 : null,
        totals
      };
    }

    // Unknown product fallback: preserve item and use conservative estimate for visibility.
    const estimatedPer100 = { kcal100g: 150, protein100g: 6, fat100g: 6, carbs100g: 15 };
    const totals = fromPer100g(item.grams, estimatedPer100);

    return {
      productId: null,
      nameRaw: item.name,
      nameNormalized: item.name,
      grams: item.grams,
      confidence,
      notes: item.notes,
      needsUserConfirm: true,
      rangeMin: Math.round(totals.kcal * 0.7 * 100) / 100,
      rangeMax: Math.round(totals.kcal * 1.3 * 100) / 100,
      totals
    };
  });
}

