import type { Player, AIDifficulty } from '../types/game';
import type { LegalMove } from '../state/moves';
import type { BoardConfig } from '../constants/board';

/** Score a single move for AI evaluation */
function scoreMove(move: LegalMove, player: Player, allPlayers: Player[], bc: BoardConfig): number {
  let score = 0;

  // Finishing a piece is the best possible outcome
  if (move.newStatus === 'finished') {
    score += 100;
  }

  // Capturing an opponent is very valuable
  if (move.capturesPieceId) {
    score += 50;
  }

  // Moving a piece out of home is important
  const piece = player.pieces.find((p) => p.id === move.pieceId)!;
  if (piece.status === 'home' && move.newStatus === 'active') {
    score += 40;
  }

  // Entering home stretch is safe progress
  if (
    piece.homeStretchPos === null &&
    piece.position !== null &&
    move.newHomeStretchPos !== null
  ) {
    score += 30;
  }

  // Advancing within home stretch
  if (move.newHomeStretchPos !== null && piece.homeStretchPos !== null) {
    score += 25 + move.newHomeStretchPos;
  }

  // Prefer advancing pieces that are further along (closer to finishing)
  if (move.newPosition !== null) {
    const config = bc.colorConfig[player.color]!;
    const distFromStart =
      (move.newPosition - config.startPos + bc.boardSize) % bc.boardSize;
    score += distFromStart * 0.2;
  }

  // Danger avoidance: check if landing near opponent pieces
  if (move.newPosition !== null) {
    for (const opponent of allPlayers) {
      if (opponent.color === player.color) continue;
      for (const op of opponent.pieces) {
        if (op.status !== 'active' || op.position === null) continue;
        // Opponent is close behind us — risky position
        const dist =
          (move.newPosition - op.position + bc.boardSize) % bc.boardSize;
        if (dist <= 6 && dist > 0) {
          score -= 8;
        }
      }
    }
  }

  return score;
}

/** Pick a move based on AI difficulty */
export function pickAIMove(
  moves: LegalMove[],
  difficulty: AIDifficulty,
  player: Player,
  allPlayers: Player[],
  bc: BoardConfig,
): LegalMove {
  if (moves.length === 1) return moves[0];

  const scored = moves.map((move) => ({
    move,
    score: scoreMove(move, player, allPlayers, bc),
  }));

  scored.sort((a, b) => b.score - a.score);

  switch (difficulty) {
    case 'expert':
      // Knutlennart: pick the best move, with tiny chance (5%) of second-best
      if (scored.length > 1 && Math.random() < 0.05) {
        return scored[1].move;
      }
      return scored[0].move;

    case 'average': {
      // Evalouise: 65% best move, 25% weighted random, 10% random
      const roll = Math.random();
      if (roll < 0.65) {
        return scored[0].move;
      }
      if (roll < 0.90) {
        // Weighted random by score
        return weightedPick(scored);
      }
      return scored[Math.floor(Math.random() * scored.length)].move;
    }

    case 'bad': {
      // Idamy: 20% best move, 30% random, 50% worst move
      const roll = Math.random();
      if (roll < 0.20) {
        return scored[0].move;
      }
      if (roll < 0.50) {
        return scored[Math.floor(Math.random() * scored.length)].move;
      }
      return scored[scored.length - 1].move;
    }
  }
}

function weightedPick(
  scored: { move: LegalMove; score: number }[],
): LegalMove {
  const minScore = Math.min(...scored.map((s) => s.score));
  const shifted = scored.map((s) => ({
    move: s.move,
    weight: s.score - minScore + 1,
  }));
  const totalWeight = shifted.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * totalWeight;
  for (const s of shifted) {
    r -= s.weight;
    if (r <= 0) return s.move;
  }
  return scored[0].move;
}
