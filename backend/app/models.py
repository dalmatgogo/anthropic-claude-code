from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class MatchStatus(str, Enum):
    UPLOADING = "uploading"
    UPLOADED = "uploaded"
    ANALYZING = "analyzing"
    COMPLETED = "completed"
    FAILED = "failed"


class ShotType(str, Enum):
    FOREHAND = "forehand"
    BACKHAND = "backhand"
    SERVE = "serve"
    RETURN = "return"
    VOLLEY = "volley"
    OVERHEAD = "overhead"
    DROP_SHOT = "drop_shot"
    LOB = "lob"
    SLICE = "slice"


class ShotOutcome(str, Enum):
    WINNER = "winner"
    FORCED_ERROR = "forced_error"
    UNFORCED_ERROR = "unforced_error"
    IN_PLAY = "in_play"
    ACE = "ace"
    DOUBLE_FAULT = "double_fault"
    NET = "net"
    OUT = "out"


class CourtZone(str, Enum):
    DEUCE_WIDE = "deuce_wide"
    DEUCE_MIDDLE = "deuce_middle"
    AD_MIDDLE = "ad_middle"
    AD_WIDE = "ad_wide"
    SHORT_DEUCE = "short_deuce"
    SHORT_AD = "short_ad"
    NET_DEUCE = "net_deuce"
    NET_AD = "net_ad"
    DEEP_DEUCE = "deep_deuce"
    DEEP_AD = "deep_ad"
    DEEP_CENTER = "deep_center"


class CourtPosition(BaseModel):
    x: float = Field(ge=0, le=1, description="Normalized x position on court (0=left, 1=right)")
    y: float = Field(ge=0, le=1, description="Normalized y position on court (0=baseline, 1=net)")


class Shot(BaseModel):
    timestamp: float
    player: str
    shot_type: ShotType
    outcome: ShotOutcome
    placement: Optional[CourtZone] = None
    position: Optional[CourtPosition] = None
    speed_estimate: Optional[str] = None
    spin: Optional[str] = None
    depth: Optional[str] = None


class Point(BaseModel):
    point_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    point_number: int
    game_score: str
    set_score: str
    server: str
    winner: str
    how_won: ShotOutcome
    rally_length: int
    shots: list[Shot] = []
    timestamp_start: Optional[float] = None
    timestamp_end: Optional[float] = None
    is_break_point: bool = False
    is_set_point: bool = False
    is_match_point: bool = False


class PlayerStats(BaseModel):
    name: str
    total_points_won: int = 0
    total_points_played: int = 0
    winners: int = 0
    unforced_errors: int = 0
    forced_errors: int = 0
    aces: int = 0
    double_faults: int = 0
    first_serve_in: int = 0
    first_serve_total: int = 0
    first_serve_won: int = 0
    second_serve_won: int = 0
    break_points_converted: int = 0
    break_points_faced: int = 0
    net_points_won: int = 0
    net_approaches: int = 0
    forehand_winners: int = 0
    backhand_winners: int = 0
    avg_rally_length_won: float = 0.0
    avg_rally_length_lost: float = 0.0
    points_won_0_4_shots: int = 0
    points_won_5_8_shots: int = 0
    points_won_9_plus_shots: int = 0
    points_lost_0_4_shots: int = 0
    points_lost_5_8_shots: int = 0
    points_lost_9_plus_shots: int = 0


class SetScore(BaseModel):
    player1_games: int
    player2_games: int
    tiebreak: Optional[str] = None


class StrategyInsight(BaseModel):
    category: str
    title: str
    description: str
    confidence: float = Field(ge=0, le=1)
    supporting_data: Optional[dict] = None


class ShotPlacementData(BaseModel):
    zone: CourtZone
    count: int
    winners: int
    errors: int


class MatchAnalysis(BaseModel):
    match_id: str
    player1: PlayerStats
    player2: PlayerStats
    sets: list[SetScore] = []
    points: list[Point] = []
    strategies: list[StrategyInsight] = []
    shot_placements: dict[str, list[ShotPlacementData]] = {}
    momentum_data: list[dict] = []
    analyzed_at: datetime = Field(default_factory=datetime.utcnow)


class MatchRecord(BaseModel):
    match_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    oracle_object_name: Optional[str] = None
    status: MatchStatus = MatchStatus.UPLOADING
    player1_name: str = "Player 1"
    player2_name: str = "Player 2"
    match_date: Optional[str] = None
    tournament: Optional[str] = None
    surface: Optional[str] = None
    analysis: Optional[MatchAnalysis] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    error_message: Optional[str] = None
