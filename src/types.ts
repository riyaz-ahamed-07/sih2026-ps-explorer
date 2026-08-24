export type Flag = { id: string; label: string; tone: "good" | "warn" | "bad" | "neutral" };
export type Light = "green" | "yellow" | "red";

export type PS = {
  psNumber: string;
  psId: string;
  sNo: string;
  title: string;
  organization: string;
  department: string;
  category: string;
  themeSite: string;
  domain: string;
  description: string;
  datasetLink: string;
  youtubeLink: string;
  deadline: string;
  signals: Record<string, boolean>;
  relevance: { score: number; fit: string; light: Light; flags: Flag[] };
  analysis: any;
};

export type Dataset = {
  meta: {
    source: string;
    count: number;
    generatedFor: string;
    note: string;
    teamLikes: string[];
    teamDislikes: string[];
  };
  problemStatements: PS[];
};

export async function loadData(): Promise<Dataset> {
  // Respect Vite `base` (local `/` vs GitHub Pages `/sih2026-ps-explorer/`)
  const url = `${import.meta.env.BASE_URL}data/problem_statements.json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load problem statements (${res.status}) from ${url}`);
  return res.json();
}
