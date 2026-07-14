import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { MatchAnalysis } from "../types/match";

interface Props {
  analysis: MatchAnalysis;
}

export default function MomentumChart({ analysis }: Props) {
  const data = analysis.momentum_data.map((d) => ({
    ...d,
    positive: d.momentum > 0 ? d.momentum : 0,
    negative: d.momentum < 0 ? d.momentum : 0,
  }));

  if (data.length === 0) return null;

  return (
    <div style={{
      background: "#1a1d2e",
      border: "1px solid #2a2f3e",
      borderRadius: 16,
      padding: 24,
    }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Match Momentum</h3>
      <div style={{ display: "flex", gap: 16, marginBottom: 12, fontSize: 13 }}>
        <span style={{ color: "#4ade80" }}>{analysis.player1.name} leading &#9650;</span>
        <span style={{ color: "#f472b6" }}>{analysis.player2.name} leading &#9660;</span>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3e" />
          <XAxis dataKey="point_number" stroke="#6b7280" fontSize={12} />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip
            contentStyle={{
              background: "#1a1d2e",
              border: "1px solid #2a2f3e",
              borderRadius: 8,
              fontSize: 13,
            }}
            labelFormatter={(v) => `Point ${v}`}
            formatter={(value: number, name: string) => {
              if (name === "positive") return [value, analysis.player1.name + " lead"];
              if (name === "negative") return [Math.abs(value), analysis.player2.name + " lead"];
              return [value, name];
            }}
          />
          <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="3 3" />
          <Area
            type="monotone"
            dataKey="positive"
            stroke="#4ade80"
            fill="#4ade8030"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="negative"
            stroke="#f472b6"
            fill="#f472b630"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
