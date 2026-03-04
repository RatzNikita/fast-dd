"use client";

import { useEffect, useMemo, useState } from "react";

type EditableItem = {
  id?: string;
  productId: string | null;
  nameRaw: string;
  nameNormalized: string;
  grams: number | null;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  confidence: number;
  rangeMin: number | null;
  rangeMax: number | null;
  needsUserConfirm: boolean;
  notes?: string | null;
};

type EntryPayload = {
  id: string;
  entryDate: string;
  sourceText: string;
  items: EditableItem[];
};

function toInputNumber(value: number | null): string {
  return value === null ? "" : String(value);
}

export function EntryEditor({ id }: { id: string }) {
  const [entry, setEntry] = useState<EntryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/entries/${id}`);
        const data = (await response.json()) as EntryPayload | { error: string };

        if (!response.ok) {
          throw new Error((data as { error: string }).error);
        }

        setEntry(data as EntryPayload);
      } catch (requestError) {
        const message = requestError instanceof Error ? requestError.message : "Не удалось загрузить запись";
        setError(message);
      }
    }

    void load();
  }, [id]);

  const totals = useMemo(() => {
    if (!entry) return { kcal: 0, protein: 0, fat: 0, carbs: 0 };

    return entry.items.reduce(
      (acc, item) => ({
        kcal: Math.round((acc.kcal + Number(item.kcal || 0)) * 100) / 100,
        protein: Math.round((acc.protein + Number(item.protein || 0)) * 100) / 100,
        fat: Math.round((acc.fat + Number(item.fat || 0)) * 100) / 100,
        carbs: Math.round((acc.carbs + Number(item.carbs || 0)) * 100) / 100
      }),
      { kcal: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }, [entry]);

  function updateItem(index: number, key: keyof EditableItem, value: string | number | boolean | null) {
    setEntry((current) => {
      if (!current) return current;
      const items = [...current.items];
      items[index] = {
        ...items[index],
        [key]: value
      };
      return { ...current, items };
    });
  }

  async function save() {
    if (!entry) return;

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/entries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entryDate: entry.entryDate.slice(0, 10),
          sourceText: entry.sourceText,
          items: entry.items
        })
      });

      const data = (await response.json()) as EntryPayload | { error: string };
      if (!response.ok) {
        throw new Error((data as { error: string }).error);
      }

      setEntry(data as EntryPayload);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Не удалось сохранить запись";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/entries/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { error: string };
        throw new Error(data.error);
      }

      window.location.href = "/history";
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Не удалось удалить запись";
      setError(message);
      setSaving(false);
    }
  }

  if (error) {
    return <p className="warning">{error}</p>;
  }

  if (!entry) {
    return <p className="muted">Загрузка...</p>;
  }

  return (
    <div className="card grid">
      <label>
        Дата
        <input
          type="date"
          value={entry.entryDate.slice(0, 10)}
          onChange={(event) => setEntry({ ...entry, entryDate: event.target.value })}
        />
      </label>

      <label>
        Описание
        <textarea value={entry.sourceText} onChange={(event) => setEntry({ ...entry, sourceText: event.target.value })} rows={3} />
      </label>

      {entry.items.map((item, index) => (
        <article key={`${item.id ?? index}`} className="card grid">
          <label>
            Название
            <input
              value={item.nameNormalized}
              onChange={(event) => updateItem(index, "nameNormalized", event.target.value)}
            />
          </label>

          <div className="grid two">
            <label>
              Граммы
              <input
                type="number"
                value={toInputNumber(item.grams)}
                onChange={(event) => updateItem(index, "grams", event.target.value ? Number(event.target.value) : null)}
              />
            </label>
            <label>
              Confidence
              <input
                type="number"
                min={0}
                max={1}
                step={0.01}
                value={item.confidence}
                onChange={(event) => updateItem(index, "confidence", Number(event.target.value))}
              />
            </label>
          </div>

          <div className="grid two">
            <label>
              Ккал
              <input
                type="number"
                min={0}
                value={item.kcal}
                onChange={(event) => updateItem(index, "kcal", Number(event.target.value))}
              />
            </label>
            <label>
              Белки
              <input
                type="number"
                min={0}
                value={item.protein}
                onChange={(event) => updateItem(index, "protein", Number(event.target.value))}
              />
            </label>
            <label>
              Жиры
              <input
                type="number"
                min={0}
                value={item.fat}
                onChange={(event) => updateItem(index, "fat", Number(event.target.value))}
              />
            </label>
            <label>
              Углеводы
              <input
                type="number"
                min={0}
                value={item.carbs}
                onChange={(event) => updateItem(index, "carbs", Number(event.target.value))}
              />
            </label>
          </div>
        </article>
      ))}

      <p>
        <strong>Итого:</strong> {totals.kcal} ккал | Б {totals.protein} | Ж {totals.fat} | У {totals.carbs}
      </p>

      <div className="actions">
        <button className="primary" type="button" onClick={save} disabled={saving}>
          Сохранить изменения
        </button>
        <button className="danger" type="button" onClick={remove} disabled={saving}>
          Удалить запись
        </button>
      </div>
    </div>
  );
}

