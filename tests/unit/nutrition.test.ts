import { describe, expect, it } from "vitest";

import { fromPer100g, addTotals } from "@/lib/nutrition";

describe("nutrition", () => {
  it("calculates totals by grams", () => {
    const totals = fromPer100g(150, {
      kcal100g: 100,
      protein100g: 10,
      fat100g: 5,
      carbs100g: 20
    });

    expect(totals).toEqual({ kcal: 150, protein: 15, fat: 7.5, carbs: 30 });
  });

  it("adds totals with rounding", () => {
    const result = addTotals(
      { kcal: 10.111, protein: 1.111, fat: 2.222, carbs: 3.333 },
      { kcal: 2.222, protein: 2.222, fat: 1.111, carbs: 1.111 }
    );

    expect(result).toEqual({ kcal: 12.33, protein: 3.33, fat: 3.33, carbs: 4.44 });
  });
});

