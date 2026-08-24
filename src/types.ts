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
  const res = await fetch("/data/problem_statements.json");
  if (!res.ok) throw new Error("Failed to load problem statements");
  return res.json();
}
