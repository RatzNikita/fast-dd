import { describe, expect, it } from "vitest";

import { previewPayloadSchema } from "@/lib/schemas";

describe("schemas", () => {
  it("rejects negative nutrients", () => {
    const parsed = previewPayloadSchema.safeParse({
      sourceText: "test",
      entryDate: "2026-02-16",
      items: [
        {
          productId: null,
          nameRaw: "яблоко",
          nameNormalized: "яблоко",
          grams: 100,
          kcal: -1,
          protein: 1,
          fat: 0,
          carbs: 10,
          confidence: 0.8,
          rangeMin: null,
          rangeMax: null,
          needsUserConfirm: false,
          notes: null
        }
      ]
    });

    expect(parsed.success).toBe(false);
  });
});

