import { NextResponse } from "next/server";

import { extractFoodItems, transcribeAudio } from "@/lib/ai";
import { matchCatalogItems } from "@/lib/catalog";
import { sumMatchedItems } from "@/lib/entries";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    let sourceText = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const text = (formData.get("text") as string | null)?.trim() ?? "";

      if (text.length > 0) {
        sourceText = text;
      } else {
        const audio = formData.get("audio");
        if (!(audio instanceof File)) {
          return NextResponse.json({ error: "Provide text or audio." }, { status: 400 });
        }
        sourceText = await transcribeAudio(audio);
      }
    } else {
      const payload = (await request.json()) as { text?: string };
      sourceText = payload.text?.trim() ?? "";
    }

    if (!sourceText) {
      return NextResponse.json({ error: "Source text is empty." }, { status: 400 });
    }

    const extracted = await extractFoodItems(sourceText);
    const matched = await matchCatalogItems(extracted.items);
    const totals = sumMatchedItems(matched);

    return NextResponse.json({
      sourceText,
      warnings: extracted.warnings,
      items: matched.map((item) => ({
        productId: item.productId,
        nameRaw: item.nameRaw,
        nameNormalized: item.nameNormalized,
        grams: item.grams,
        kcal: item.totals.kcal,
        protein: item.totals.protein,
        fat: item.totals.fat,
        carbs: item.totals.carbs,
        confidence: item.confidence,
        rangeMin: item.rangeMin,
        rangeMax: item.rangeMax,
        needsUserConfirm: item.needsUserConfirm,
        notes: item.notes ?? null
      })),
      totals
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown analyze error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

