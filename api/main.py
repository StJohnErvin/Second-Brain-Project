from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
import json, os

APP_ROOT = os.path.dirname(__file__)
DEMO_PATH = os.path.join(APP_ROOT, "demo_transcripts.json")

app = FastAPI(title="Second Brain (Mock) API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# simple in-memory index
STATE: Dict[str, Any] = {"episodes": []}

@app.on_event("startup")
def _startup():
    # load demo on boot for convenience
    try:
        with open(DEMO_PATH, "r", encoding="utf-8") as f:
            STATE["episodes"] = json.load(f)
    except Exception:
        STATE["episodes"] = []

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/episodes")
def episodes():
    return {"episodes": [ {"id": e["id"], "title": e["title"], "yt_id": e["yt_id"]} for e in STATE["episodes"] ]}

@app.post("/ingest/demo")
def ingest_demo():
    try:
        with open(DEMO_PATH, "r", encoding="utf-8") as f:
            STATE["episodes"] = json.load(f)
        chunks = sum(len(e.get("segments", [])) for e in STATE["episodes"])
        return {"ok": True, "episodes_ingested": len(STATE["episodes"]), "chunks": chunks}
    except Exception as e:
        return {"ok": False, "error": str(e)}

class SearchRequest(BaseModel):
    query: str
    k: int = 8

def _match(text: str, q: str) -> bool:
    for token in q.lower().split():
        if token not in text.lower():
            return False
    return True

@app.post("/search")
def search(req: SearchRequest):
    results = []
    q = req.query.strip()
    if not q:
        return {"results": [], "mode": "mock"}
    for ep in STATE["episodes"]:
        for seg in ep.get("segments", []):
            if _match(seg["text"], q):
                start_ms = seg.get("start_ms", 0)
                results.append({
                    "id": f"{ep['id']}_{start_ms}",
                    "episode_id": ep["id"],
                    "title": ep["title"],
                    "url": ep["url"],
                    "yt_id": ep["yt_id"],
                    "start_ms": start_ms,
                    "end_ms": seg.get("end_ms", 0),
                    "text": seg["text"],
                    "open_url": f"{ep['url']}&t={int(start_ms/1000)}s",
                    "score": 0.8
                })
    # fallback: if nothing matches all tokens, return top segments that include ANY token
    if not results:
        tokens = q.lower().split()
        for ep in STATE["episodes"]:
            for seg in ep.get("segments", []):
                if any(t in seg["text"].lower() for t in tokens):
                    start_ms = seg.get("start_ms", 0)
                    results.append({
                        "id": f"{ep['id']}_{start_ms}",
                        "episode_id": ep["id"],
                        "title": ep["title"],
                        "url": ep["url"],
                        "yt_id": ep["yt_id"],
                        "start_ms": start_ms,
                        "end_ms": seg.get("end_ms", 0),
                        "text": seg["text"],
                        "open_url": f"{ep['url']}&t={int(start_ms/1000)}s",
                        "score": 0.5
                    })
    # limit to k
    results = results[: req.k]
    return {"results": results, "mode": "mock"}
