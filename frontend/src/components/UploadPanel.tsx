import React, { useCallback, useRef, useState } from "react";
import { uploadMatch } from "../api/client";

interface Props {
  onUploadComplete: (matchId: string) => void;
  onCancel: () => void;
}

export default function UploadPanel({ onUploadComplete, onCancel }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [player1, setPlayer1] = useState("");
  const [player2, setPlayer2] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [tournament, setTournament] = useState("");
  const [surface, setSurface] = useState("hard");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !player1 || !player2) return;

    setUploading(true);
    setError("");
    setProgress(10);

    try {
      const progressInterval = setInterval(() => {
        setProgress((p) => Math.min(p + 5, 90));
      }, 500);

      const result = await uploadMatch(file, player1, player2, matchDate, tournament, surface);

      clearInterval(progressInterval);
      setProgress(100);
      onUploadComplete(result.match_id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Upload Match Video</h2>

      <form onSubmit={handleSubmit}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? "#4ade80" : "#2a2f3e"}`,
            borderRadius: 16,
            padding: 48,
            textAlign: "center",
            cursor: "pointer",
            background: dragOver ? "#4ade8010" : "#1a1d2e",
            transition: "all 0.2s",
            marginBottom: 24,
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ display: "none" }}
          />
          {file ? (
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, color: "#4ade80" }}>
                {file.name}
              </div>
              <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
                {(file.size / (1024 * 1024)).toFixed(1)} MB
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 40, marginBottom: 8 }}>&#127934;</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>
                Drop match video here or click to browse
              </div>
              <div style={{ fontSize: 13, color: "#6b7280", marginTop: 8 }}>
                Supports MP4, AVI, MOV, MKV, WebM
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>Player 1 (Near Side) *</span>
            <input
              type="text"
              value={player1}
              onChange={(e) => setPlayer1(e.target.value)}
              placeholder="Your son's name"
              required
              style={inputStyle}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>Player 2 (Far Side) *</span>
            <input
              type="text"
              value={player2}
              onChange={(e) => setPlayer2(e.target.value)}
              placeholder="Opponent's name"
              required
              style={inputStyle}
            />
          </label>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>Match Date</span>
            <input
              type="date"
              value={matchDate}
              onChange={(e) => setMatchDate(e.target.value)}
              style={inputStyle}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>Tournament</span>
            <input
              type="text"
              value={tournament}
              onChange={(e) => setTournament(e.target.value)}
              placeholder="e.g. TE U12 Prague"
              style={inputStyle}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>Surface</span>
            <select value={surface} onChange={(e) => setSurface(e.target.value)} style={inputStyle}>
              <option value="hard">Hard</option>
              <option value="clay">Clay</option>
              <option value="grass">Grass</option>
              <option value="indoor">Indoor</option>
            </select>
          </label>
        </div>

        {error && (
          <div style={{
            background: "#ef444420",
            border: "1px solid #ef444440",
            borderRadius: 8,
            padding: "12px 16px",
            color: "#f87171",
            marginBottom: 16,
            fontSize: 14,
          }}>
            {error}
          </div>
        )}

        {uploading && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              background: "#2a2f3e",
              borderRadius: 8,
              height: 8,
              overflow: "hidden",
            }}>
              <div style={{
                background: "linear-gradient(90deg, #4ade80, #22d3ee)",
                height: "100%",
                width: `${progress}%`,
                transition: "width 0.3s",
                borderRadius: 8,
              }} />
            </div>
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 6, textAlign: "center" }}>
              {progress < 90 ? "Uploading..." : "Processing..."}
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!file || !player1 || !player2 || uploading}
            style={{
              padding: "10px 32px",
              fontSize: 15,
              opacity: (!file || !player1 || !player2 || uploading) ? 0.5 : 1,
            }}
          >
            {uploading ? "Uploading..." : "Upload & Analyze"}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  background: "#0f1118",
  border: "1px solid #2a2f3e",
  borderRadius: 8,
  padding: "10px 14px",
  color: "#e1e4ea",
  fontSize: 14,
  outline: "none",
};
