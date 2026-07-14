import React from "react";
import type { MatchAnalysis } from "../types/match";
import MomentumChart from "./MomentumChart";

interface Props {
  analysis: MatchAnalysis;
}

function StatBar({ label, p1Val, p2Val, format = "number" }: {
  label: string;
  p1Val: number;
  p2Val: number;
  format?: "number" | "percent";
}) {
  const total = p1Val + p2Val || 1;
  const p1Pct = (p1Val / total) * 100;
  const p2Pct = (p2Val / total) * 100;

  const fmt = (v: number) =>
    format === "percent" ? `${v.toFixed(0)}%` : String(v);

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontWeight: 600, color: "#4ade80", fontSize: 15 }}>
          {format === "percent" ? fmt(p1Val) : fmt(p1Val)}
        </span>
        <span style={{ fontSize: 13, color: "#9ca3af" }}>{label}</span>
        <span style={{ fontWeight: 600, color: "#f472b6", fontSize: 15 }}>
          {format === "percent" ? fmt(p2Val) : fmt(p2Val)}
        </span>
      </div>
      <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", gap: 2 }}>
        <div style={{
          width: `${p1Pct}%`,
          background: "linear-gradient(90deg, #4ade80, #22c55e)",
          borderRadius: "4px 0 0 4px",
          transition: "width 0.5s",
        }} />
        <div style={{
          width: `${p2Pct}%`,
          background: "linear-gradient(90deg, #ec4899, #f472b6)",
          borderRadius: "0 4px 4px 0",
          transition: "width 0.5s",
        }} />
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div style={{
      background: "#1a1d2e",
      border: "1px solid #2a2f3e",
      borderRadius: 12,
      padding: "16px 20px",
    }}>
      <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

export default function StatsOverview({ analysis }: Props) {
  const { player1: p1, player2: p2 } = analysis;

  const p1ServePct = p1.first_serve_total > 0 ? (p1.first_serve_in / p1.first_serve_total) * 100 : 0;
  const p2ServePct = p2.first_serve_total > 0 ? (p2.first_serve_in / p2.first_serve_total) * 100 : 0;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        <StatCard label="Total Points" value={analysis.points.length} />
        <StatCard label="Sets" value={analysis.sets.length} />
        <StatCard
          label={`${p1.name} Win %`}
          value={`${p1.total_points_played > 0 ? ((p1.total_points_won / p1.total_points_played) * 100).toFixed(0) : 0}%`}
        />
        <StatCard
          label={`${p2.name} Win %`}
          value={`${p2.total_points_played > 0 ? ((p2.total_points_won / p2.total_points_played) * 100).toFixed(0) : 0}%`}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 20,
            fontSize: 14,
            fontWeight: 600,
          }}>
            <span style={{ color: "#4ade80" }}>{p1.name}</span>
            <span style={{ color: "#9ca3af" }}>Head to Head</span>
            <span style={{ color: "#f472b6" }}>{p2.name}</span>
          </div>

          <StatBar label="Points Won" p1Val={p1.total_points_won} p2Val={p2.total_points_won} />
          <StatBar label="Winners" p1Val={p1.winners} p2Val={p2.winners} />
          <StatBar label="Unforced Errors" p1Val={p1.unforced_errors} p2Val={p2.unforced_errors} />
          <StatBar label="Forced Errors" p1Val={p1.forced_errors} p2Val={p2.forced_errors} />
          <StatBar label="Aces" p1Val={p1.aces} p2Val={p2.aces} />
          <StatBar label="Double Faults" p1Val={p1.double_faults} p2Val={p2.double_faults} />
          <StatBar label="1st Serve %" p1Val={p1ServePct} p2Val={p2ServePct} format="percent" />
          <StatBar label="Net Points Won" p1Val={p1.net_points_won} p2Val={p2.net_points_won} />
          <StatBar label="FH Winners" p1Val={p1.forehand_winners} p2Val={p2.forehand_winners} />
          <StatBar label="BH Winners" p1Val={p1.backhand_winners} p2Val={p2.backhand_winners} />
        </div>

        <div style={{
          background: "#1a1d2e",
          border: "1px solid #2a2f3e",
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Rally Length Distribution</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#4ade80", marginBottom: 12 }}>{p1.name}</div>
              <RallyBox label="Short (0-4)" won={p1.points_won_0_4_shots} lost={p1.points_lost_0_4_shots} />
              <RallyBox label="Medium (5-8)" won={p1.points_won_5_8_shots} lost={p1.points_lost_5_8_shots} />
              <RallyBox label="Long (9+)" won={p1.points_won_9_plus_shots} lost={p1.points_lost_9_plus_shots} />
              <div style={{ marginTop: 12, fontSize: 13, color: "#6b7280" }}>
                Avg rally when winning: <strong style={{ color: "#e1e4ea" }}>{p1.avg_rally_length_won}</strong>
              </div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>
                Avg rally when losing: <strong style={{ color: "#e1e4ea" }}>{p1.avg_rally_length_lost}</strong>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#f472b6", marginBottom: 12 }}>{p2.name}</div>
              <RallyBox label="Short (0-4)" won={p2.points_won_0_4_shots} lost={p2.points_lost_0_4_shots} />
              <RallyBox label="Medium (5-8)" won={p2.points_won_5_8_shots} lost={p2.points_lost_5_8_shots} />
              <RallyBox label="Long (9+)" won={p2.points_won_9_plus_shots} lost={p2.points_lost_9_plus_shots} />
              <div style={{ marginTop: 12, fontSize: 13, color: "#6b7280" }}>
                Avg rally when winning: <strong style={{ color: "#e1e4ea" }}>{p2.avg_rally_length_won}</strong>
              </div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>
                Avg rally when losing: <strong style={{ color: "#e1e4ea" }}>{p2.avg_rally_length_lost}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MomentumChart analysis={analysis} />
    </div>
  );
}

function RallyBox({ label, won, lost }: { label: string; won: number; lost: number }) {
  const total = won + lost;
  const pct = total > 0 ? ((won / total) * 100).toFixed(0) : "0";
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
        <span style={{ color: "#9ca3af" }}>{label}</span>
        <span>
          <span style={{ color: "#4ade80" }}>{won}W</span>
          {" / "}
          <span style={{ color: "#f87171" }}>{lost}L</span>
          <span style={{ color: "#6b7280", marginLeft: 6 }}>({pct}%)</span>
        </span>
      </div>
    </div>
  );
}
