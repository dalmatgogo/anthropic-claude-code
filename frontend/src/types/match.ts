export interface CourtPosition {
  x: number;
  y: number;
}

export interface Shot {
  timestamp: number;
  player: string;
  shot_type: string;
  outcome: string;
  placement?: string;
  position?: CourtPosition;
  speed_estimate?: string;
  spin?: string;
  depth?: string;
}

export interface Point {
  point_id: string;
  point_number: number;
  game_score: string;
  set_score: string;
  server: string;
  winner: string;
  how_won: string;
  rally_length: number;
  shots: Shot[];
  timestamp_start?: number;
  timestamp_end?: number;
  is_break_point: boolean;
  is_set_point: boolean;
  is_match_point: boolean;
}

export interface PlayerStats {
  name: string;
  total_points_won: number;
  total_points_played: number;
  winners: number;
  unforced_errors: number;
  forced_errors: number;
  aces: number;
  double_faults: number;
  first_serve_in: number;
  first_serve_total: number;
  first_serve_won: number;
  second_serve_won: number;
  break_points_converted: number;
  break_points_faced: number;
  net_points_won: number;
  net_approaches: number;
  forehand_winners: number;
  backhand_winners: number;
  avg_rally_length_won: number;
  avg_rally_length_lost: number;
  points_won_0_4_shots: number;
  points_won_5_8_shots: number;
  points_won_9_plus_shots: number;
  points_lost_0_4_shots: number;
  points_lost_5_8_shots: number;
  points_lost_9_plus_shots: number;
}

export interface SetScore {
  player1_games: number;
  player2_games: number;
  tiebreak?: string;
}

export interface StrategyInsight {
  category: string;
  title: string;
  description: string;
  confidence: number;
  supporting_data?: Record<string, unknown>;
}

export interface ShotPlacementData {
  zone: string;
  count: number;
  winners: number;
  errors: number;
}

export interface MomentumPoint {
  point_number: number;
  p1_cumulative: number;
  p2_cumulative: number;
  momentum: number;
  game_score: string;
  set_score: string;
}

export interface MatchAnalysis {
  match_id: string;
  player1: PlayerStats;
  player2: PlayerStats;
  sets: SetScore[];
  points: Point[];
  strategies: StrategyInsight[];
  shot_placements: Record<string, ShotPlacementData[]>;
  momentum_data: MomentumPoint[];
  analyzed_at: string;
}

export interface MatchRecord {
  match_id: string;
  filename: string;
  oracle_object_name?: string;
  status: "uploading" | "uploaded" | "analyzing" | "completed" | "failed";
  player1_name: string;
  player2_name: string;
  match_date?: string;
  tournament?: string;
  surface?: string;
  analysis?: MatchAnalysis;
  created_at: string;
  error_message?: string;
}

export interface MatchListItem {
  match_id: string;
  filename: string;
  player1_name: string;
  player2_name: string;
  status: string;
  match_date?: string;
  tournament?: string;
  created_at: string;
}
