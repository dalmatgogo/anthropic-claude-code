import React, { useState } from "react";
import type { MatchAnalysis, Point } from "../types/match";

interface Props {
  analysis: MatchAnalysis;
}

const OUTCOME_COLORS: Record<string, string> = {
  winner: "#4ade80",
  ace: "#22d3ee",
  forced_error: "#fbbf24",
  unforced_error: "#f87171",
  double_fault: "#ef4444",
  in_play: "#6b7280",
  net: "#f472b6",
  out: "#fb923c",
};

export default function PointTimeline({ analysis }: Props) {
  const [expandedPoint, setExpandedPoint] = useState<string | null>(null);
  const [filterPlayer, setFilterPlayer] = useState<string>("all");

  const points = analysis.points;
  const filtered =
    filterPlayer === "all"
      ? points
      : points.filter((p) => p.winner === filterPlayer);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "#6b7280" }}>Filter by winner:</span>
        <button
          onClick={() => setFilterPlayer("all")}
          className="btn"
          style={{
            background: filterPlayer === "all" ? "#22d3ee20" : "#2a2f3e",
            color: filterPlayer === "all" ? "#22d3ee" : "#9ca3af",
            fontSize: 12,
            padding: "6px 14px",
          }}
        >
          All ({points.length})
        </button>
        <button
          onClick={() => setFilterPlayer(analysis.player1.name)}
          className="btn"
          style={{
            background: filterPlayer === analysis.player1.name ? "#4ade8020" : "#2a2f3e",
            color: filterPlayer === analysis.player1.name ? "#4ade80" : "#9ca3af",
            fontSize: 12,
            padding: "6px 14px",
          }}
        >
          {analysis.player1.name} ({points.filter((p) => p.winner === analysis.player1.name).length})
        </button>
        <button
          onClick={() => setFilterPlayer(analysis.player2.name)}
          className="btn"
          style={{
            background: filterPlayer === analysis.player2.name ? "#f472b620" : "#2a2f3e",
            color: filterPlayer === analysis.player2.name ? "#f472b6" : "#9ca3af",
            fontSize: 12,
            padding: "6px 14px",
          }}
        >
          {analysis.player2.name} ({points.filter((p) => p.winner === analysis.player2.name).length})
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((point) => {
          const isExpanded = expandedPoint === point.point_id;
          const isP1Winner = point.winner === analysis.player1.name;
          const winnerColor = isP1Winner ? "#4ade80" : "#f472b6";

          return (
            <div
              key={point.point_id}
              style={{
                background: "#1a1d2e",
                border: `1px solid ${isExpanded ? winnerColor + "40" : "#2a2f3e"}`,
                borderRadius: 12,
                overflow: "hidden",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onClick={() => setExpandedPoint(isExpanded ? null : point.point_id)}
            >
              <div style={{
                padding: "14px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <span style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#6b7280",
                    width: 32,
                  }}>
                    #{point.point_number}
                  </span>
                  <span style={{ fontSize: 13, color: "#9ca3af" }}>
                    {point.set_score && `Set: ${point.set_score}`}
                    {point.game_score && ` | Game: ${point.game_score}`}
                  </span>
                  <span style={{ fontSize: 13 }}>
                    Server: <strong>{point.server}</strong>
                  </span>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{
                    fontSize: 12,
                    padding: "3px 10px",
                    borderRadius: 12,
                    background: `${OUTCOME_COLORS[point.how_won]}20`,
                    color: OUTCOME_COLORS[point.how_won],
                    fontWeight: 600,
                    textTransform: "capitalize",
                  }}>
                    {point.how_won.replace(/_/g, " ")}
                  </span>
                  <span style={{ fontSize: 13, color: "#6b7280" }}>
                    Rally: {point.rally_length}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: winnerColor }}>
                    {point.winner}
                  </span>
                  <span style={{ fontSize: 16, color: "#6b7280" }}>
                    {isExpanded ? "▲" : "▼"}
                  </span>
                </div>
              </div>

              {isExpanded && point.shots.length > 0 && (
                <div style={{
                  padding: "0 20px 16px",
                  borderTop: "1px solid #2a2f3e",
                }}>
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "60px 100px 100px 100px 80px 80px 80px",
                    gap: 4,
                    padding: "12px 0 8px",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#6b7280",
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}>
                    <span>Time</span>
                    <span>Player</span>
                    <span>Shot</span>
                    <span>Outcome</span>
                    <span>Placement</span>
                    <span>Speed</span>
                    <span>Spin</span>
                  </div>
                  {point.shots.map((shot, i) => {
                    const isP1 = shot.player === analysis.player1.name;
                    return (
                      <div
                        key={i}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "60px 100px 100px 100px 80px 80px 80px",
                          gap: 4,
                          padding: "6px 0",
                          fontSize: 13,
                          borderBottom: i < point.shots.length - 1 ? "1px solid #1f2333" : "none",
                        }}
                      >
                        <span style={{ color: "#6b7280" }}>{shot.timestamp.toFixed(1)}s</span>
                        <span style={{ color: isP1 ? "#4ade80" : "#f472b6", fontWeight: 500 }}>
                          {shot.player}
                        </span>
                        <span style={{ textTransform: "capitalize" }}>
                          {shot.shot_type.replace(/_/g, " ")}
                        </span>
                        <span style={{ color: OUTCOME_COLORS[shot.outcome] || "#e1e4ea", textTransform: "capitalize" }}>
                          {shot.outcome.replace(/_/g, " ")}
                        </span>
                        <span style={{ color: "#9ca3af", textTransform: "capitalize" }}>
                          {shot.placement?.replace(/_/g, " ") || "-"}
                        </span>
                        <span style={{ color: "#9ca3af", textTransform: "capitalize" }}>
                          {shot.speed_estimate || "-"}
                        </span>
                        <span style={{ color: "#9ca3af", textTransform: "capitalize" }}>
                          {shot.spin || "-"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>
          No points to display
        </div>
      )}
    </div>
  );
}
