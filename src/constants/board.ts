import type { PlayerColor } from '../types/game';

/** Total squares on the shared loop */
export const BOARD_SIZE = 52;

/** Squares in each color's home stretch (before center) */
export const HOME_STRETCH_SIZE = 6;

/** Pieces per player */
export const PIECES_PER_PLAYER = 4;

/** How many consecutive sixes forfeit a turn */
export const MAX_CONSECUTIVE_SIXES = 3;

// ── Board geometry ──
// The board is a 15×15 grid. We define coordinates for every square.

/** Per-color configuration */
export interface ColorConfig {
  /** Global index where pieces enter the board (on rolling a 6) */
  startPos: number;
  /** Last main-loop index before branching into home stretch */
  homeEntry: number;
  /** Grid coords [col, row] for 4 pieces sitting in the home base */
  homeBaseCoords: [number, number][];
  /** Grid coords [col, row] for the 6 home stretch squares */
  homeStretchCoords: [number, number][];
  /** CSS rotation (deg) for the player HUD facing that player */
  rotation: number;
}

/**
 * Color layout — standard Ludo board:
 *
 *   GREEN (top-left)  ←  YELLOW (top-right)
 *   RED   (bottom-left) → BLUE  (bottom-right)
 *
 * Pieces move clockwise. Each color starts 13 squares apart.
 */
export const COLOR_CONFIG: Record<PlayerColor, ColorConfig> = {
  red: {
    startPos: 0,
    homeEntry: 50,
    homeBaseCoords: [
      [2, 11], [3, 11], [2, 12], [3, 12],
    ],
    homeStretchCoords: [
      [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8],
    ],
    rotation: 0,
  },
  green: {
    startPos: 13,
    homeEntry: 11,
    homeBaseCoords: [
      [2, 2], [3, 2], [2, 3], [3, 3],
    ],
    homeStretchCoords: [
      [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7],
    ],
    rotation: 90,
  },
  yellow: {
    startPos: 26,
    homeEntry: 24,
    homeBaseCoords: [
      [11, 2], [12, 2], [11, 3], [12, 3],
    ],
    homeStretchCoords: [
      [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],
    ],
    rotation: 270,
  },
  blue: {
    startPos: 39,
    homeEntry: 37,
    homeBaseCoords: [
      [11, 11], [12, 11], [11, 12], [12, 12],
    ],
    homeStretchCoords: [
      [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],
    ],
    rotation: 180,
  },
};

/**
 * The 52 squares of the main loop as [col, row] grid coordinates.
 * Index 0 = red's start, proceeding clockwise.
 */
export const BOARD_PATH: [number, number][] = [
  // Bottom arm going up (red start area) — indices 0-4
  [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
  // Bottom-left to top-left corner — indices 5-8
  [5, 8], [4, 8], [3, 8], [2, 8],
  // Left edge going up — indices 9-12
  [1, 8], [0, 8], [0, 7], [0, 6],
  // Top arm going down (green start area) — indices 13-17
  [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
  // Top-left to top-right corner — indices 18-21
  [6, 5], [6, 4], [6, 3], [6, 2],
  // Top edge going right — indices 22-25
  [6, 1], [6, 0], [7, 0], [8, 0],
  // Right arm going down (yellow start area) — indices 26-30
  [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
  // Top-right to bottom-right corner — indices 31-34
  [9, 6], [10, 6], [11, 6], [12, 6],
  // Right edge going down — indices 35-38
  [13, 6], [14, 6], [14, 7], [14, 8],
  // Bottom arm going up (blue start area) — indices 39-43
  [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
  // Bottom-right to bottom-left corner — indices 44-47
  [8, 9], [8, 10], [8, 11], [8, 12],
  // Bottom edge going left — indices 48-51
  [8, 13], [8, 14], [7, 14], [6, 14],
];

/** Safe squares where pieces cannot be captured (star positions) */
export const SAFE_SQUARES: number[] = [0, 8, 13, 21, 26, 34, 39, 47];

/** Player seating positions for HUD placement */
export const SEATING_ORDER: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

/** Colors available for player selection */
export const AVAILABLE_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

// ── Duel mode constants ──

export const DUEL_BOARD_SIZE = 32;

/**
 * Duel board: symmetric rectangle using the standard Ludo cross columns.
 * Left path on col 6, right path on col 8, home stretches on col 7.
 * Top and bottom crosses are 3 wide (cols 6-8).
 * Red at bottom, Green at top.
 */
export const DUEL_COLOR_CONFIG: Record<'red' | 'green', ColorConfig> = {
  red: {
    startPos: 0,
    homeEntry: 30,    // index 30 = [7,14], adjacent to HS[0]=[7,13]
    homeBaseCoords: [
      [2, 11], [3, 11], [2, 12], [3, 12],
    ],
    homeStretchCoords: [
      [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8],
    ],
    rotation: 0,
  },
  green: {
    startPos: 16,
    homeEntry: 14,    // index 14 = [7,0], adjacent to HS[0]=[7,1]
    homeBaseCoords: [
      [11, 2], [12, 2], [11, 3], [12, 3],
    ],
    homeStretchCoords: [
      [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],
    ],
    rotation: 180,
  },
};

export const DUEL_BOARD_PATH: [number, number][] = [
  // Left column going up — indices 0-12
  [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
  [5, 8], [5, 7], [5, 6],              // middle 3 offset left
  [6, 5], [6, 4], [6, 3], [6, 2], [6, 1],
  // Top cross (3 wide) — indices 13-15
  [6, 0], [7, 0], [8, 0],
  // Right column going down — indices 16-28
  [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
  [9, 6], [9, 7], [9, 8],              // middle 3 offset right
  [8, 9], [8, 10], [8, 11], [8, 12], [8, 13],
  // Bottom cross (3 wide) — indices 29-31
  [8, 14], [7, 14], [6, 14],
];

export const DUEL_SAFE_SQUARES: number[] = [0, 8, 16, 24];

export const DUEL_AVAILABLE_COLORS: PlayerColor[] = ['red', 'green'];

// ── Board config resolver ──

import type { GameMode } from '../types/game';

export interface BoardConfig {
  boardSize: number;
  boardPath: [number, number][];
  colorConfig: Partial<Record<PlayerColor, ColorConfig>>;
  safeSquares: number[];
  availableColors: PlayerColor[];
  homeStretchSize: number;
}

export function getBoardConfig(mode: GameMode): BoardConfig {
  if (mode === 'duel') {
    return {
      boardSize: DUEL_BOARD_SIZE,
      boardPath: DUEL_BOARD_PATH,
      colorConfig: DUEL_COLOR_CONFIG,
      safeSquares: DUEL_SAFE_SQUARES,
      availableColors: DUEL_AVAILABLE_COLORS,
      homeStretchSize: HOME_STRETCH_SIZE,
    };
  }
  return {
    boardSize: BOARD_SIZE,
    boardPath: BOARD_PATH,
    colorConfig: COLOR_CONFIG,
    safeSquares: SAFE_SQUARES,
    availableColors: AVAILABLE_COLORS,
    homeStretchSize: HOME_STRETCH_SIZE,
  };
}
