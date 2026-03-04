"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type EntryItem = {
  id: string;
  nameNormalized: string;
  grams: number | null;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  needsUserConfirm: boolean;
};

type Entry = {
  id: string;
  entryDate: string;
  sourceText: string;
  totalKcal: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  items: EntryItem[];
};

type HistoryResponse = {
  grouped: Record<string, Entry[]>;
};

export function HistoryList() {
  const [history, setHistory] = useState<Record<string, Entry[]>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/entries/history");
        const data = (await response.json()) as HistoryResponse | { error: string };

        if (!response.ok) {
          throw new Error((data as { error: string }).error);
        }

        setHistory((data as HistoryResponse).grouped);
      } catch (requestError) {
        const message = requestError instanceof Error ? requestError.message : "Не удалось загрузить историю";
        setError(message);
      }
    }

    void load();
  }, []);

  if (error) {
    return <p className="warning">{error}</p>;
  }

  const dates = Object.keys(history).sort((a, b) => (a < b ? 1 : -1));

  if (dates.length === 0) {
    return <p className="muted">Записей пока нет.</p>;
  }

  return (
    <div className="grid">
      {dates.map((date) => (
        <section key={date} className="card grid">
          <h2>{date}</h2>
          {history[date].map((entry) => (
            <article key={entry.id} className="card grid">
              <p className="muted">{entry.sourceText}</p>
              <p>
                Итого: {entry.totalKcal} ккал | Б {entry.totalProtein} | Ж {entry.totalFat} | У {entry.totalCarbs}
              </p>
              <ul>
                {entry.items.map((item) => (
                  <li key={item.id}>
                    {item.nameNormalized} {item.grams ? `${item.grams} г` : "без веса"} ({item.kcal} ккал)
                    {item.needsUserConfirm ? " - проверить" : ""}
                  </li>
                ))}
              </ul>
              <div className="actions">
                <Link href={`/history/${entry.id}`}>Редактировать</Link>
              </div>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

