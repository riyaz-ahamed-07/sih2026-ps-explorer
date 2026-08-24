import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Dataset, PS } from "./types";
import { FlagList, Header, ScorePill, Callout } from "./components";

type Props = { data: Dataset };

export default function Home({ data }: Props) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [fit, setFit] = useState("All");
  const [domain, setDomain] = useState("All");
  const [sort, setSort] = useState<"score" | "id">("score");
  const [hwOnly, setHwOnly] = useState(false);
  const [shortlist, setShortlist] = useState(() => {
    try {
      return new Set<string>(JSON.parse(localStorage.getItem("sih-shortlist") || "[]"));
    } catch {
      return new Set<string>();
    }
  });

  const domains = useMemo(() => {
    const s = new Set(data.problemStatements.map((p) => p.domain));
    return ["All", ...Array.from(s).sort()];
  }, [data]);

  const filtered = useMemo(() => {
    let list = data.problemStatements.slice();
    const query = q.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.psNumber.toLowerCase().includes(query) ||
          p.organization.toLowerCase().includes(query) ||
          p.domain.toLowerCase().includes(query) ||
          p.analysis?.oneLiner?.toLowerCase().includes(query)
      );
    }
    if (cat !== "All") list = list.filter((p) => p.category === cat);
    if (fit !== "All") list = list.filter((p) => p.relevance.fit === fit);
    if (domain !== "All") list = list.filter((p) => p.domain === domain);
    if (hwOnly) list = list.filter((p) => p.category === "Hardware" || p.signals.hw);
    if (sort === "score") list.sort((a, b) => b.relevance.score - a.relevance.score || a.psNumber.localeCompare(b.psNumber));
    else list.sort((a, b) => a.psNumber.localeCompare(b.psNumber));
    return list;
  }, [data, q, cat, fit, domain, sort, hwOnly]);

  function toggleShort(id: string) {
    setShortlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem("sih-shortlist", JSON.stringify([...next]));
      return next;
    });
  }

  const counts = {
    green: data.problemStatements.filter((p) => p.relevance.light === "green").length,
    yellow: data.problemStatements.filter((p) => p.relevance.light === "yellow").length,
    red: data.problemStatements.filter((p) => p.relevance.light === "red").length,
  };

  return (
    <div className="app-shell">
      <Header />

      <Callout tone="secondary">
        <strong>Team profile baked in:</strong> likes {data.meta.teamLikes.join(", ")}. Dislikes{" "}
        {data.meta.teamDislikes.join(", ")}. Site Theme field is unreliable — use <strong>Domain</strong>.
      </Callout>

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <Stat label="Total PSs" value={String(data.meta.count)} />
        <Stat label="🟢 Strong fit" value={String(counts.green)} />
        <Stat label="Shortlisted" value={String(shortlist.size)} />
      </div>

      <div className="neo-card" style={{ padding: 16, marginBottom: 16 }}>
        <div className="grid-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
              SEARCH
            </label>
            <input
              className="neo-input"
              placeholder="ID, title, org, domain..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div>
            <label className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
              DOMAIN (content-inferred)
            </label>
            <select className="neo-select" value={domain} onChange={(e) => setDomain(e.target.value)}>
              {domains.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <select className="neo-select" style={{ width: "auto" }} value={cat} onChange={(e) => setCat(e.target.value)}>
            <option>All</option>
            <option>Hardware</option>
            <option>Software</option>
          </select>
          <select className="neo-select" style={{ width: "auto" }} value={fit} onChange={(e) => setFit(e.target.value)}>
            <option value="All">All fits</option>
            <option value="strong">Strong</option>
            <option value="possible">Possible</option>
            <option value="weak">Weak</option>
          </select>
          <select className="neo-select" style={{ width: "auto" }} value={sort} onChange={(e) => setSort(e.target.value as any)}>
            <option value="score">Sort: relevance</option>
            <option value="id">Sort: PS number</option>
          </select>
          <button className={`neo-btn ${hwOnly ? "success" : "secondary"}`} onClick={() => setHwOnly((v) => !v)}>
            {hwOnly ? "✓ HW/IoT signal" : "HW/IoT signal"}
          </button>
          <span className="muted mono" style={{ fontSize: 12, marginLeft: "auto" }}>
            Showing {filtered.length}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map((p) => (
          <PSCard key={p.psNumber} p={p} shortlisted={shortlist.has(p.psNumber)} onToggle={() => toggleShort(p.psNumber)} />
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="neo-card" style={{ padding: 14 }}>
      <div className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
        {label}
      </div>
      <div style={{ fontSize: 35, fontWeight: 900, marginTop: 4 }}>{value}</div>
    </div>
  );
}

function PSCard({ p, shortlisted, onToggle }: { p: PS; shortlisted: boolean; onToggle: () => void }) {
  return (
    <article className="neo-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
            <span className="badge secondary">{p.psNumber}</span>
            <span className="badge">{p.category}</span>
            <span className="badge neutral">{p.domain}</span>
            <ScorePill score={p.relevance.score} light={p.relevance.light} />
          </div>
          <h3 style={{ fontSize: 21, marginBottom: 6 }}>
            <Link to={`/ps/${p.psNumber}`} style={{ borderBottom: "3px solid var(--primary)" }}>
              {p.title}
            </Link>
          </h3>
          <p className="muted" style={{ marginBottom: 8 }}>
            {p.organization}
          </p>
          <p style={{ marginBottom: 10 }}>{p.analysis?.oneLiner}</p>
          <FlagList flags={p.relevance.flags} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link to={`/ps/${p.psNumber}`} className="neo-btn">
            Open full decode →
          </Link>
          <button className={`neo-btn ${shortlisted ? "success" : "secondary"}`} onClick={onToggle}>
            {shortlisted ? "★ Shortlisted" : "☆ Shortlist"}
          </button>
        </div>
      </div>
    </article>
  );
}
