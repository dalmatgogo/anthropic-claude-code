import React from "react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { MatchAnalysis } from "../types/match";

interface Props {
  analysis: MatchAnalysis;
}

export default function ServeAnalysis({ analysis }: Props) {
  const { player1: p1, player2: p2, points } = analysis;

  const p1ServePoints = points.filter((p) => p.server === p1.name);
  const p2ServePoints = points.filter((p) => p.server === p2.name);
  const p1ServeWon = p1ServePoints.filter((p) => p.winner === p1.name).length;
  const p2ServeWon = p2ServePoints.filter((p) => p.winner === p2.name).length;

  const p1ServePct = p1.first_serve_total > 0 ? (p1.first_serve_in / p1.first_serve_total) * 100 : 0;
  const p2ServePct = p2.first_serve_total > 0 ? (p2.first_serve_in / p2.first_serve_total) * 100 : 0;

  const p1ServiceHold = p1ServePoints.length > 0 ? (p1ServeWon / p1ServePoints.length) * 100 : 0;
  const p2ServiceHold = p2ServePoints.length > 0 ? (p2ServeWon / p2ServePoints.length) * 100 : 0;

  const p1ReturnWon = p2ServePoints.filter((p) => p.winner === p1.name).length;
  const p2ReturnWon = p1ServePoints.filter((p) => p.winner === p2.name).length;
  const p1ReturnPct = p2ServePoints.length > 0 ? (p1ReturnWon / p2ServePoints.length) * 100 : 0;
  const p2ReturnPct = p1ServePoints.length > 0 ? (p2ReturnWon / p1ServePoints.length) * 100 : 0;

  const servePlacementP1: Record<string, number> = {};
  const servePlacementP2: Record<string, number> = {};
  for (const point of points) {
    const serveShot = point.shots.find((s) => s.shot_type === "serve");
    if (serveShot?.placement) {
      if (serveShot.player === p1.name) {
        servePlacementP1[serveShot.placement] = (servePlacementP1[serveShot.placement] || 0) + 1;
      } else {
        servePlacementP2[serveShot.placement] = (servePlacementP2[serveShot.placement] || 0) + 1;
      }
    }
  }

  const radarData = [
    { category: "1st Serve %", p1: p1ServePct, p2: p2ServePct },
    { category: "Serve Points Won", p1: p1ServiceHold, p2: p2ServiceHold },
    { category: "Return Points Won", p1: p1ReturnPct, p2: p2ReturnPct },
    { category: "Aces (norm)", p1: Math.min(p1.aces * 10, 100), p2: Math.min(p2.aces * 10, 100) },
    { category: "No DFs (norm)", p1: Math.max(100 - p1.double_faults * 15, 0), p2: Math.max(100 - p2.double_faults * 15, 0) },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatBox label={`${p1.name} 1st Serve %`} value={`${p1ServePct.toFixed(0)}%`} sub={`${p1.first_serve_in}/${p1.first_serve_total}`} color="#4ade80" />
        <StatBox label={`${p2.name} 1st Serve %`} value={`${p2ServePct.toFixed(0)}%`} sub={`${p2.first_serve_in}/${p2.first_serve_total}`} color="#f472b6" />
        <StatBox label={`${p1.name} Service Hold`} value={`${p1ServiceHold.toFixed(0)}%`} sub={`${p1ServeWon}/${p1ServePoints.length} pts`} color="#4ade80" />
        <StatBox label={`${p2.name} Service Hold`} value={`${p2ServiceHold.toFixed(0)}%`} sub={`${p2ServeWon}/${p2ServePoints.length} pts`} color="#f472b6" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Serve & Return Radar</h3>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a2f3e" />
              <PolarAngleAxis dataKey="category" stroke="#6b7280" fontSize={11} />
              <Tooltip
                contentStyle={{ background: "#1a1d2e", border: "1px solid #2a2f3e", borderRadius: 8, fontSize: 13 }}
              />
              <Radar name={p1.name} dataKey="p1" stroke="#4ade80" fill="#4ade8030" strokeWidth={2} />
              <Radar name={p2.name} dataKey="p2" stroke="#f472b6" fill="#f472b630" strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Serve Placement</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#4ade80", marginBottom: 12 }}>{p1.name}</div>
              {Object.entries(servePlacementP1)
                .sort(([, a], [, b]) => b - a)
                .map(([zone, count]) => (
                  <div key={zone} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    fontSize: 13,
                    borderBottom: "1px solid #2a2f3e",
                  }}>
                    <span style={{ textTransform: "capitalize", color: "#9ca3af" }}>{zone.replace(/_/g, " ")}</span>
                    <span style={{ fontWeight: 600 }}>{count}</span>
                  </div>
                ))}
              {Object.keys(servePlacementP1).length === 0 && (
                <span style={{ color: "#6b7280", fontSize: 13 }}>No data</span>
              )}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#f472b6", marginBottom: 12 }}>{p2.name}</div>
              {Object.entries(servePlacementP2)
                .sort(([, a], [, b]) => b - a)
                .map(([zone, count]) => (
                  <div key={zone} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    fontSize: 13,
                    borderBottom: "1px solid #2a2f3e",
                  }}>
                    <span style={{ textTransform: "capitalize", color: "#9ca3af" }}>{zone.replace(/_/g, " ")}</span>
                    <span style={{ fontWeight: 600 }}>{count}</span>
                  </div>
                ))}
              {Object.keys(servePlacementP2).length === 0 && (
                <span style={{ color: "#6b7280", fontSize: 13 }}>No data</span>
              )}
            </div>
          </div>
        </div>

        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
          gridColumn: "1 / -1",
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Serve+1 Analysis</h3>
          <p style={{ fontSize: 14, color: "#9ca3af", marginBottom: 16 }}>
            What happens on the shot immediately after the serve (the "serve+1" pattern).
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <ServePlusOneBlock points={points} playerName={p1.name} color="#4ade80" />
            <ServePlusOneBlock points={points} playerName={p2.name} color="#f472b6" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ServePlusOneBlock({ points, playerName, color }: { points: MatchAnalysis["points"]; playerName: string; color: string }) {
  const servePoints = points.filter((p) => p.server === playerName);
  const servePlus1: Record<string, number> = {};
  let total = 0;

  for (const point of servePoints) {
    if (point.shots.length >= 3) {
      const thirdShot = point.shots[2];
      if (thirdShot.player === playerName) {
        const key = thirdShot.shot_type.replace(/_/g, " ");
        servePlus1[key] = (servePlus1[key] || 0) + 1;
        total++;
      }
    }
  }

  return (
    <div>
      <div style={{ fontSize: 14, fontWeight: 600, color, marginBottom: 12 }}>{playerName}</div>
      {Object.entries(servePlus1)
        .sort(([, a], [, b]) => b - a)
        .map(([type, count]) => {
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={type} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span style={{ textTransform: "capitalize" }}>{type}</span>
                <span style={{ color: "#6b7280" }}>{count} ({pct.toFixed(0)}%)</span>
              </div>
              <div style={{ background: "#0f1118", borderRadius: 4, height: 6 }}>
                <div style={{ background: color, width: `${pct}%`, height: "100%", borderRadius: 4 }} />
              </div>
            </div>
          );
        })}
      {total === 0 && <span style={{ color: "#6b7280", fontSize: 13 }}>Not enough data</span>}
    </div>
  );
}

function StatBox({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div style={{
      background: "#1a1d2e",
      border: "1px solid #2a2f3e",
      borderRadius: 12,
      padding: "16px 20px",
    }}>
      <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{sub}</div>
    </div>
  );
}
