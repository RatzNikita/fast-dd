import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  entry: {
    create: vi.fn(),
    update: vi.fn(),
    findUnique: vi.fn(),
    delete: vi.fn()
  },
  entryItem: {
    deleteMany: vi.fn()
  }
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock
}));

import { POST as createEntry } from "@/app/api/entries/route";
import { PATCH as patchEntry, DELETE as deleteEntry } from "@/app/api/entries/[id]/route";

describe("entry routes", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("creates entry and recalculates totals", async () => {
    prismaMock.entry.create.mockResolvedValue({
      id: "e1",
      items: [{ kcal: 100, protein: 10, fat: 5, carbs: 12 }]
    });

    prismaMock.entry.update.mockResolvedValue({ id: "e1", items: [] });

    const request = new Request("http://localhost/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceText: "test",
        entryDate: "2026-02-16",
        items: [
          {
            productId: null,
            nameRaw: "яблоко",
            nameNormalized: "яблоко",
            grams: 100,
            kcal: 100,
            protein: 10,
            fat: 5,
            carbs: 12,
            confidence: 0.8,
            rangeMin: null,
            rangeMax: null,
            needsUserConfirm: false,
            notes: null
          }
        ]
      })
    });

    const response = await createEntry(request);
    expect(response.status).toBe(201);
    expect(prismaMock.entry.create).toHaveBeenCalledTimes(1);
    expect(prismaMock.entry.update).toHaveBeenCalledTimes(1);
  });

  it("patches and deletes entry", async () => {
    prismaMock.entry.update
      .mockResolvedValueOnce({ id: "e1", items: [{ kcal: 80, protein: 4, fat: 1, carbs: 12 }] })
      .mockResolvedValueOnce({ id: "e1", items: [{ kcal: 80, protein: 4, fat: 1, carbs: 12 }] });

    prismaMock.entry.delete.mockResolvedValue({ id: "e1" });

    const patchRequest = new Request("http://localhost/api/entries/e1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [
          {
            productId: null,
            nameRaw: "банан",
            nameNormalized: "банан",
            grams: 90,
            kcal: 80,
            protein: 4,
            fat: 1,
            carbs: 12,
            confidence: 0.8,
            rangeMin: null,
            rangeMax: null,
            needsUserConfirm: false,
            notes: null
          }
        ]
      })
    });

    const patchResponse = await patchEntry(patchRequest, { params: Promise.resolve({ id: "e1" }) });
    expect(patchResponse.status).toBe(200);
    expect(prismaMock.entryItem.deleteMany).toHaveBeenCalledTimes(1);

    const deleteResponse = await deleteEntry(new Request("http://localhost/api/entries/e1", { method: "DELETE" }), {
      params: Promise.resolve({ id: "e1" })
    });

    expect(deleteResponse.status).toBe(204);
    expect(prismaMock.entry.delete).toHaveBeenCalledWith({ where: { id: "e1" } });
  });
});

