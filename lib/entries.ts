import { addTotals, emptyTotals } from "@/lib/nutrition";
import type { MatchedFoodItem, MacroTotals } from "@/lib/types";

export function parseEntryDate(value: string): Date {
  const parts = value.split("-").map((piece) => Number(piece));
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
    throw new Error("Invalid entryDate");
  }

  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid entryDate");
  }

  return date;
}

export function formatDateKey(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function sumMatchedItems(items: Pick<MatchedFoodItem, "totals">[]): MacroTotals {
  return items.reduce((acc, item) => addTotals(acc, item.totals), emptyTotals());
}

export function sumPersistedItems(
  items: Array<{ kcal: number; protein: number; fat: number; carbs: number }>
): MacroTotals {
  return items.reduce(
    (acc, item) => ({
      kcal: Math.round((acc.kcal + item.kcal) * 100) / 100,
      protein: Math.round((acc.protein + item.protein) * 100) / 100,
      fat: Math.round((acc.fat + item.fat) * 100) / 100,
      carbs: Math.round((acc.carbs + item.carbs) * 100) / 100
    }),
    emptyTotals()
  );
}

