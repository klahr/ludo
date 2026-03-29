import type { Player, Piece, PieceStatus } from '../types/game';
import {
  BOARD_SIZE,
  HOME_STRETCH_SIZE,
  COLOR_CONFIG,
  SAFE_SQUARES,
} from '../constants/board';

export interface LegalMove {
  pieceId: string;
  newStatus: PieceStatus;
  newPosition: number | null;
  newHomeStretchPos: number | null;
  capturesPieceId: string | null;
}

/**
 * Calculate the distance a piece has traveled from its start position.
 * Used to determine when a piece should enter the home stretch.
 */
function distanceFromStart(position: number, startPos: number): number {
  return (position - startPos + BOARD_SIZE) % BOARD_SIZE;
}

/**
 * Compute all legal moves for the current player given a dice roll.
 */
export function getLegalMoves(
  player: Player,
  diceValue: number,
  allPlayers: Player[],
): LegalMove[] {
  const moves: LegalMove[] = [];
  const config = COLOR_CONFIG[player.color];

  for (const piece of player.pieces) {
    const move = computeMove(piece, diceValue, config, player, allPlayers);
    if (move) moves.push(move);
  }

  return moves;
}

function computeMove(
  piece: Piece,
  dice: number,
  config: typeof COLOR_CONFIG['red'],
  player: Player,
  allPlayers: Player[],
): LegalMove | null {
  // ── Piece is at home: needs a 6 to enter ──
  if (piece.status === 'home') {
    if (dice !== 6) return null;

    // Check if own piece occupies start
    const ownAtStart = player.pieces.find(
      (p) => p.id !== piece.id && p.position === config.startPos,
    );
    if (ownAtStart) return null;

    // Check for captures at start position
    const captureId = findCapture(config.startPos, player, allPlayers);

    return {
      pieceId: piece.id,
      newStatus: 'active',
      newPosition: config.startPos,
      newHomeStretchPos: null,
      capturesPieceId: captureId,
    };
  }

  // ── Piece is active on the main board ──
  if (piece.status === 'active' && piece.position !== null) {
    const traveled = distanceFromStart(piece.position, config.startPos);
    const newTraveled = traveled + dice;

    // Would pass or land on home entry → enter home stretch
    if (newTraveled > BOARD_SIZE - 1) {
      // Entering home stretch
      const homeStretchPos = newTraveled - BOARD_SIZE;
      if (homeStretchPos >= HOME_STRETCH_SIZE) {
        // Exact roll needed to finish; overshoot = no move
        return null;
      }

      // Check own piece in home stretch
      const ownInSpot = player.pieces.find(
        (p) => p.id !== piece.id && p.homeStretchPos === homeStretchPos,
      );
      if (ownInSpot) return null;

      const isFinished = homeStretchPos === HOME_STRETCH_SIZE - 1;

      return {
        pieceId: piece.id,
        newStatus: isFinished ? 'finished' : 'active',
        newPosition: null,
        newHomeStretchPos: isFinished ? null : homeStretchPos,
        capturesPieceId: null,
      };
    }

    // Normal move along the board
    const newPosition = (piece.position + dice) % BOARD_SIZE;

    // Can't land on own piece
    const ownAtDest = player.pieces.find(
      (p) => p.id !== piece.id && p.position === newPosition && p.status === 'active',
    );
    if (ownAtDest) return null;

    const captureId = findCapture(newPosition, player, allPlayers);

    return {
      pieceId: piece.id,
      newStatus: 'active',
      newPosition,
      newHomeStretchPos: null,
      capturesPieceId: captureId,
    };
  }

  // ── Piece is in home stretch (but not finished) ──
  if (piece.status === 'active' && piece.homeStretchPos !== null) {
    const newHSPos = piece.homeStretchPos + dice;
    if (newHSPos > HOME_STRETCH_SIZE - 1) return null; // overshoot

    // Check own piece in destination
    const ownInSpot = player.pieces.find(
      (p) => p.id !== piece.id && p.homeStretchPos === newHSPos,
    );
    if (ownInSpot) return null;

    const isFinished = newHSPos === HOME_STRETCH_SIZE - 1;

    return {
      pieceId: piece.id,
      newStatus: isFinished ? 'finished' : 'active',
      newPosition: null,
      newHomeStretchPos: isFinished ? null : newHSPos,
      capturesPieceId: null,
    };
  }

  return null;
}

/**
 * Find an opponent piece at a position that can be captured.
 * Pieces on safe squares cannot be captured.
 */
function findCapture(
  position: number,
  currentPlayer: Player,
  allPlayers: Player[],
): string | null {
  if (SAFE_SQUARES.includes(position)) return null;

  for (const otherPlayer of allPlayers) {
    if (otherPlayer.color === currentPlayer.color) continue;
    for (const piece of otherPlayer.pieces) {
      if (piece.status === 'active' && piece.position === position) {
        return piece.id;
      }
    }
  }

  return null;
}
