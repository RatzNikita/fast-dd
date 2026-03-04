"use client";

import { useMemo, useRef, useState } from "react";
import { isTextPreviewEnabled } from "@/lib/feature-flags";

type PreviewItem = {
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

type PreviewResponse = {
  sourceText: string;
  warnings: string[];
  items: PreviewItem[];
  totals: {
    kcal: number;
    protein: number;
    fat: number;
    carbs: number;
  };
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function VoiceEntryForm() {
  const textPreviewEnabled = isTextPreviewEnabled();
  const [manualText, setManualText] = useState("");
  const [entryDate, setEntryDate] = useState(today());
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const needsConfirmCount = useMemo(
    () => preview?.items.filter((item) => item.needsUserConfirm).length ?? 0,
    [preview]
  );

  async function analyze(payload: FormData | { text: string }) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        body: payload instanceof FormData ? payload : JSON.stringify(payload),
        headers: payload instanceof FormData ? undefined : { "Content-Type": "application/json" }
      });

      const data = (await response.json()) as PreviewResponse | { error: string };

      if (!response.ok) {
        throw new Error((data as { error: string }).error || "Analyze failed");
      }

      const previewData = data as PreviewResponse;
      setPreview(previewData);
      return previewData;
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Analyze failed";
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function startRecording() {
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());
        const formData = new FormData();
        formData.set("audio", blob, "speech.webm");
        const previewData = await analyze(formData);
        if (textPreviewEnabled && previewData?.sourceText.trim()) {
          const recognizedText = previewData.sourceText.trim();
          setManualText((previous) => {
            const existing = previous.trim();
            return existing.length > 0 ? `${existing}\n${recognizedText}` : recognizedText;
          });
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (mediaError) {
      const message = mediaError instanceof Error ? mediaError.message : "Не удалось получить доступ к микрофону";
      setError(message);
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  async function analyzeText() {
    const text = manualText.trim();
    if (!text) {
      setError("Введите текст или используйте голосовой ввод.");
      return;
    }

    await analyze({ text });
  }

  async function saveEntry() {
    if (!preview) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceText: preview.sourceText,
          entryDate,
          warnings: preview.warnings,
          items: preview.items
        })
      });

      const data = (await response.json()) as { id?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Save failed");
      }

      setPreview(null);
      setManualText("");
      window.location.href = "/history";
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Save failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid">
      <div className="card grid">
        <label>
          Дата записи
          <input type="date" value={entryDate} onChange={(event) => setEntryDate(event.target.value)} />
        </label>

        <div className="actions">
          {!recording ? (
            <button className="primary" onClick={startRecording} disabled={loading} type="button">
              Записать голос
            </button>
          ) : (
            <button className="danger" onClick={stopRecording} type="button">
              Остановить запись
            </button>
          )}
          <button className="secondary" onClick={analyzeText} disabled={loading} type="button">
            Разобрать текст
          </button>
        </div>

        <label>
          Текстовый fallback
          <textarea
            rows={4}
            placeholder="Например: съел 2 яйца, 150 грамм гречки и салат"
            value={manualText}
            onChange={(event) => setManualText(event.target.value)}
          />
        </label>

        {error ? <p className="warning">{error}</p> : null}
      </div>

      {preview && textPreviewEnabled ? (
        <div className="card grid">
          <h2>Предпросмотр</h2>
          <p>
            <strong>Транскрипция:</strong> {preview.sourceText}
          </p>

          {preview.warnings.length > 0 ? (
            <div className="warning">
              <strong>Предупреждения:</strong>
              <ul>
                {preview.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {needsConfirmCount > 0 ? (
            <p className="warning">{needsConfirmCount} поз. требуют проверки перед сохранением.</p>
          ) : null}

          <table className="table">
            <thead>
              <tr>
                <th>Блюдо</th>
                <th>Граммы</th>
                <th>Ккал</th>
                <th>Б</th>
                <th>Ж</th>
                <th>У</th>
              </tr>
            </thead>
            <tbody>
              {preview.items.map((item, index) => (
                <tr key={`${item.nameRaw}-${index}`}>
                  <td>
                    {item.nameNormalized}
                    {item.needsUserConfirm ? " (проверить)" : ""}
                  </td>
                  <td>{item.grams ?? "?"}</td>
                  <td>{item.kcal}</td>
                  <td>{item.protein}</td>
                  <td>{item.fat}</td>
                  <td>{item.carbs}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p>
            <strong>Итог:</strong> {preview.totals.kcal} ккал | Б {preview.totals.protein} | Ж {preview.totals.fat} | У {preview.totals.carbs}
          </p>

          <div className="actions">
            <button className="primary" onClick={saveEntry} disabled={loading} type="button">
              Сохранить запись
            </button>
            <button className="secondary" onClick={() => setPreview(null)} disabled={loading} type="button">
              Сбросить
            </button>
          </div>
        </div>
      ) : null}

      {preview && !textPreviewEnabled ? (
        <div className="card grid">
          <h2>Данные готовы к сохранению</h2>
          <p className="muted">Предварительный просмотр отключен feature toggle.</p>
          <div className="actions">
            <button className="primary" onClick={saveEntry} disabled={loading} type="button">
              Сохранить запись
            </button>
            <button className="secondary" onClick={() => setPreview(null)} disabled={loading} type="button">
              Сбросить
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

