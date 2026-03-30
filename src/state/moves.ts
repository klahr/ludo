import type { Player, Piece, PieceStatus } from '../types/game';
import type { BoardConfig, ColorConfig } from '../constants/board';

export interface LegalMove {
  pieceId: string;
  newStatus: PieceStatus;
  newPosition: number | null;
  newHomeStretchPos: number | null;
  capturesPieceId: string | null;
}

function distanceFromStart(position: number, startPos: number, boardSize: number): number {
  return (position - startPos + boardSize) % boardSize;
}

export function getLegalMoves(
  player: Player,
  diceValue: number,
  allPlayers: Player[],
  bc: BoardConfig,
): LegalMove[] {
  const moves: LegalMove[] = [];
  const config = bc.colorConfig[player.color];
  if (!config) return moves;

  for (const piece of player.pieces) {
    const move = computeMove(piece, diceValue, config, player, allPlayers, bc);
    if (move) moves.push(move);
  }

  return moves;
}

function computeMove(
  piece: Piece,
  dice: number,
  config: ColorConfig,
  player: Player,
  allPlayers: Player[],
  bc: BoardConfig,
): LegalMove | null {
  const { boardSize, safeSquares, homeStretchSize } = bc;

  // ── Piece is at home: needs a 6 to enter ──
  if (piece.status === 'home') {
    if (dice !== 6) return null;

    const ownAtStart = player.pieces.find(
      (p) => p.id !== piece.id && p.position === config.startPos,
    );
    if (ownAtStart) return null;

    const captureId = findCapture(config.startPos, player, allPlayers, safeSquares, true);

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
    const traveled = distanceFromStart(piece.position, config.startPos, boardSize);
    const newTraveled = traveled + dice;

    // Would pass home entry → enter home stretch
    if (newTraveled > boardSize - 2) {
      const homeStretchPos = newTraveled - (boardSize - 1);
      if (homeStretchPos >= homeStretchSize) {
        return null;
      }

      const ownInSpot = player.pieces.find(
        (p) => p.id !== piece.id && p.homeStretchPos === homeStretchPos,
      );
      if (ownInSpot) return null;

      const isFinished = homeStretchPos === homeStretchSize - 1;

      return {
        pieceId: piece.id,
        newStatus: isFinished ? 'finished' : 'active',
        newPosition: null,
        newHomeStretchPos: isFinished ? null : homeStretchPos,
        capturesPieceId: null,
      };
    }

    // Normal move along the board
    const newPosition = (piece.position + dice) % boardSize;

    const ownAtDest = player.pieces.find(
      (p) => p.id !== piece.id && p.position === newPosition && p.status === 'active',
    );
    if (ownAtDest) return null;

    if (safeSquares.includes(newPosition)) {
      const opponentOnSafe = allPlayers.some(
        (p) =>
          p.color !== player.color &&
          p.pieces.some((op) => op.status === 'active' && op.position === newPosition),
      );
      if (opponentOnSafe) return null;
    }

    const captureId = findCapture(newPosition, player, allPlayers, safeSquares);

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
    if (newHSPos > homeStretchSize - 1) return null;

    const ownInSpot = player.pieces.find(
      (p) => p.id !== piece.id && p.homeStretchPos === newHSPos,
    );
    if (ownInSpot) return null;

    const isFinished = newHSPos === homeStretchSize - 1;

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

function findCapture(
  position: number,
  currentPlayer: Player,
  allPlayers: Player[],
  safeSquares: number[],
  forceCapture = false,
): string | null {
  if (!forceCapture && safeSquares.includes(position)) return null;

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
