# Offline Nutrition Tracker MVP

## Stack
- Next.js (App Router, TypeScript)
- Prisma + SQLite
- Local Ollama (`qwen3:8b`) for extraction/normalization
- Local `faster-whisper` service for speech-to-text

## Features
- Voice input and text fallback on `/`
- Analyze flow: STT -> LLM extraction -> product catalog mapping -> KР‘Р–РЈ preview
- Save confirmed entries to history
- History page grouped by dates `/history`
- Edit/delete entry `/history/[id]`

## Environment
Create `.env` from `.env.example`:

```bash
DATABASE_URL="file:./dev.db"
OLLAMA_URL="http://127.0.0.1:11434/api/generate"
OLLAMA_MODEL="qwen3:8b"
STT_URL="http://127.0.0.1:8001/stt"
NEXT_PUBLIC_ENABLE_TEXT_PREVIEW="true"
```

`NEXT_PUBLIC_ENABLE_TEXT_PREVIEW`:
- `true` (default) - STT text is appended into textarea and full preview card is shown.
- `false` - no STT auto-fill and preview details are hidden; only Save/Reset actions are shown after analyze.

## Local run
```bash
npm install
npm run prisma:generate
npm run db:init
npm run prisma:seed
npm run dev
```

`npm run dev` starts all local services:
- `WEB`: Next.js dev server
- `STT`: `stt-service` on `127.0.0.1:8001`
- `OLLAMA`: local Ollama server on `127.0.0.1:11434`

Preflight for STT:
- `stt-service/.venv` exists
- `stt-service/.venv/Scripts/python.exe` exists
- packages from `stt-service/requirements.txt` are installed

Preflight for Ollama:
- `ollama` is installed and available in `PATH`
- model from `.env` (default `qwen3:8b`) is already pulled

If STT venv is missing:
```bash
python -m venv stt-service/.venv
stt-service/.venv/Scripts/python.exe -m pip install -r stt-service/requirements.txt
```

Troubleshooting:
- If `npm run dev` fails with missing `python.exe`, recreate venv using commands above.
- If `npm run dev` fails with `'ollama' is not recognized`, install Ollama and reopen terminal.
- `STT_URL` should stay `http://127.0.0.1:8001/stt` (already aligned with auto-start).

## API
- `POST /api/analyze` (`multipart/form-data` with `audio` or JSON `text`)
- `POST /api/entries`
- `GET /api/entries/history?from&to`
- `GET /api/entries/:id`
- `PATCH /api/entries/:id`
- `DELETE /api/entries/:id`

## Tests
```bash
npm run test
npm run test:e2e
```

E2E currently validates page-level UI and can be expanded with mocked local AI services.


## Инструкция
Установить ollama и qwen3

Пингуем ollama сервер
```bash
$body = @{
    model  = "qwen3:8b"
    prompt = "Привет"
    stream = $false
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://127.0.0.1:11434/api/generate" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

```bash
npm run dev:stt:only
```

```bash
npm run dev:ollama:only
```

