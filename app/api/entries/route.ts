import { NextResponse } from "next/server";

import { parseEntryDate, sumPersistedItems } from "@/lib/entries";
import { prisma } from "@/lib/prisma";
import { previewPayloadSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const parsed = previewPayloadSchema.parse(await request.json());

    const created = await prisma.entry.create({
      data: {
        entryDate: parseEntryDate(parsed.entryDate),
        sourceText: parsed.sourceText,
        totalKcal: 0,
        totalProtein: 0,
        totalFat: 0,
        totalCarbs: 0,
        items: {
          create: parsed.items.map((item) => ({
            productId: item.productId,
            nameRaw: item.nameRaw,
            nameNormalized: item.nameNormalized,
            grams: item.grams,
            kcal: item.kcal,
            protein: item.protein,
            fat: item.fat,
            carbs: item.carbs,
            confidence: item.confidence,
            rangeMin: item.rangeMin,
            rangeMax: item.rangeMax,
            needsUserConfirm: item.needsUserConfirm,
            notes: item.notes ?? null
          }))
        }
      },
      include: { items: true }
    });

    const totals = sumPersistedItems(created.items);

    const entry = await prisma.entry.update({
      where: { id: created.id },
      data: {
        totalKcal: totals.kcal,
        totalProtein: totals.protein,
        totalFat: totals.fat,
        totalCarbs: totals.carbs
      },
      include: { items: true }
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown create error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

