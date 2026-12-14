export type GameStatus = "ready" | "riding" | "paused" | "crashed" | "finished";

export interface GameSnapshot {
  distance: number;
  speed: number;
  score: number;
  collectibles: number;
  status: GameStatus;
  airtime: number;
}

export interface GameInput {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  jump: boolean;
}
