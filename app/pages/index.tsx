import React, { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

type Result = {
  id: string;
  episode_id: string;
  title: string;
  url: string;
  yt_id: string;
  start_ms: number;
  end_ms: number;
  text: string;
  open_url?: string;
  score?: number;
};

function msToMMSS(ms: number) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2,"0")}:${r.toString().padStart(2,"0")}`;
}

export default function Home() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [episodes, setEpisodes] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API_BASE}/episodes`).then(r=>r.json()).then(d=>setEpisodes(d.episodes||[])).catch(()=>{});
  }, []);

  async function onSearch() {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, k: 8 })
      });
      const data = await res.json();
      setResults(data.results||[]);
    } catch (e:any) {
      setError(e?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{fontFamily:"Inter, system-ui, sans-serif", padding: 24, maxWidth: 980, margin: "0 auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <h1>Second Brain — Demo</h1>
        <div style={{fontSize:12,opacity:0.7}}>{episodes.length} episodes indexed</div>
      </header>

      <section style={{marginTop:16, padding:16, border:"1px solid #e5e7eb", borderRadius:12}}>
        <div style={{display:"flex", gap:8}}>
          <input
            value={q}
            onChange={(e)=>setQ(e.target.value)}
            onKeyDown={(e)=>{ if(e.key==="Enter") onSearch(); }}
            placeholder="Ask about agent frameworks, evaluation metrics, vector databases, prompt engineering…"
            aria-label="Search"
            style={{flex:1, padding:"12px 14px", border:"1px solid #d1d5db", borderRadius:10}}
          />
          <button onClick={onSearch} style={{padding:"12px 16px", borderRadius:10, background:"#111827", color:"#fff", border:"1px solid #111827"}}>Search</button>
        </div>
        {loading && <div style={{marginTop:8, fontSize:12}}>Searching…</div>}
        {error && <div style={{marginTop:8, fontSize:12, color:"#b91c1c"}}>{error}</div>}
      </section>

      <section style={{marginTop:16}}>
        <h3 style={{marginBottom:8}}>Results</h3>
        {results.length === 0 && <div style={{border:"1px dashed #d1d5db", borderRadius:12, padding:16}}>No results yet. Try: <i>agent frameworks</i> or <i>prompt engineering</i>.</div>}
        <div style={{display:"grid", gridTemplateColumns:"1fr", gap:12}}>
          {results.map(r => (
            <article key={r.id} style={{border:"1px solid #e5e7eb", borderRadius:12, padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <div>
                  <strong>{r.title}</strong>
                  <div style={{fontSize:12, color:"#6b7280"}}>Start {msToMMSS(r.start_ms)}{typeof r.score === "number" ? ` • score ${r.score.toFixed(2)}` : ""}</div>
                </div>
                <div>
                  {r.open_url && <a href={r.open_url} target="_blank" rel="noreferrer" style={{color:"#2563eb"}}>Open at {msToMMSS(r.start_ms)}</a>}
                </div>
              </div>
              <p style={{marginTop:8, lineHeight:1.6}}>{r.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
