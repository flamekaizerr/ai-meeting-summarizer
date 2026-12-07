# AI Meeting Audio Summarizer

Live demo: [ai-meeting-summarizer-blush.vercel.app](https://ai-meeting-summarizer-blush.vercel.app/)

A full-stack meeting transcription and summarization app. Upload a recording (or load the built-in demo clip) to transcribe audio with Groq Whisper, generate a structured summary and action items with Groq LLM, and review everything in a React dashboard.

![AI Meeting Audio Summarizer screenshot](docs/screenshot.png)

## What It Does

- **One-click demo clip:** Bundled sample meeting audio lets visitors test transcription and summarization without uploading their own file.
- **Audio upload and validation:** Supports `.mp3`, `.wav`, `.m4a`, `.ogg`, `.webm`, and `.mp4` up to 25 MB.
- **Live processing flow:** Uploads audio, tracks transcription and summarization stages with a live progress bar, auto-polls status, and opens the finished summary automatically.
- **Fast speech-to-text and summarization:** Uses Groq Whisper (`whisper-large-v3-turbo`) for transcription and Groq LLM (`openai/gpt-oss-20b`) for sub-second summaries, with OpenRouter configured as a fallback.
- **Meeting detail view:** Displays the summary, checklist action items, full transcript, and an inline audio player.

## Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend (Vercel)"] -->|"POST /meetings"| API["FastAPI Backend (Azure VM)"]
    API -->|"BackgroundTask"| Whisper["Groq Whisper (STT)"]
    Whisper --> LLM["Groq LLM (OpenRouter fallback)"]
    API --> DB["SQLite (SQLAlchemy)"]
    API --> Disk["Local Audio Storage"]
```

## Tech Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios
- **Backend:** FastAPI, SQLAlchemy, Pydantic, HTTPX, SQLite
- **Speech and LLM:** Groq Whisper (`whisper-large-v3-turbo`), Groq (`openai/gpt-oss-20b`), OpenRouter fallback
- **Deployment:** Vercel (frontend), Azure Ubuntu VM with systemd and Tailscale Funnel (backend), Doppler (secrets)

## Running Locally

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

Key environment variables in `backend/.env`:

```env
DATABASE_URL=sqlite:///./meeting_summarizer.db
CORS_ORIGINS=["http://localhost:5173"]
STORAGE_BACKEND=local
STORAGE_DIR=storage
GROQ_API_KEY=your-groq-api-key
GROQ_TRANSCRIPTION_MODEL=whisper-large-v3-turbo
GROQ_SUMMARY_MODEL=openai/gpt-oss-20b
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:8000` in `frontend/.env.local` and open `http://localhost:5173`.
