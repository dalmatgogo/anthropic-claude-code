# Tennis Match Analyzer

AI-powered tennis match analysis tool designed for junior player development (U12 Tennis Europe level).

Upload match videos to Oracle Cloud Object Storage, then get comprehensive analysis including shot patterns, point construction, serve analysis, strategy insights, and developmental recommendations.

## Architecture

```
frontend/          React + TypeScript (Vite)
  src/
    components/    Dashboard, charts, court heatmap, point timeline
    api/           API client
    types/         TypeScript type definitions

backend/           Python (FastAPI)
  app/
    main.py        API endpoints
    oracle_storage.py   Oracle Cloud Object Storage integration
    video_processor.py  Frame extraction with OpenCV
    ai_analyzer.py      Claude Vision API for shot/point detection
    match_analyzer.py   Stats computation engine
    models.py           Data models
```

## Features

- **Video Upload** — Upload match videos (MP4, AVI, MOV, MKV, WebM) with automatic Oracle Cloud backup
- **AI Frame Analysis** — Claude Vision extracts shots, placements, and outcomes from video frames
- **Shot Placement Heatmap** — Interactive court visualization showing where shots land
- **Rally Analysis** — Rally length distribution, shot type breakdown, outcome comparison
- **Serve Analysis** — 1st serve %, service hold rate, serve placement, serve+1 patterns
- **Momentum Chart** — Point-by-point momentum tracking across the match
- **Strategy Insights** — AI-generated tactical analysis with developmental recommendations
- **Point-by-Point Timeline** — Expandable view of every point with shot-level detail

## Setup

### Prerequisites

- Python 3.11+
- Node.js 20+
- Oracle Cloud account with Object Storage bucket
- Anthropic API key

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your Oracle Cloud and Anthropic API credentials
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Docker

```bash
cp backend/.env.example backend/.env
# Edit backend/.env
docker compose up
```

The frontend runs at `http://localhost:5173` and proxies API calls to the backend at `http://localhost:8000`.

## Oracle Cloud Setup

1. Create an Object Storage bucket named `tennis-matches`
2. Set up OCI CLI config at `~/.oci/config`
3. Update `.env` with your namespace and bucket name

## How It Works

1. **Upload** — Video is saved locally and uploaded to Oracle Cloud Object Storage
2. **Frame Extraction** — OpenCV extracts key frames using motion detection (focuses on action moments)
3. **AI Analysis** — Frames are sent in batches to Claude Vision, which identifies points, shots, placements, and outcomes
4. **Stats Computation** — Raw point data is processed into player statistics, rally distributions, and placement maps
5. **Strategy Generation** — A second AI pass generates tactical insights and developmental recommendations tailored to U12 level
