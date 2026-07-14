import React, { useState } from "react";
import type { MatchAnalysis, ShotPlacementData } from "../types/match";

interface Props {
  analysis: MatchAnalysis;
}

const ZONE_POSITIONS: Record<string, { x: number; y: number; w: number; h: number }> = {
  deuce_wide:   { x: 0,   y: 60, w: 25, h: 40 },
  deuce_middle: { x: 25,  y: 60, w: 25, h: 40 },
  ad_middle:    { x: 50,  y: 60, w: 25, h: 40 },
  ad_wide:      { x: 75,  y: 60, w: 25, h: 40 },
  short_deuce:  { x: 0,   y: 35, w: 50, h: 25 },
  short_ad:     { x: 50,  y: 35, w: 50, h: 25 },
  net_deuce:    { x: 0,   y: 10, w: 50, h: 25 },
  net_ad:       { x: 50,  y: 10, w: 50, h: 25 },
  deep_deuce:   { x: 0,   y: 60, w: 33, h: 40 },
  deep_ad:      { x: 67,  y: 60, w: 33, h: 40 },
  deep_center:  { x: 33,  y: 60, w: 34, h: 40 },
};

function getHeatColor(count: number, maxCount: number): string {
  if (maxCount === 0) return "rgba(42, 47, 62, 0.3)";
  const intensity = count / maxCount;
  if (intensity > 0.7) return "rgba(239, 68, 68, 0.6)";
  if (intensity > 0.4) return "rgba(251, 191, 36, 0.5)";
  if (intensity > 0.1) return "rgba(74, 222, 128, 0.4)";
  return "rgba(42, 47, 62, 0.3)";
}

export default function CourtHeatmap({ analysis }: Props) {
  const players = Object.keys(analysis.shot_placements);
  const [selectedPlayer, setSelectedPlayer] = useState(players[0] || "");

  const placements = analysis.shot_placements[selectedPlayer] || [];
  const maxCount = Math.max(...placements.map((p) => p.count), 1);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {players.map((p) => (
          <button
            key={p}
            onClick={() => setSelectedPlayer(p)}
            className="btn"
            style={{
              background: selectedPlayer === p ? "#22d3ee20" : "#2a2f3e",
              color: selectedPlayer === p ? "#22d3ee" : "#9ca3af",
              border: selectedPlayer === p ? "1px solid #22d3ee40" : "1px solid transparent",
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Shot Placement Map</h3>
          <svg viewBox="0 0 100 100" style={{ width: "100%", maxWidth: 400, margin: "0 auto", display: "block" }}>
            {/* Court outline */}
            <rect x="0" y="0" width="100" height="100" fill="#1a472a" rx="2" />
            <rect x="2" y="2" width="96" height="96" fill="none" stroke="#fff" strokeWidth="0.5" />
            {/* Net */}
            <line x1="2" y1="50" x2="98" y2="50" stroke="#ccc" strokeWidth="0.8" />
            {/* Service boxes */}
            <line x1="50" y1="25" x2="50" y2="75" stroke="#fff" strokeWidth="0.3" />
            <line x1="2" y1="25" x2="98" y2="25" stroke="#fff" strokeWidth="0.3" />
            <line x1="2" y1="75" x2="98" y2="75" stroke="#fff" strokeWidth="0.3" />
            {/* Center mark */}
            <line x1="50" y1="2" x2="50" y2="6" stroke="#fff" strokeWidth="0.3" />
            <line x1="50" y1="94" x2="50" y2="98" stroke="#fff" strokeWidth="0.3" />

            {/* Heatmap zones */}
            {placements.map((p) => {
              const pos = ZONE_POSITIONS[p.zone];
              if (!pos) return null;
              return (
                <g key={p.zone}>
                  <rect
                    x={pos.x}
                    y={pos.y}
                    width={pos.w}
                    height={pos.h}
                    fill={getHeatColor(p.count, maxCount)}
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="0.3"
                  />
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize="4"
                    fontWeight="bold"
                  >
                    {p.count}
                  </text>
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h / 2 + 5}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="rgba(255,255,255,0.7)"
                    fontSize="2.5"
                  >
                    {p.winners}W / {p.errors}E
                  </text>
                </g>
              );
            })}
          </svg>
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 12, fontSize: 12, color: "#6b7280" }}>
            <span><span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 2, background: "rgba(74, 222, 128, 0.4)", marginRight: 4, verticalAlign: "middle" }} /> Low</span>
            <span><span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 2, background: "rgba(251, 191, 36, 0.5)", marginRight: 4, verticalAlign: "middle" }} /> Medium</span>
            <span><span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 2, background: "rgba(239, 68, 68, 0.6)", marginRight: 4, verticalAlign: "middle" }} /> High</span>
          </div>
        </div>

        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Zone Breakdown</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {placements
              .sort((a, b) => b.count - a.count)
              .map((p) => (
                <div key={p.zone} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  background: "#0f1118",
                  borderRadius: 8,
                }}>
                  <span style={{ fontSize: 13, textTransform: "capitalize" }}>
                    {p.zone.replace(/_/g, " ")}
                  </span>
                  <div style={{ display: "flex", gap: 12, fontSize: 13 }}>
                    <span style={{ color: "#e1e4ea", fontWeight: 600 }}>{p.count} shots</span>
                    <span style={{ color: "#4ade80" }}>{p.winners} W</span>
                    <span style={{ color: "#f87171" }}>{p.errors} E</span>
                    <span style={{ color: "#6b7280" }}>
                      {p.count > 0 ? ((p.winners / p.count) * 100).toFixed(0) : 0}% eff
                    </span>
                  </div>
                </div>
              ))}
            {placements.length === 0 && (
              <div style={{ color: "#6b7280", textAlign: "center", padding: 20 }}>
                No placement data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
