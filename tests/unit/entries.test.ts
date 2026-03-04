import { beforeEach, describe, expect, it } from "vitest";

import { parseEntryDate, sumPersistedItems } from "@/lib/entries";

describe("entries helpers", () => {
  it("parses date", () => {
    const date = parseEntryDate("2026-02-16");
    expect(date.toISOString().startsWith("2026-02-16")).toBe(true);
  });

  it("sums persisted items", () => {
    const totals = sumPersistedItems([
      { kcal: 100, protein: 10, fat: 3, carbs: 12 },
      { kcal: 50, protein: 5, fat: 2, carbs: 6 }
    ]);

    expect(totals).toEqual({ kcal: 150, protein: 15, fat: 5, carbs: 18 });
  });

  it("throws for invalid date", () => {
    expect(() => parseEntryDate("bad-date")).toThrowError("Invalid entryDate");
  });
});

