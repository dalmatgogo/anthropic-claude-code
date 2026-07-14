import json
import logging
from typing import Optional

import anthropic

from .config import settings
from .models import (
    CourtZone,
    MatchAnalysis,
    PlayerStats,
    Point,
    SetScore,
    Shot,
    ShotOutcome,
    ShotType,
    StrategyInsight,
    ShotPlacementData,
)

logger = logging.getLogger(__name__)

FRAME_ANALYSIS_PROMPT = """You are an expert tennis analyst reviewing video frames from a tennis match.
The players are junior U12 Tennis Europe level.

Analyze this batch of consecutive frames and identify:

1. **Points being played**: Identify distinct points with their start/end timestamps
2. **Shots**: For each shot, identify:
   - Shot type (forehand, backhand, serve, return, volley, overhead, drop_shot, lob, slice)
   - Outcome (winner, forced_error, unforced_error, in_play, ace, double_fault, net, out)
   - Court placement zone (deuce_wide, deuce_middle, ad_middle, ad_wide, short_deuce, short_ad, net_deuce, net_ad, deep_deuce, deep_ad, deep_center)
   - Player position on court (normalized 0-1, x=left-right, y=baseline-net)
   - Estimated speed (slow/medium/fast)
   - Spin type if visible (flat, topspin, slice, kick)
   - Depth (short, medium, deep)
3. **Player identification**: Which player is hitting (player1=near side, player2=far side)
4. **Score tracking**: Track the game/set score if visible on scoreboard

Return your analysis as a JSON object with this structure:
{
    "points": [
        {
            "point_number": 1,
            "timestamp_start": 0.0,
            "timestamp_end": 5.0,
            "server": "player1",
            "winner": "player1",
            "how_won": "winner",
            "rally_length": 4,
            "game_score": "0-0",
            "set_score": "0-0",
            "shots": [
                {
                    "timestamp": 0.5,
                    "player": "player1",
                    "shot_type": "serve",
                    "outcome": "in_play",
                    "placement": "deuce_wide",
                    "position": {"x": 0.5, "y": 0.0},
                    "speed_estimate": "fast",
                    "spin": "flat",
                    "depth": "deep"
                }
            ]
        }
    ],
    "observations": "Brief tactical observations about the play style"
}

Be thorough but realistic - only report what you can reasonably determine from the frames.
If you cannot determine something, omit that field rather than guessing."""

STRATEGY_ANALYSIS_PROMPT = """You are an expert tennis coach analyzing match data for a U12 Tennis Europe junior player.
Focus on actionable developmental insights.

Given the following match data, provide strategic insights:

{match_data}

Analyze and return JSON with these strategy categories:
{{
    "strategies": [
        {{
            "category": "serve_patterns|return_tactics|baseline_play|net_game|mental_game|point_construction|movement|shot_selection",
            "title": "Short descriptive title",
            "description": "Detailed actionable insight for a U12 player's development. Be specific about what to practice.",
            "confidence": 0.0-1.0,
            "supporting_data": {{"key": "value"}}
        }}
    ],
    "development_priorities": [
        "Top 3-5 areas to focus on in training, ranked by importance"
    ],
    "strengths": [
        "What the player does well"
    ],
    "areas_to_improve": [
        "Specific areas where the player can improve"
    ]
}}

Consider U12 development principles:
- Technical foundations over winning tactics
- Building variety in shot selection
- Point construction awareness
- Movement and court coverage
- First serve percentage importance
- Reducing unforced errors
- Developing a second serve
- Net approach confidence"""


class AIAnalyzer:
    def __init__(self):
        self._client: anthropic.Anthropic | None = None

    def _get_client(self) -> anthropic.Anthropic:
        if self._client is None:
            self._client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
        return self._client

    def analyze_frames(
        self,
        frames: list[dict],
        player1_name: str,
        player2_name: str,
        batch_size: int = 20,
    ) -> list[Point]:
        all_points: list[Point] = []
        point_counter = 0

        for i in range(0, len(frames), batch_size):
            batch = frames[i : i + batch_size]
            logger.info(
                "Analyzing frame batch %d-%d of %d",
                i,
                min(i + batch_size, len(frames)),
                len(frames),
            )

            batch_points = self._analyze_frame_batch(
                batch, player1_name, player2_name, point_counter
            )
            point_counter += len(batch_points)
            all_points.extend(batch_points)

        return all_points

    def _analyze_frame_batch(
        self,
        frames: list[dict],
        player1_name: str,
        player2_name: str,
        point_offset: int,
    ) -> list[Point]:
        client = self._get_client()

        content = []
        content.append(
            {
                "type": "text",
                "text": f"Analyze these {len(frames)} consecutive tennis match frames. "
                f"Player 1 (near side) is {player1_name}. "
                f"Player 2 (far side) is {player2_name}. "
                f"Frame timestamps are provided. Points should be numbered starting from {point_offset + 1}.",
            }
        )

        for frame in frames:
            content.append(
                {
                    "type": "text",
                    "text": f"[Frame at {frame['timestamp']:.1f}s]",
                }
            )
            content.append(
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": "image/jpeg",
                        "data": frame["base64"],
                    },
                }
            )

        response = client.messages.create(
            model="claude-sonnet-5",
            max_tokens=8192,
            system=FRAME_ANALYSIS_PROMPT,
            messages=[{"role": "user", "content": content}],
        )

        return self._parse_frame_response(response.content[0].text, player1_name, player2_name)

    def _parse_frame_response(
        self, response_text: str, player1_name: str, player2_name: str
    ) -> list[Point]:
        try:
            json_start = response_text.find("{")
            json_end = response_text.rfind("}") + 1
            if json_start == -1:
                logger.warning("No JSON found in AI response")
                return []

            data = json.loads(response_text[json_start:json_end])
        except json.JSONDecodeError as e:
            logger.error("Failed to parse AI response: %s", e)
            return []

        points = []
        for p in data.get("points", []):
            shots = []
            for s in p.get("shots", []):
                player = player1_name if s.get("player") == "player1" else player2_name
                try:
                    shot = Shot(
                        timestamp=s.get("timestamp", 0),
                        player=player,
                        shot_type=ShotType(s.get("shot_type", "forehand")),
                        outcome=ShotOutcome(s.get("outcome", "in_play")),
                        placement=CourtZone(s["placement"]) if s.get("placement") else None,
                        speed_estimate=s.get("speed_estimate"),
                        spin=s.get("spin"),
                        depth=s.get("depth"),
                    )
                    if s.get("position"):
                        from .models import CourtPosition
                        shot.position = CourtPosition(
                            x=s["position"].get("x", 0.5),
                            y=s["position"].get("y", 0.5),
                        )
                    shots.append(shot)
                except (ValueError, KeyError) as e:
                    logger.warning("Skipping invalid shot: %s", e)

            winner = player1_name if p.get("winner") == "player1" else player2_name
            server = player1_name if p.get("server") == "player1" else player2_name

            try:
                point = Point(
                    point_number=p.get("point_number", 0),
                    game_score=p.get("game_score", ""),
                    set_score=p.get("set_score", ""),
                    server=server,
                    winner=winner,
                    how_won=ShotOutcome(p.get("how_won", "in_play")),
                    rally_length=p.get("rally_length", len(shots)),
                    shots=shots,
                    timestamp_start=p.get("timestamp_start"),
                    timestamp_end=p.get("timestamp_end"),
                )
                points.append(point)
            except (ValueError, KeyError) as e:
                logger.warning("Skipping invalid point: %s", e)

        return points

    def generate_strategy_insights(
        self, analysis: MatchAnalysis
    ) -> list[StrategyInsight]:
        client = self._get_client()

        match_summary = {
            "player1": analysis.player1.model_dump(),
            "player2": analysis.player2.model_dump(),
            "sets": [s.model_dump() for s in analysis.sets],
            "total_points": len(analysis.points),
            "shot_placements": {
                k: [sp.model_dump() for sp in v]
                for k, v in analysis.shot_placements.items()
            },
        }

        prompt = STRATEGY_ANALYSIS_PROMPT.format(
            match_data=json.dumps(match_summary, indent=2, default=str)
        )

        response = client.messages.create(
            model="claude-sonnet-5",
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )

        return self._parse_strategy_response(response.content[0].text)

    def _parse_strategy_response(self, response_text: str) -> list[StrategyInsight]:
        try:
            json_start = response_text.find("{")
            json_end = response_text.rfind("}") + 1
            data = json.loads(response_text[json_start:json_end])
        except (json.JSONDecodeError, ValueError):
            logger.error("Failed to parse strategy response")
            return []

        insights = []
        for s in data.get("strategies", []):
            insights.append(
                StrategyInsight(
                    category=s.get("category", "general"),
                    title=s.get("title", ""),
                    description=s.get("description", ""),
                    confidence=s.get("confidence", 0.5),
                    supporting_data=s.get("supporting_data"),
                )
            )

        for priority in data.get("development_priorities", []):
            insights.append(
                StrategyInsight(
                    category="development_priority",
                    title="Training Priority",
                    description=priority,
                    confidence=0.8,
                )
            )

        for strength in data.get("strengths", []):
            insights.append(
                StrategyInsight(
                    category="strength",
                    title="Strength",
                    description=strength,
                    confidence=0.7,
                )
            )

        for area in data.get("areas_to_improve", []):
            insights.append(
                StrategyInsight(
                    category="improvement",
                    title="Area to Improve",
                    description=area,
                    confidence=0.7,
                )
            )

        return insights


ai_analyzer = AIAnalyzer()
