import React, { useState } from "react";
import type { MatchAnalysis, StrategyInsight } from "../types/match";

interface Props {
  analysis: MatchAnalysis;
}

const CATEGORY_COLORS: Record<string, string> = {
  serve_patterns: "#4ade80",
  return_tactics: "#22d3ee",
  baseline_play: "#f472b6",
  net_game: "#fbbf24",
  mental_game: "#a78bfa",
  point_construction: "#fb923c",
  movement: "#34d399",
  shot_selection: "#60a5fa",
  development_priority: "#ef4444",
  strength: "#4ade80",
  improvement: "#fbbf24",
  general: "#6b7280",
};

const CATEGORY_LABELS: Record<string, string> = {
  serve_patterns: "Serve Patterns",
  return_tactics: "Return Tactics",
  baseline_play: "Baseline Play",
  net_game: "Net Game",
  mental_game: "Mental Game",
  point_construction: "Point Construction",
  movement: "Movement",
  shot_selection: "Shot Selection",
  development_priority: "Development Priority",
  strength: "Strength",
  improvement: "Area to Improve",
};

export default function StrategyInsights({ analysis }: Props) {
  const [filter, setFilter] = useState<string>("all");

  const strategies = analysis.strategies;
  const categories = Array.from(new Set(strategies.map((s) => s.category)));

  const filtered = filter === "all" ? strategies : strategies.filter((s) => s.category === filter);

  const priorities = strategies.filter((s) => s.category === "development_priority");
  const strengths = strategies.filter((s) => s.category === "strength");
  const improvements = strategies.filter((s) => s.category === "improvement");
  const tactical = strategies.filter(
    (s) => !["development_priority", "strength", "improvement"].includes(s.category)
  );

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, marginBottom: 32 }}>
        {priorities.length > 0 && (
          <div style={{
            background: "linear-gradient(135deg, #ef444410, #1a1d2e)",
            border: "1px solid #ef444430",
            borderRadius: 16,
            padding: 24,
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#ef4444", marginBottom: 16 }}>
              Training Priorities
            </h3>
            <ol style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              {priorities.map((p, i) => (
                <li key={i} style={{ fontSize: 14, lineHeight: 1.5 }}>
                  {p.description}
                </li>
              ))}
            </ol>
          </div>
        )}

        {strengths.length > 0 && (
          <div style={{
            background: "linear-gradient(135deg, #4ade8010, #1a1d2e)",
            border: "1px solid #4ade8030",
            borderRadius: 16,
            padding: 24,
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#4ade80", marginBottom: 16 }}>
              Strengths
            </h3>
            <ul style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              {strengths.map((s, i) => (
                <li key={i} style={{ fontSize: 14, lineHeight: 1.5 }}>
                  {s.description}
                </li>
              ))}
            </ul>
          </div>
        )}

        {improvements.length > 0 && (
          <div style={{
            background: "linear-gradient(135deg, #fbbf2410, #1a1d2e)",
            border: "1px solid #fbbf2430",
            borderRadius: 16,
            padding: 24,
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#fbbf24", marginBottom: 16 }}>
              Areas to Improve
            </h3>
            <ul style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              {improvements.map((s, i) => (
                <li key={i} style={{ fontSize: 14, lineHeight: 1.5 }}>
                  {s.description}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {tactical.length > 0 && (
        <>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Tactical Analysis</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            <button
              onClick={() => setFilter("all")}
              className="btn"
              style={{
                background: filter === "all" ? "#22d3ee20" : "#2a2f3e",
                color: filter === "all" ? "#22d3ee" : "#9ca3af",
                fontSize: 12,
                padding: "6px 14px",
              }}
            >
              All
            </button>
            {categories
              .filter((c) => !["development_priority", "strength", "improvement"].includes(c))
              .map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className="btn"
                  style={{
                    background: filter === cat ? `${CATEGORY_COLORS[cat]}20` : "#2a2f3e",
                    color: filter === cat ? CATEGORY_COLORS[cat] : "#9ca3af",
                    fontSize: 12,
                    padding: "6px 14px",
                  }}
                >
                  {CATEGORY_LABELS[cat] || cat}
                </button>
              ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(filter === "all" ? tactical : tactical.filter((s) => s.category === filter)).map(
              (insight, i) => (
                <InsightCard key={i} insight={insight} />
              )
            )}
          </div>
        </>
      )}

      {strategies.length === 0 && (
        <div style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>
          No strategy insights available
        </div>
      )}
    </div>
  );
}

function InsightCard({ insight }: { insight: StrategyInsight }) {
  const color = CATEGORY_COLORS[insight.category] || "#6b7280";

  return (
    <div style={{
      background: "#1a1d2e",
      border: "1px solid #2a2f3e",
      borderRadius: 12,
      padding: "20px 24px",
      borderLeft: `3px solid ${color}`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <span style={{
            fontSize: 11,
            fontWeight: 600,
            color,
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}>
            {CATEGORY_LABELS[insight.category] || insight.category}
          </span>
          <h4 style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{insight.title}</h4>
        </div>
        <div style={{
          fontSize: 12,
          color: "#6b7280",
          background: "#0f1118",
          padding: "4px 10px",
          borderRadius: 12,
        }}>
          {(insight.confidence * 100).toFixed(0)}% confidence
        </div>
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.6, color: "#b4b9c4" }}>
        {insight.description}
      </p>
    </div>
  );
}
