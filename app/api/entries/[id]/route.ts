import { NextResponse } from "next/server";

import { parseEntryDate, sumPersistedItems } from "@/lib/entries";
import { prisma } from "@/lib/prisma";
import { patchEntrySchema } from "@/lib/schemas";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: Params) {
  const { id } = await params;

  const entry = await prisma.entry.findUnique({
    where: { id },
    include: { items: true }
  });

  if (!entry) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  return NextResponse.json(entry);
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const payload = patchEntrySchema.parse(await request.json());

    if (payload.items) {
      await prisma.entryItem.deleteMany({ where: { entryId: id } });
    }

    const updated = await prisma.entry.update({
      where: { id },
      data: {
        sourceText: payload.sourceText,
        entryDate: payload.entryDate ? parseEntryDate(payload.entryDate) : undefined,
        items: payload.items
          ? {
              create: payload.items.map((item) => ({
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
          : undefined
      },
      include: { items: true }
    });

    const totals = sumPersistedItems(updated.items);

    const entry = await prisma.entry.update({
      where: { id },
      data: {
        totalKcal: totals.kcal,
        totalProtein: totals.protein,
        totalFat: totals.fat,
        totalCarbs: totals.carbs
      },
      include: { items: true }
    });

    return NextResponse.json(entry);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown patch error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.entry.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown delete error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

