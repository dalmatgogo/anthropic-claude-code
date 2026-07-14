import React, { useState } from "react";
import type { MatchRecord } from "../types/match";
import StatsOverview from "./StatsOverview";
import CourtHeatmap from "./CourtHeatmap";
import MomentumChart from "./MomentumChart";
import RallyAnalysis from "./RallyAnalysis";
import StrategyInsights from "./StrategyInsights";
import PointTimeline from "./PointTimeline";
import ServeAnalysis from "./ServeAnalysis";

interface Props {
  match: MatchRecord;
}

type Tab = "overview" | "shots" | "rallies" | "serve" | "strategy" | "points";

export default function MatchDashboard({ match }: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const analysis = match.analysis!;

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "shots", label: "Shot Placement" },
    { key: "rallies", label: "Rally Patterns" },
    { key: "serve", label: "Serve Analysis" },
    { key: "strategy", label: "Strategy & Development" },
    { key: "points", label: "Point-by-Point" },
  ];

  return (
    <div>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 24,
      }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700 }}>
            {match.player1_name} vs {match.player2_name}
          </h1>
          <div style={{ display: "flex", gap: 16, fontSize: 14, color: "#6b7280", marginTop: 6 }}>
            {match.tournament && <span>{match.tournament}</span>}
            {match.match_date && <span>{match.match_date}</span>}
            {match.surface && <span style={{ textTransform: "capitalize" }}>{match.surface}</span>}
            <span>{analysis.points.length} points analyzed</span>
          </div>
        </div>
        {analysis.sets.length > 0 && (
          <div style={{
            background: "#1a1d2e",
            border: "1px solid #2a2f3e",
            borderRadius: 12,
            padding: "12px 20px",
            display: "flex",
            gap: 16,
          }}>
            {analysis.sets.map((set, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>Set {i + 1}</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>
                  {set.player1_games}-{set.player2_games}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{
        display: "flex",
        gap: 4,
        marginBottom: 24,
        borderBottom: "1px solid #2a2f3e",
        paddingBottom: 4,
      }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "10px 20px",
              border: "none",
              borderRadius: "8px 8px 0 0",
              background: tab === t.key ? "#22d3ee15" : "transparent",
              color: tab === t.key ? "#22d3ee" : "#6b7280",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: tab === t.key ? 600 : 400,
              borderBottom: tab === t.key ? "2px solid #22d3ee" : "2px solid transparent",
              transition: "all 0.2s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <StatsOverview analysis={analysis} />}
      {tab === "shots" && <CourtHeatmap analysis={analysis} />}
      {tab === "rallies" && <RallyAnalysis analysis={analysis} />}
      {tab === "serve" && <ServeAnalysis analysis={analysis} />}
      {tab === "strategy" && <StrategyInsights analysis={analysis} />}
      {tab === "points" && <PointTimeline analysis={analysis} />}
    </div>
  );
}
