import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/ai", () => ({
  extractFoodItems: vi.fn(),
  transcribeAudio: vi.fn()
}));

vi.mock("@/lib/catalog", () => ({
  matchCatalogItems: vi.fn()
}));

import { extractFoodItems } from "@/lib/ai";
import { matchCatalogItems } from "@/lib/catalog";
import { POST } from "@/app/api/analyze/route";

describe("POST /api/analyze", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns preview for text input", async () => {
    vi.mocked(extractFoodItems).mockResolvedValue({
      items: [{ name: "яблоко", grams: 120, confidence: 0.9 }],
      warnings: []
    });

    vi.mocked(matchCatalogItems).mockResolvedValue([
      {
        productId: "prod1",
        nameRaw: "яблоко",
        nameNormalized: "яблоко",
        grams: 120,
        confidence: 0.9,
        notes: undefined,
        needsUserConfirm: false,
        rangeMin: null,
        rangeMax: null,
        totals: { kcal: 56, protein: 0.5, fat: 0.4, carbs: 12 }
      }
    ]);

    const request = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "съел яблоко" })
    });

    const response = await POST(request);
    const payload = (await response.json()) as { totals: { kcal: number }; items: Array<{ nameNormalized: string }> };

    expect(response.status).toBe(200);
    expect(payload.totals.kcal).toBe(56);
    expect(payload.items[0].nameNormalized).toBe("яблоко");
  });

  it("returns 400 for empty input", async () => {
    const request = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "" })
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});

