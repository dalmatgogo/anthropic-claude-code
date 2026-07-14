import React, { useCallback, useEffect, useState } from "react";
import { getMatch, listMatches, startAnalysis, deleteMatch } from "./api/client";
import type { MatchListItem, MatchRecord } from "./types/match";
import UploadPanel from "./components/UploadPanel";
import MatchDashboard from "./components/MatchDashboard";

const styles = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #0f1118;
    color: #e1e4ea;
    min-height: 100vh;
  }
  .app-header {
    background: linear-gradient(135deg, #1a1d2e 0%, #0d1117 100%);
    border-bottom: 1px solid #2a2f3e;
    padding: 16px 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .app-title {
    font-size: 24px;
    font-weight: 700;
    background: linear-gradient(135deg, #4ade80, #22d3ee);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .app-subtitle {
    font-size: 13px;
    color: #6b7280;
    margin-top: 2px;
  }
  .nav-tabs {
    display: flex;
    gap: 4px;
  }
  .nav-tab {
    padding: 8px 20px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #9ca3af;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s;
  }
  .nav-tab:hover { background: #1f2333; color: #e1e4ea; }
  .nav-tab.active { background: #22d3ee20; color: #22d3ee; }
  .main-content { padding: 24px 32px; max-width: 1400px; margin: 0 auto; }
  .match-list { display: flex; flex-direction: column; gap: 12px; margin-top: 20px; }
  .match-card {
    background: #1a1d2e;
    border: 1px solid #2a2f3e;
    border-radius: 12px;
    padding: 20px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  .match-card:hover { border-color: #4ade80; transform: translateY(-1px); }
  .match-info h3 { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
  .match-meta { display: flex; gap: 16px; font-size: 13px; color: #6b7280; }
  .match-actions { display: flex; gap: 8px; align-items: center; }
  .status-badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .status-uploading { background: #3b82f620; color: #60a5fa; }
  .status-uploaded { background: #f59e0b20; color: #fbbf24; }
  .status-analyzing { background: #8b5cf620; color: #a78bfa; }
  .status-completed { background: #4ade8020; color: #4ade80; }
  .status-failed { background: #ef444420; color: #f87171; }
  .btn {
    padding: 8px 16px;
    border-radius: 8px;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-primary { background: #4ade80; color: #0f1118; }
  .btn-primary:hover { background: #22c55e; }
  .btn-danger { background: #ef444420; color: #f87171; border: 1px solid #ef444440; }
  .btn-danger:hover { background: #ef444440; }
  .btn-secondary { background: #2a2f3e; color: #e1e4ea; }
  .btn-secondary:hover { background: #3a3f4e; }
  .btn-analyze { background: #8b5cf6; color: white; }
  .btn-analyze:hover { background: #7c3aed; }
  .empty-state {
    text-align: center;
    padding: 80px 20px;
    color: #6b7280;
  }
  .empty-state h2 { font-size: 20px; margin-bottom: 8px; color: #9ca3af; }
  .back-btn {
    background: none;
    border: none;
    color: #22d3ee;
    cursor: pointer;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 16px;
  }
  .back-btn:hover { color: #67e8f9; }
  .loading-spinner {
    display: inline-block;
    width: 20px;
    height: 20px;
    border: 2px solid #2a2f3e;
    border-top-color: #4ade80;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

type View = "list" | "upload" | "dashboard";

export default function App() {
  const [view, setView] = useState<View>("list");
  const [matches, setMatches] = useState<MatchListItem[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<MatchRecord | null>(null);
  const [polling, setPolling] = useState<string | null>(null);

  const refreshList = useCallback(async () => {
    try {
      const list = await listMatches();
      setMatches(list);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  useEffect(() => {
    if (!polling) return;
    const interval = setInterval(async () => {
      try {
        const match = await getMatch(polling);
        if (match.status === "completed" || match.status === "failed") {
          setPolling(null);
          setSelectedMatch(match);
          setView("dashboard");
          refreshList();
        }
      } catch {
        setPolling(null);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [polling, refreshList]);

  const handleUploadComplete = async (matchId: string) => {
    await refreshList();
    try {
      await startAnalysis(matchId);
      setPolling(matchId);
    } catch {
      /* ignore */
    }
  };

  const handleViewMatch = async (matchId: string) => {
    const match = await getMatch(matchId);
    if (match.status === "completed" && match.analysis) {
      setSelectedMatch(match);
      setView("dashboard");
    } else if (match.status === "analyzing") {
      setPolling(matchId);
    } else if (match.status === "uploaded") {
      await startAnalysis(matchId);
      setPolling(matchId);
    }
  };

  const handleDelete = async (matchId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this match and its analysis?")) return;
    await deleteMatch(matchId);
    refreshList();
  };

  return (
    <>
      <style>{styles}</style>
      <header className="app-header">
        <div>
          <div className="app-title">Tennis Match Analyzer</div>
          <div className="app-subtitle">AI-Powered Match Analysis for Junior Development</div>
        </div>
        <nav className="nav-tabs">
          <button
            className={`nav-tab ${view === "list" ? "active" : ""}`}
            onClick={() => { setView("list"); setSelectedMatch(null); }}
          >
            Matches
          </button>
          <button
            className={`nav-tab ${view === "upload" ? "active" : ""}`}
            onClick={() => setView("upload")}
          >
            Upload
          </button>
        </nav>
      </header>

      <main className="main-content">
        {view === "upload" && (
          <UploadPanel
            onUploadComplete={handleUploadComplete}
            onCancel={() => setView("list")}
          />
        )}

        {view === "list" && (
          <>
            {polling && (
              <div style={{
                background: "#8b5cf620",
                border: "1px solid #8b5cf640",
                borderRadius: 12,
                padding: "16px 24px",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}>
                <div className="loading-spinner" />
                <span style={{ color: "#a78bfa", fontWeight: 500 }}>
                  Analyzing match... This may take a few minutes depending on video length.
                </span>
              </div>
            )}

            {matches.length === 0 ? (
              <div className="empty-state">
                <h2>No Matches Yet</h2>
                <p>Upload a tennis match video to get started with AI-powered analysis.</p>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: 20, padding: "12px 32px", fontSize: 15 }}
                  onClick={() => setView("upload")}
                >
                  Upload First Match
                </button>
              </div>
            ) : (
              <div className="match-list">
                {matches.map((m) => (
                  <div
                    key={m.match_id}
                    className="match-card"
                    onClick={() => handleViewMatch(m.match_id)}
                  >
                    <div className="match-info">
                      <h3>{m.player1_name} vs {m.player2_name}</h3>
                      <div className="match-meta">
                        <span>{m.filename}</span>
                        {m.tournament && <span>{m.tournament}</span>}
                        {m.match_date && <span>{m.match_date}</span>}
                        <span>{new Date(m.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="match-actions">
                      <span className={`status-badge status-${m.status}`}>{m.status}</span>
                      {m.status === "uploaded" && (
                        <button
                          className="btn btn-analyze"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewMatch(m.match_id);
                          }}
                        >
                          Analyze
                        </button>
                      )}
                      <button
                        className="btn btn-danger"
                        onClick={(e) => handleDelete(m.match_id, e)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {view === "dashboard" && selectedMatch?.analysis && (
          <>
            <button className="back-btn" onClick={() => { setView("list"); setSelectedMatch(null); }}>
              &larr; Back to Matches
            </button>
            <MatchDashboard match={selectedMatch} />
          </>
        )}
      </main>
    </>
  );
}
