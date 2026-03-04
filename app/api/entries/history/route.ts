import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const where: { entryDate?: { gte?: Date; lte?: Date } } = {};

    if (from || to) {
      where.entryDate = {};
      if (from) where.entryDate.gte = new Date(`${from}T00:00:00`);
      if (to) where.entryDate.lte = new Date(`${to}T23:59:59`);
    }

    const entries = await prisma.entry.findMany({
      where,
      include: { items: true },
      orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }]
    });

    const grouped = entries.reduce<Record<string, typeof entries>>((acc, entry) => {
      const key = entry.entryDate.toISOString().slice(0, 10);
      acc[key] ??= [];
      acc[key].push(entry);
      return acc;
    }, {});

    return NextResponse.json({ grouped, entries });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown history error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

