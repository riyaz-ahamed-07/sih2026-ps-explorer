import { Link } from "react-router-dom";
import type { PS } from "./types";

export function Header({ subtitle }: { subtitle?: string }) {
  return (
    <header className="neo-card" style={{ padding: 20, marginBottom: 20, background: "var(--primary)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div>
          <div className="mono" style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
            SIH 2026 · INTERNAL PREP
          </div>
          <h1 style={{ fontSize: 35, letterSpacing: "-0.03em" }}>PS Explorer</h1>
          <p className="muted" style={{ marginTop: 8, maxWidth: 640 }}>
            {subtitle ??
              "All 226 problem statements, scored for your hardware / ECE / IoT / energy team — with full 10-factor decode before you build."}
          </p>
        </div>
        <Link to="/" className="neo-btn secondary">
          All PSs
        </Link>
      </div>
    </header>
  );
}

export function ScorePill({ score, light }: { score: number; light: string }) {
  return (
    <span className="badge primary" title="Team relevance score">
      <span className={`light-dot ${light}`} />
      {score}/100
    </span>
  );
}

export function FlagList({ flags }: { flags: PS["relevance"]["flags"] }) {
  if (!flags?.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {flags.map((f) => (
        <span key={f.id} className={`badge ${f.tone === "good" ? "good" : f.tone === "bad" ? "bad" : f.tone === "warn" ? "warn" : "neutral"}`}>
          {f.label}
        </span>
      ))}
    </div>
  );
}

export function Section({
  icon,
  title,
  children,
  accent,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <section className="neo-card" style={{ padding: 0, overflow: "hidden", marginBottom: 16 }}>
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "3px solid var(--border)",
          background: accent || "#fff",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontSize: 22 }}>{icon}</span>
        <h2 style={{ fontSize: 21 }}>{title}</h2>
      </div>
      <div style={{ padding: 16 }}>{children}</div>
    </section>
  );
}

export function Bullet({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

export function Callout({ children, tone = "primary" }: { children: React.ReactNode; tone?: string }) {
  const bg =
    tone === "success" ? "#DCFCE7" : tone === "danger" ? "#FEE2E2" : tone === "warning" ? "#FFEDD5" : tone === "secondary" ? "#EDE9FE" : "var(--primary)";
  return (
    <aside
      className="neo-card"
      style={{
        padding: 14,
        background: bg,
        marginBottom: 12,
        boxShadow: "3px 3px 0 var(--border)",
      }}
    >
      {children}
    </aside>
  );
}
