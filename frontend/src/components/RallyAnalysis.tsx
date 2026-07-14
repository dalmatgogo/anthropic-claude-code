import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { MatchAnalysis } from "../types/match";

interface Props {
  analysis: MatchAnalysis;
}

export default function RallyAnalysis({ analysis }: Props) {
  const { player1: p1, player2: p2, points } = analysis;

  const rallyLengths: Record<number, number> = {};
  for (const point of points) {
    const len = point.rally_length;
    rallyLengths[len] = (rallyLengths[len] || 0) + 1;
  }

  const rallyData = Object.entries(rallyLengths)
    .map(([len, count]) => ({ rally_length: Number(len), count }))
    .sort((a, b) => a.rally_length - b.rally_length);

  const shotTypeCounts: Record<string, number> = {};
  for (const point of points) {
    for (const shot of point.shots) {
      shotTypeCounts[shot.shot_type] = (shotTypeCounts[shot.shot_type] || 0) + 1;
    }
  }

  const shotTypeData = Object.entries(shotTypeCounts)
    .map(([type, count]) => ({ name: type.replace(/_/g, " "), value: count }))
    .sort((a, b) => b.value - a.value);

  const COLORS = ["#4ade80", "#22d3ee", "#f472b6", "#fbbf24", "#a78bfa", "#fb923c", "#34d399", "#f87171"];

  const outcomeData = [
    { name: "Winners", p1: p1.winners, p2: p2.winners },
    { name: "Unforced Errors", p1: p1.unforced_errors, p2: p2.unforced_errors },
    { name: "Forced Errors", p1: p1.forced_errors, p2: p2.forced_errors },
    { name: "Aces", p1: p1.aces, p2: p2.aces },
    { name: "Double Faults", p1: p1.double_faults, p2: p2.double_faults },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
      <div style={{
        background: "#1a1d2e",
        border: "1px solid #2a2f3e",
        borderRadius: 16,
        padding: 24,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Rally Length Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={rallyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3e" />
            <XAxis dataKey="rally_length" stroke="#6b7280" fontSize={12} label={{ value: "Rally Length", position: "bottom", fill: "#6b7280", fontSize: 12 }} />
            <YAxis stroke="#6b7280" fontSize={12} />
            <Tooltip
              contentStyle={{ background: "#1a1d2e", border: "1px solid #2a2f3e", borderRadius: 8, fontSize: 13 }}
            />
            <Bar dataKey="count" fill="#22d3ee" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{
        background: "#1a1d2e",
        border: "1px solid #2a2f3e",
        borderRadius: 16,
        padding: 24,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Shot Type Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={shotTypeData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={{ stroke: "#6b7280" }}
            >
              {shotTypeData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "#1a1d2e", border: "1px solid #2a2f3e", borderRadius: 8, fontSize: 13 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div style={{
        background: "#1a1d2e",
        border: "1px solid #2a2f3e",
        borderRadius: 16,
        padding: 24,
        gridColumn: "1 / -1",
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Point Outcomes Comparison</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={outcomeData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3e" />
            <XAxis type="number" stroke="#6b7280" fontSize={12} />
            <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} width={120} />
            <Tooltip
              contentStyle={{ background: "#1a1d2e", border: "1px solid #2a2f3e", borderRadius: 8, fontSize: 13 }}
            />
            <Legend />
            <Bar dataKey="p1" name={p1.name} fill="#4ade80" radius={[0, 4, 4, 0]} />
            <Bar dataKey="p2" name={p2.name} fill="#f472b6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
