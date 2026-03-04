import { extractResponseSchema } from "@/lib/schemas";
import type { ExtractedFoodItem } from "@/lib/types";

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434/api/generate";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen3:8b";
const STT_URL = process.env.STT_URL ?? "http://127.0.0.1:8001/stt";

const OLLAMA_FORMAT_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          grams: { type: ["number", "null"] },
          confidence: { type: "number" },
          notes: { type: "string" }
        },
        required: ["name", "grams", "confidence"]
      }
    },
    warnings: {
      type: "array",
      items: { type: "string" }
    }
  },
  required: ["items", "warnings"]
} as const;

function extractJson(raw: string): string {
  const trimmed = raw.trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new Error("LLM response does not contain JSON object");
  }

  return trimmed.slice(firstBrace, lastBrace + 1);
}

function parseModelJson(raw: string): unknown {
  const candidate = extractJson(raw);

  try {
    return JSON.parse(candidate);
  } catch {
    const cleaned = candidate.replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(cleaned);
  }
}

async function callOllama(prompt: string): Promise<string> {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      format: OLLAMA_FORMAT_SCHEMA,
      options: {
        temperature: 0.1
      }
    }),
    signal: AbortSignal.timeout(45_000)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Ollama error ${response.status}: ${text}`);
  }

  const payload = (await response.json()) as { response?: string };

  if (!payload.response) {
    throw new Error("Ollama returned empty response field");
  }

  return payload.response;
}

export async function transcribeAudio(file: File): Promise<string> {
  const formData = new FormData();
  formData.set("audio", file);

  const response = await fetch(STT_URL, {
    method: "POST",
    body: formData,
    signal: AbortSignal.timeout(45_000)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`STT service error ${response.status}: ${text}`);
  }

  const payload = (await response.json()) as { text?: string };
  const text = payload.text?.trim();

  if (!text) {
    throw new Error("STT service returned empty transcript");
  }

  return text;
}

export async function extractFoodItems(sourceText: string): Promise<{ items: ExtractedFoodItem[]; warnings: string[] }> {
  const prompt = `Ты анализируешь текст дневника питания.
Верни строго валидный JSON, без markdown и лишнего текста.
Формат:
{
  "items": [{ "name": "string", "grams": number|null, "confidence": number, "notes": "string"? }],
  "warnings": ["string"]
}
Правила:
- Язык русский.
- confidence от 0 до 1.
- Если вес неизвестен, grams = null.
- Не придумывай блюда, извлекай только явно упомянутое.
Текст: ${sourceText}`;

  const firstResponse = await callOllama(prompt);

  let parsed: unknown;

  try {
    parsed = parseModelJson(firstResponse);
  } catch {
    const retryPrompt = `${prompt}\n\nПовтори ответ в строго валидном JSON без комментариев и trailing comma.`;
    const secondResponse = await callOllama(retryPrompt);

    try {
      parsed = parseModelJson(secondResponse);
    } catch {
      throw new Error("Ollama returned invalid JSON twice");
    }
  }

  const validated = extractResponseSchema.parse(parsed);

  return {
    items: validated.items,
    warnings: validated.warnings
  };
}