import logging
from collections import defaultdict

from .models import (
    CourtZone,
    MatchAnalysis,
    PlayerStats,
    Point,
    SetScore,
    ShotOutcome,
    ShotPlacementData,
    ShotType,
)

logger = logging.getLogger(__name__)


class MatchAnalyzer:
    def compute_stats(self, points: list[Point], player1_name: str, player2_name: str) -> MatchAnalysis:
        p1 = PlayerStats(name=player1_name)
        p2 = PlayerStats(name=player2_name)

        for point in points:
            self._process_point(point, p1, p2)

        p1.avg_rally_length_won = self._avg_rally(points, player1_name, won=True)
        p1.avg_rally_length_lost = self._avg_rally(points, player1_name, won=False)
        p2.avg_rally_length_won = self._avg_rally(points, player2_name, won=True)
        p2.avg_rally_length_lost = self._avg_rally(points, player2_name, won=False)

        shot_placements = self._compute_placements(points, player1_name, player2_name)
        momentum = self._compute_momentum(points, player1_name, player2_name)
        sets = self._extract_sets(points)

        return MatchAnalysis(
            match_id="",
            player1=p1,
            player2=p2,
            sets=sets,
            points=points,
            shot_placements=shot_placements,
            momentum_data=momentum,
        )

    def _process_point(self, point: Point, p1: PlayerStats, p2: PlayerStats):
        is_p1_winner = point.winner == p1.name
        winner_stats = p1 if is_p1_winner else p2
        loser_stats = p2 if is_p1_winner else p1

        p1.total_points_played += 1
        p2.total_points_played += 1
        winner_stats.total_points_won += 1

        if point.how_won == ShotOutcome.WINNER:
            winner_stats.winners += 1
        elif point.how_won == ShotOutcome.ACE:
            winner_stats.aces += 1
            winner_stats.winners += 1
        elif point.how_won == ShotOutcome.UNFORCED_ERROR:
            loser_stats.unforced_errors += 1
        elif point.how_won == ShotOutcome.FORCED_ERROR:
            loser_stats.forced_errors += 1
        elif point.how_won == ShotOutcome.DOUBLE_FAULT:
            loser_stats.double_faults += 1

        if point.is_break_point and is_p1_winner and point.server != p1.name:
            p1.break_points_converted += 1
        if point.is_break_point and not is_p1_winner and point.server != p2.name:
            p2.break_points_converted += 1
        if point.is_break_point and point.server == p1.name:
            p1.break_points_faced += 1
        if point.is_break_point and point.server == p2.name:
            p2.break_points_faced += 1

        for shot in point.shots:
            stats = p1 if shot.player == p1.name else p2
            if shot.shot_type == ShotType.SERVE:
                stats.first_serve_total += 1
                if shot.outcome != ShotOutcome.NET and shot.outcome != ShotOutcome.OUT:
                    stats.first_serve_in += 1
            if shot.shot_type == ShotType.VOLLEY or (
                shot.position and shot.position.y > 0.7
            ):
                stats.net_approaches += 1
                if point.winner == shot.player:
                    stats.net_points_won += 1

            if shot.outcome == ShotOutcome.WINNER:
                if shot.shot_type == ShotType.FOREHAND:
                    stats.forehand_winners += 1
                elif shot.shot_type == ShotType.BACKHAND:
                    stats.backhand_winners += 1

        rally = point.rally_length
        if rally <= 4:
            winner_stats.points_won_0_4_shots += 1
            loser_stats.points_lost_0_4_shots += 1
        elif rally <= 8:
            winner_stats.points_won_5_8_shots += 1
            loser_stats.points_lost_5_8_shots += 1
        else:
            winner_stats.points_won_9_plus_shots += 1
            loser_stats.points_lost_9_plus_shots += 1

    def _avg_rally(self, points: list[Point], player: str, won: bool) -> float:
        relevant = [
            p.rally_length
            for p in points
            if (p.winner == player) == won
        ]
        return round(sum(relevant) / len(relevant), 1) if relevant else 0.0

    def _compute_placements(
        self, points: list[Point], p1_name: str, p2_name: str
    ) -> dict[str, list[ShotPlacementData]]:
        placements: dict[str, dict[CourtZone, dict]] = {
            p1_name: defaultdict(lambda: {"count": 0, "winners": 0, "errors": 0}),
            p2_name: defaultdict(lambda: {"count": 0, "winners": 0, "errors": 0}),
        }

        for point in points:
            for shot in point.shots:
                if shot.placement and shot.player in placements:
                    zone_data = placements[shot.player][shot.placement]
                    zone_data["count"] += 1
                    if shot.outcome == ShotOutcome.WINNER:
                        zone_data["winners"] += 1
                    elif shot.outcome in (
                        ShotOutcome.UNFORCED_ERROR,
                        ShotOutcome.NET,
                        ShotOutcome.OUT,
                    ):
                        zone_data["errors"] += 1

        result = {}
        for player, zones in placements.items():
            result[player] = [
                ShotPlacementData(
                    zone=zone,
                    count=data["count"],
                    winners=data["winners"],
                    errors=data["errors"],
                )
                for zone, data in zones.items()
            ]

        return result

    def _compute_momentum(
        self, points: list[Point], p1_name: str, p2_name: str
    ) -> list[dict]:
        momentum = []
        p1_running = 0
        p2_running = 0

        for i, point in enumerate(points):
            if point.winner == p1_name:
                p1_running += 1
            else:
                p2_running += 1

            momentum.append(
                {
                    "point_number": i + 1,
                    "p1_cumulative": p1_running,
                    "p2_cumulative": p2_running,
                    "momentum": p1_running - p2_running,
                    "game_score": point.game_score,
                    "set_score": point.set_score,
                }
            )

        return momentum

    def _extract_sets(self, points: list[Point]) -> list[SetScore]:
        sets = []
        seen_scores = set()

        for point in points:
            if point.set_score and point.set_score not in seen_scores:
                parts = point.set_score.split("-")
                if len(parts) == 2:
                    try:
                        p1g = int(parts[0].strip())
                        p2g = int(parts[1].strip())
                        if p1g >= 6 or p2g >= 6:
                            sets.append(SetScore(player1_games=p1g, player2_games=p2g))
                            seen_scores.add(point.set_score)
                    except ValueError:
                        pass

        return sets


match_analyzer = MatchAnalyzer()
