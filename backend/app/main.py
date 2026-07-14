import asyncio
import logging
import os
import uuid

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .ai_analyzer import ai_analyzer
from .config import settings
from .match_analyzer import match_analyzer
from .models import MatchAnalysis, MatchRecord, MatchStatus
from .oracle_storage import oracle_storage
from .video_processor import video_processor

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Tennis Match Analyzer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

matches: dict[str, MatchRecord] = {}


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/matches/upload")
async def upload_match(
    file: UploadFile = File(...),
    player1_name: str = Form("Player 1"),
    player2_name: str = Form("Player 2"),
    match_date: str = Form(None),
    tournament: str = Form(None),
    surface: str = Form(None),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    allowed_extensions = {".mp4", ".avi", ".mov", ".mkv", ".webm"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format. Allowed: {', '.join(allowed_extensions)}",
        )

    match_id = str(uuid.uuid4())
    safe_filename = f"{match_id}{ext}"
    local_path = os.path.join(settings.upload_dir, safe_filename)

    record = MatchRecord(
        match_id=match_id,
        filename=file.filename,
        player1_name=player1_name,
        player2_name=player2_name,
        match_date=match_date,
        tournament=tournament,
        surface=surface,
    )
    matches[match_id] = record

    try:
        with open(local_path, "wb") as f:
            while chunk := await file.read(1024 * 1024):
                f.write(chunk)

        record.status = MatchStatus.UPLOADED
        logger.info("Saved video locally: %s", local_path)

        try:
            object_name = f"matches/{safe_filename}"
            oracle_storage.upload_file(local_path, object_name)
            record.oracle_object_name = object_name
            logger.info("Uploaded to Oracle: %s", object_name)
        except Exception as e:
            logger.warning("Oracle upload failed (continuing with local): %s", e)

    except Exception as e:
        record.status = MatchStatus.FAILED
        record.error_message = str(e)
        raise HTTPException(status_code=500, detail=f"Upload failed: {e}")

    return {
        "match_id": match_id,
        "status": record.status,
        "message": "Upload complete. Call /api/matches/{match_id}/analyze to start analysis.",
    }


@app.post("/api/matches/{match_id}/analyze")
async def analyze_match(match_id: str):
    record = matches.get(match_id)
    if not record:
        raise HTTPException(status_code=404, detail="Match not found")

    if record.status == MatchStatus.ANALYZING:
        return {"match_id": match_id, "status": "analyzing", "message": "Analysis in progress"}

    if record.analysis:
        return {"match_id": match_id, "status": "completed", "message": "Already analyzed"}

    record.status = MatchStatus.ANALYZING

    asyncio.create_task(_run_analysis(record))

    return {
        "match_id": match_id,
        "status": "analyzing",
        "message": "Analysis started. Poll /api/matches/{match_id} for status.",
    }


async def _run_analysis(record: MatchRecord):
    try:
        ext = os.path.splitext(record.filename)[1].lower()
        local_path = os.path.join(settings.upload_dir, f"{record.match_id}{ext}")

        if not os.path.exists(local_path):
            record.status = MatchStatus.FAILED
            record.error_message = "Video file not found"
            return

        logger.info("Starting analysis for match %s", record.match_id)

        video_info = await asyncio.to_thread(video_processor.get_video_info, local_path)
        logger.info("Video info: %s", video_info)

        frames = await asyncio.to_thread(video_processor.extract_key_frames, local_path)
        logger.info("Extracted %d key frames", len(frames))

        points = await asyncio.to_thread(
            ai_analyzer.analyze_frames,
            frames,
            record.player1_name,
            record.player2_name,
        )
        logger.info("AI detected %d points", len(points))

        analysis = match_analyzer.compute_stats(
            points, record.player1_name, record.player2_name
        )
        analysis.match_id = record.match_id

        strategies = await asyncio.to_thread(
            ai_analyzer.generate_strategy_insights, analysis
        )
        analysis.strategies = strategies

        record.analysis = analysis
        record.status = MatchStatus.COMPLETED
        logger.info("Analysis complete for match %s", record.match_id)

    except Exception as e:
        logger.error("Analysis failed for %s: %s", record.match_id, e, exc_info=True)
        record.status = MatchStatus.FAILED
        record.error_message = str(e)


@app.get("/api/matches/{match_id}")
def get_match(match_id: str):
    record = matches.get(match_id)
    if not record:
        raise HTTPException(status_code=404, detail="Match not found")
    return record.model_dump(mode="json")


@app.get("/api/matches")
def list_matches():
    return [
        {
            "match_id": r.match_id,
            "filename": r.filename,
            "player1_name": r.player1_name,
            "player2_name": r.player2_name,
            "status": r.status,
            "match_date": r.match_date,
            "tournament": r.tournament,
            "created_at": r.created_at.isoformat(),
        }
        for r in sorted(matches.values(), key=lambda r: r.created_at, reverse=True)
    ]


@app.delete("/api/matches/{match_id}")
def delete_match(match_id: str):
    record = matches.pop(match_id, None)
    if not record:
        raise HTTPException(status_code=404, detail="Match not found")

    ext = os.path.splitext(record.filename)[1].lower()
    local_path = os.path.join(settings.upload_dir, f"{match_id}{ext}")
    if os.path.exists(local_path):
        os.remove(local_path)

    if record.oracle_object_name:
        try:
            oracle_storage.delete_object(record.oracle_object_name)
        except Exception as e:
            logger.warning("Failed to delete from Oracle: %s", e)

    return {"message": "Match deleted"}
