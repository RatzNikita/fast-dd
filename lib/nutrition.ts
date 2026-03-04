import type { MacroTotals } from "@/lib/types";

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function emptyTotals(): MacroTotals {
  return { kcal: 0, protein: 0, fat: 0, carbs: 0 };
}

export function addTotals(a: MacroTotals, b: MacroTotals): MacroTotals {
  return {
    kcal: round2(a.kcal + b.kcal),
    protein: round2(a.protein + b.protein),
    fat: round2(a.fat + b.fat),
    carbs: round2(a.carbs + b.carbs)
  };
}

export function fromPer100g(
  grams: number | null,
  per100g: { kcal100g: number; protein100g: number; fat100g: number; carbs100g: number }
): MacroTotals {
  const amount = grams ?? 100;
  const ratio = amount / 100;

  return {
    kcal: round2(per100g.kcal100g * ratio),
    protein: round2(per100g.protein100g * ratio),
    fat: round2(per100g.fat100g * ratio),
    carbs: round2(per100g.carbs100g * ratio)
  };
}

export function estimateRange(kcal: number, confidence: number): { min: number; max: number } | null {
  if (confidence >= 0.8) {
    return null;
  }

  const spread = confidence >= 0.6 ? 0.2 : 0.3;

  return {
    min: round2(kcal * (1 - spread)),
    max: round2(kcal * (1 + spread))
  };
}

