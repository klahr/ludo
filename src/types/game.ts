// ── Core Game Types ──

// Shared types re-exported so existing imports keep working
import type { Language, ThemeName, GamePhase } from '@gr8rs/shared';
export type { Language, ThemeName, GamePhase } from '@gr8rs/shared';

export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';

export type AIDifficulty = 'expert' | 'average' | 'bad';

export type PieceStatus = 'home' | 'active' | 'finished';

export type GameMode = 'classic' | 'duel';

export interface Piece {
  id: string;                    // e.g. "red-0", "blue-3"
  color: PlayerColor;
  status: PieceStatus;
  position: number | null;       // Global board index (0-51), null when home/finished
  homeStretchPos: number | null; // 0-5 when in the color's home stretch
}

export interface Player {
  color: PlayerColor;
  name: string;
  pieces: Piece[];
  piecesPerPlayer: number;
  finishedCount: number;
  isAI: boolean;
  aiDifficulty: AIDifficulty | null;
  autoplay?: boolean;
}

export interface DiceState {
  value: number | null;    // 1-6, null before first throw
  isRolling: boolean;
  hasThrown: boolean;      // true after throw, false after move is made
}

export interface GameSettings {
  theme: ThemeName;
  language: Language;
  soundEnabled: boolean;
  animationsEnabled: boolean;
}

export interface CaptureEvent {
  attackerColor: PlayerColor;
  victimColor: PlayerColor;
  boardPosition: number; // where the capture happened
  timestamp: number;
}

export interface HighscoreEntry {
  playerName: string;
  playerColor: PlayerColor;
  moves: number;
  date: string; // ISO date
}

export type HighscoresByMode = Record<GameMode, HighscoreEntry[]>;

export interface GameState {
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: number;
  dice: DiceState;
  winner: PlayerColor | null;
  turnCount: number;
  consecutiveSixes: number; // 3 sixes in a row = lose turn
  gameMode: GameMode;
  settings: GameSettings;
  lastCapture: CaptureEvent | null;
  highscores: HighscoresByMode;
  lastSetup: LastSetup | null;
}

export interface LastSetup {
  gameMode: GameMode;
  piecesPerPlayer: number;
  quickStart: boolean;
  players: { color: PlayerColor; name: string; type: string }[];
}

export interface GameActions {
  startGame: (players: Pick<Player, 'color' | 'name' | 'isAI' | 'aiDifficulty'>[], piecesPerPlayer?: number, gameMode?: GameMode, quickStart?: boolean) => void;
  rollDice: () => void;
  movePiece: (pieceId: string) => void;
  skipTurn: () => void;
  nextTurn: () => void;
  resetGame: () => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
  cheatWin: (playerIndex: number) => void;
  saveSetup: (setup: LastSetup) => void;
  toggleAutoplay: (playerIndex: number) => void;
}
