import { useEffect, useState } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./Home";
import Detail from "./Detail";
import { loadData, type Dataset } from "./types";

export default function App() {
  const [data, setData] = useState<Dataset | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    loadData()
      .then(setData)
      .catch((e) => setErr(String(e)));
  }, []);

  if (err) {
    return (
      <div className="app-shell">
        <div className="neo-card" style={{ padding: 20, background: "#FEE2E2" }}>
          Failed to load data: {err}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="app-shell">
        <div className="neo-card" style={{ padding: 24 }}>Loading 226 problem statements…</div>
      </div>
    );
  }

  // HashRouter works reliably on GitHub Pages (no server rewrite needed).
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home data={data} />} />
        <Route path="/ps/:id" element={<Detail data={data} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
