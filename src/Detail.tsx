import { Link, useParams } from "react-router-dom";
import type { Dataset } from "./types";
import { Bullet, Callout, FlagList, Header, ScorePill, Section } from "./components";

export default function Detail({ data }: { data: Dataset }) {
  const { id } = useParams();
  const p = data.problemStatements.find((x) => x.psNumber === id || x.psId === id);

  if (!p) {
    return (
      <div className="app-shell">
        <Header subtitle="PS not found" />
        <Link to="/" className="neo-btn">
          ← Back
        </Link>
      </div>
    );
  }

  const a = p.analysis;
  const v = a.verdict;
  const verdictBg = v.light === "green" ? "#DCFCE7" : v.light === "yellow" ? "#FFEDD5" : "#FEE2E2";

  return (
    <div className="app-shell">
      <Header subtitle={`${p.psNumber} · full problem-statement decode`} />

      <div className="neo-card" style={{ padding: 20, marginBottom: 16, background: verdictBg }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          <span className="badge secondary">{p.psNumber}</span>
          <span className="badge">{p.category}</span>
          <span className="badge neutral">{p.domain}</span>
          <ScorePill score={p.relevance.score} light={p.relevance.light} />
          <span className="badge">{p.themeSite || "theme n/a"}</span>
        </div>
        <h1 style={{ fontSize: 27, marginBottom: 8 }}>{p.title}</h1>
        <p className="muted" style={{ marginBottom: 8 }}>
          {p.organization}
          {p.department ? ` · ${p.department}` : ""}
        </p>
        <FlagList flags={p.relevance.flags} />
        <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link to="/" className="neo-btn secondary">
            ← All PSs
          </Link>
          {p.datasetLink && p.datasetLink !== "#" && (
            <a className="neo-btn" href={p.datasetLink} target="_blank" rel="noreferrer">
              Dataset link
            </a>
          )}
        </div>
      </div>

      <Callout>
        <strong>🎯 Before you build:</strong> decode the problem. Most teams lose by misreading the PS or picking flashy work that doesn't fit the team — not because the idea is bad.
      </Callout>

      <Section icon="📝" title="Plain-English summary" accent="var(--primary)">
        <p style={{ fontSize: 17, marginBottom: 12 }}>{a.oneLiner}</p>
        <details>
          <summary className="mono" style={{ cursor: "pointer", fontWeight: 700 }}>
            Read full official description
          </summary>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "var(--font)",
              fontSize: 14,
              marginTop: 12,
              padding: 12,
              border: "2px dashed var(--border)",
              borderRadius: 8,
              background: "#FAFAF8",
            }}
          >
            {p.description}
          </pre>
        </details>
      </Section>

      <Section icon="🔎" title="1. Pain Points & Core Understanding">
        <h3 style={{ fontSize: 17, marginBottom: 6 }}>Exact problem</h3>
        <p style={{ marginBottom: 12 }}>{a.painPoints.problem}</p>
        <div className="grid-2">
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>Root causes</h3>
            <Bullet items={a.painPoints.rootCauses} />
          </div>
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>Stakeholders</h3>
            <Bullet items={a.painPoints.stakeholders} />
          </div>
        </div>
        <h3 style={{ fontSize: 17, margin: "12px 0 6px" }}>Current challenges</h3>
        <Bullet items={a.painPoints.currentChallenges} />
      </Section>

      <Section icon="⚙️" title="2. Feasibility of Execution">
        <p style={{ marginBottom: 10 }}>
          Timeline realistic for internal SIH?{" "}
          <strong>{a.feasibility.timelineOk ? "Yes — with a sharp MVP" : "Risky — scope or kit may block you"}</strong>
        </p>
        <div className="grid-2">
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>Tech requirements</h3>
            <Bullet items={a.feasibility.techRequirements} />
          </div>
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>Blockers</h3>
            <Bullet items={a.feasibility.blockers} />
          </div>
        </div>
        <h3 style={{ fontSize: 17, margin: "12px 0 6px" }}>MVP that can impress</h3>
        <Bullet items={a.feasibility.mvp} />
      </Section>

      <Section icon="🌍" title="3. Impact & Relevance">
        <div className="grid-2">
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>Who benefits</h3>
            <Bullet items={a.impact.beneficiaries} />
          </div>
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>Why judges care</h3>
            <p>{a.impact.whyJudgesCare}</p>
          </div>
        </div>
        <p style={{ marginTop: 12 }}>
          <strong>Real-world:</strong> {a.impact.realWorld}
        </p>
        <p style={{ marginTop: 8 }}>
          <strong>Scalability:</strong> {a.impact.scalability}
        </p>
      </Section>

      <Section icon="💡" title="4. Scope of Innovation (Existing Solutions)">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr>
                <th style={th}>Existing / competitor space</th>
                <th style={th}>Gap you can attack</th>
              </tr>
            </thead>
            <tbody>
              {a.innovation.existing.map((c: any, i: number) => (
                <tr key={i}>
                  <td style={td}>{c.name}</td>
                  <td style={td}>{c.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 12 }}>
          <strong>Our angle:</strong> {a.innovation.ourAngle}
        </p>
        <p style={{ marginTop: 8 }}>
          <strong>Standout tech levers:</strong> {a.innovation.standoutTech.join(" · ")}
        </p>
        <Callout tone="warning">
          <strong>🕵️ Validate for real:</strong> Product Hunt · GitHub · Play Store · data.gov.in · Google Scholar — before you claim novelty.
        </Callout>
      </Section>

      <Section icon="🧩" title="5. Clarity of Problem Statement">
        <h3 style={{ fontSize: 17, marginBottom: 6 }}>What is being asked</h3>
        <p style={{ marginBottom: 12 }}>{a.clarity.deliverables}</p>
        <h3 style={{ fontSize: 17, marginBottom: 6 }}>Where teams misread it</h3>
        <Bullet items={a.clarity.misinterpretations} />
        <p style={{ marginTop: 12 }}>
          <strong>Frame it as:</strong> {a.clarity.framing}
        </p>
      </Section>

      <Section icon="🎯" title="6. Evaluator's Perspective">
        <h3 style={{ fontSize: 17, marginBottom: 6 }}>What they judge</h3>
        <Bullet items={a.evaluator.judgesOn} />
        <h3 style={{ fontSize: 17, margin: "12px 0 6px" }}>Red flags</h3>
        <Bullet items={a.evaluator.redFlags} />
      </Section>

      <Section icon="👥" title="7. Strategy for Team Fit & Execution">
        <p style={{ marginBottom: 8 }}>
          <strong>Ideal ratio:</strong> {a.teamStrategy.idealRatio}
        </p>
        <h3 style={{ fontSize: 17, marginBottom: 6 }}>Skills needed</h3>
        <Bullet items={a.teamStrategy.skillsNeeded} />
        <h3 style={{ fontSize: 17, margin: "12px 0 6px" }}>Research steps before coding</h3>
        <Bullet items={a.teamStrategy.researchSteps} />
      </Section>

      <Section icon="🤖" title="8. AI-Buildability Split (20/80)">
        <div className="grid-2">
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>AI can build fast (20%)</h3>
            <Bullet items={a.aiSplit.aiCanBuild20} />
          </div>
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>You must own (80%)</h3>
            <Bullet items={a.aiSplit.humansMustOwn80} />
          </div>
        </div>
        <p style={{ marginTop: 12 }}>
          <strong>Risk of AI-only:</strong> {a.aiSplit.aiOnlyRisk}
        </p>
        <p style={{ marginTop: 8 }}>
          <strong>Live judge change:</strong> {a.aiSplit.liveChange}
        </p>
      </Section>

      <Section icon="📊" title="9. Data & Resource Availability">
        <p>
          <strong>Availability:</strong> {a.data.availability}
        </p>
        {a.data.datasetLink && a.data.datasetLink !== "#" && (
          <p style={{ marginTop: 8, wordBreak: "break-all" }}>
            <strong>Link:</strong> {a.data.datasetLink}
          </p>
        )}
        <p style={{ marginTop: 8 }}>
          <strong>Backup plan:</strong> {a.data.backup}
        </p>
      </Section>

      <Section icon="🎤" title="10. Judge Q&A Stress-Test">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {a.judgeQA.map((qa: any, i: number) => (
            <div key={i} style={{ border: "2px solid var(--border)", borderRadius: 8, padding: 12 }}>
              <div className="mono" style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Q{i + 1}
              </div>
              <p style={{ fontWeight: 700, marginBottom: 6 }}>{qa.q}</p>
              <p style={{ marginBottom: 6 }}>
                <strong>Answer:</strong> {qa.a}
              </p>
              <p className="muted">
                <strong>Follow-up:</strong> {qa.followup}
              </p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 12 }}>
          <strong>Weakest point a sharp judge hits first:</strong> usually demo reliability + competitor gap specificity.
        </p>
      </Section>

      <Section icon="⚖️" title="SWOT (hackathon context)" accent="#EDE9FE">
        <div className="grid-2">
          <SwotBox title="💪 Strengths" items={a.swot.strengths} bg="#DCFCE7" />
          <SwotBox title="⚠️ Weaknesses" items={a.swot.weaknesses} bg="#FEE2E2" />
          <SwotBox title="🌱 Opportunities" items={a.swot.opportunities} bg="#FFEDD5" />
          <SwotBox title="🔥 Threats" items={a.swot.threats} bg="#EDE9FE" />
        </div>
        <p style={{ marginTop: 12 }}>
          <strong>SWOT verdict:</strong> {a.swot.verdict}
        </p>
      </Section>

      <Section icon="🚦" title="Go / No-Go checklist">
        <div className="grid-2">
          <Check label="Clarity" ok={a.goNoGo.clarity} />
          <Check label="AI-buildability understood" ok={a.goNoGo.aiBuildability} />
          <Check label="Competitive positioning" ok={a.goNoGo.competitive} />
          <Check label="Resource readiness" ok={a.goNoGo.resources} />
          <Check label="Judge readiness" ok={a.goNoGo.judgeReady} />
          <Check label="Team alignment signal" ok={a.goNoGo.teamAlignment} />
        </div>
      </Section>

      <div className="neo-card" style={{ padding: 20, background: verdictBg, marginBottom: 24 }}>
        <div className="mono" style={{ fontWeight: 700, marginBottom: 6 }}>
          FINAL VERDICT
        </div>
        <h2 style={{ fontSize: 27, marginBottom: 8 }}>
          {v.light === "green" ? "🟢 Green Light" : v.light === "yellow" ? "🟡 Yellow Light" : "🔴 Red Light"}
        </h2>
        <p style={{ fontSize: 17 }}>{v.reason}</p>
        <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
          Heuristic analysis from PS text + your team profile. Deepen competitor research for your final 3 before locking.
        </p>
      </div>
    </div>
  );
}

function SwotBox({ title, items, bg }: { title: string; items: string[]; bg: string }) {
  return (
    <div style={{ background: bg, border: "2px solid var(--border)", borderRadius: 8, padding: 12 }}>
      <h3 style={{ fontSize: 17, marginBottom: 8 }}>{title}</h3>
      <Bullet items={items} />
    </div>
  );
}

function Check({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: 10,
        border: "2px solid var(--border)",
        borderRadius: 8,
        background: ok ? "#DCFCE7" : "#FEE2E2",
      }}
    >
      <span style={{ fontWeight: 900 }}>{ok ? "☑" : "☐"}</span>
      <span>{label}</span>
    </div>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  borderBottom: "3px solid var(--border)",
  padding: "8px 10px",
  fontFamily: "var(--mono)",
  fontSize: 12,
};
const td: React.CSSProperties = {
  borderBottom: "2px solid #E5E7EB",
  padding: "10px",
  verticalAlign: "top",
};
