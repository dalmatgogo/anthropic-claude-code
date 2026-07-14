import type { MatchListItem, MatchRecord } from "../types/match";

const BASE = "/api";

export async function uploadMatch(
  file: File,
  player1Name: string,
  player2Name: string,
  matchDate?: string,
  tournament?: string,
  surface?: string
): Promise<{ match_id: string; status: string; message: string }> {
  const form = new FormData();
  form.append("file", file);
  form.append("player1_name", player1Name);
  form.append("player2_name", player2Name);
  if (matchDate) form.append("match_date", matchDate);
  if (tournament) form.append("tournament", tournament);
  if (surface) form.append("surface", surface);

  const res = await fetch(`${BASE}/matches/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Upload failed" }));
    throw new Error(err.detail || "Upload failed");
  }
  return res.json();
}

export async function startAnalysis(matchId: string): Promise<{ status: string; message: string }> {
  const res = await fetch(`${BASE}/matches/${matchId}/analyze`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to start analysis");
  return res.json();
}

export async function getMatch(matchId: string): Promise<MatchRecord> {
  const res = await fetch(`${BASE}/matches/${matchId}`);
  if (!res.ok) throw new Error("Match not found");
  return res.json();
}

export async function listMatches(): Promise<MatchListItem[]> {
  const res = await fetch(`${BASE}/matches`);
  if (!res.ok) throw new Error("Failed to list matches");
  return res.json();
}

export async function deleteMatch(matchId: string): Promise<void> {
  const res = await fetch(`${BASE}/matches/${matchId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete match");
}
