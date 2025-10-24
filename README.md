# Second Brain Project — Local (Mock Search, Full Frontend)

This is a **complete local project** (no Docker) with:
- **Backend:** FastAPI mock endpoints (`/health`, `/ingest/demo`, `/search`)
- **Frontend:** Next.js + TypeScript app with a **real search bar and result cards**
- **Demo data:** 20 synthetic AAI episodes (JSON)

## Quick Start

### 1) Backend (FastAPI)
```bash
cd api
python -m venv .venv && source .venv/bin/activate    # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2) Frontend (Next.js + TypeScript)
```bash
cd app
npm install
npm run dev
```
Open http://localhost:3000

---

## Endpoints
- `GET /health` → `{ "status": "ok" }`
- `POST /ingest/demo` → loads demo metadata (mock) and returns counts
- `POST /search` → `{ "query": "...", "k": 8 }` → mock results filtered from demo data

## Notes
- The front-end points to `http://localhost:8000` for API calls by default.
- Replace `api/demo_transcripts.json` with your real data and extend the API as needed.
