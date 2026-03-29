import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../state/gameState';
import { getLegalMoves } from '../state/moves';
import { BOARD_PATH, COLOR_CONFIG } from '../constants/board';
import { CELL } from './GameBoard';
import type { Piece as PieceType, Player } from '../types/game';

const PIECE_RADIUS = 14;

function getPiecePosition(
  piece: PieceType,
): { x: number; y: number } {
  const config = COLOR_CONFIG[piece.color];

  if (piece.status === 'home') {
    // Find which home slot this piece occupies
    const pieceNum = parseInt(piece.id.split('-')[1]);
    const [col, row] = config.homeBaseCoords[pieceNum];
    return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 };
  }

  if (piece.status === 'finished') {
    // Place in center area
    const pieceNum = parseInt(piece.id.split('-')[1]);
    const centerX = 7.5 * CELL;
    const centerY = 7.5 * CELL;
    const offsets = [
      [-8, -8], [8, -8], [-8, 8], [8, 8],
    ];
    return {
      x: centerX + offsets[pieceNum][0],
      y: centerY + offsets[pieceNum][1],
    };
  }

  // Active on board
  if (piece.homeStretchPos !== null) {
    const [col, row] = config.homeStretchCoords[piece.homeStretchPos];
    return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 };
  }

  if (piece.position !== null) {
    const [col, row] = BOARD_PATH[piece.position];
    return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 };
  }

  return { x: 0, y: 0 };
}

export function Piece({
  piece,
  player,
}: {
  piece: PieceType;
  player: Player;
}) {
  const dice = useGameStore((s) => s.dice);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const movePiece = useGameStore((s) => s.movePiece);
  const animationsEnabled = useGameStore((s) => s.settings.animationsEnabled);

  const isCurrentPlayer = players[currentPlayerIndex]?.color === piece.color;

  const canMove = useMemo(() => {
    if (!isCurrentPlayer || !dice.hasThrown || dice.value === null) return false;
    const moves = getLegalMoves(player, dice.value, players);
    return moves.some((m) => m.pieceId === piece.id);
  }, [isCurrentPlayer, dice, player, players, piece.id]);

  const { x, y } = getPiecePosition(piece);

  function handleClick() {
    if (canMove) {
      movePiece(piece.id);
    }
  }

  return (
    <motion.g
      animate={{ x, y }}
      transition={
        animationsEnabled
          ? { type: 'spring', stiffness: 200, damping: 20 }
          : { duration: 0 }
      }
      onClick={handleClick}
      style={{ cursor: canMove ? 'pointer' : 'default' }}
    >
      {/* Shadow */}
      <circle
        cx={0}
        cy={2}
        r={PIECE_RADIUS}
        fill="rgba(0,0,0,0.15)"
      />
      {/* Body */}
      <circle
        cx={0}
        cy={0}
        r={PIECE_RADIUS}
        fill={`var(--color-${piece.color})`}
        stroke={canMove ? 'white' : `var(--color-${piece.color})`}
        strokeWidth={canMove ? 3 : 1.5}
      />
      {/* Highlight */}
      <circle
        cx={-3}
        cy={-4}
        r={5}
        fill="rgba(255,255,255,0.3)"
      />
      {/* Pulse ring when moveable */}
      {canMove && (
        <motion.circle
          cx={0}
          cy={0}
          r={PIECE_RADIUS}
          fill="none"
          stroke="white"
          strokeWidth={2}
          initial={{ r: PIECE_RADIUS, opacity: 1 }}
          animate={{ r: PIECE_RADIUS + 8, opacity: 0 }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </motion.g>
  );
}
