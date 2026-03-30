import { useEffect } from 'react';
import { useGameStore } from '../state/gameState';
import { getBoardConfig } from '../constants/board';
import { getLegalMoves } from '../state/moves';
import { pickAIMove } from './aiPlayer';

const AI_ROLL_DELAY = 1000;
const AI_MOVE_DELAY = 700;

export function useAITurn(): void {
  const phase = useGameStore((s) => s.phase);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const dice = useGameStore((s) => s.dice);
  const movePiece = useGameStore((s) => s.movePiece);
  const gameMode = useGameStore((s) => s.gameMode);

  useEffect(() => {
    if (phase !== 'playing') return;
    const player = players[currentPlayerIndex];
    if (!player?.isAI) return;

    const bc = getBoardConfig(gameMode);

    if (!dice.hasThrown && !dice.isRolling) {
      const timer = setTimeout(() => {
        window.dispatchEvent(new Event('ai-roll-dice'));
      }, AI_ROLL_DELAY);
      return () => clearTimeout(timer);
    }

    if (dice.hasThrown && dice.value !== null) {
      const moves = getLegalMoves(player, dice.value, players, bc);
      if (moves.length > 0) {
        const chosen = pickAIMove(moves, player.aiDifficulty!, player, players, bc);
        const timer = setTimeout(() => {
          movePiece(chosen.pieceId);
        }, AI_MOVE_DELAY);
        return () => clearTimeout(timer);
      }
    }
  }, [phase, players, currentPlayerIndex, dice, movePiece, gameMode]);
}
