import { useMemo, useRef, useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { useGameStore } from '../state/gameState';
import { getLegalMoves } from '../state/moves';
import { BOARD_PATH, COLOR_CONFIG, BOARD_SIZE, HOME_STRETCH_SIZE } from '../constants/board';
import { CELL } from './GameBoard';
import type { Piece as PieceType, Player, PlayerColor } from '../types/game';

const PIECE_RADIUS = 14;
const STEP_DURATION = 0.12; // seconds per step

function coordToXY(col: number, row: number) {
  return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 };
}

function getPiecePosition(piece: PieceType): { x: number; y: number } {
  const config = COLOR_CONFIG[piece.color];

  if (piece.status === 'home') {
    const pieceNum = parseInt(piece.id.split('-')[1]);
    const [col, row] = config.homeBaseCoords[pieceNum];
    return coordToXY(col, row);
  }

  if (piece.status === 'finished') {
    const pieceNum = parseInt(piece.id.split('-')[1]);
    const centerX = 7.5 * CELL;
    const centerY = 7.5 * CELL;
    const offsets = [[-8, -8], [8, -8], [-8, 8], [8, 8]];
    return { x: centerX + offsets[pieceNum][0], y: centerY + offsets[pieceNum][1] };
  }

  if (piece.homeStretchPos !== null) {
    const [col, row] = config.homeStretchCoords[piece.homeStretchPos];
    return coordToXY(col, row);
  }

  if (piece.position !== null) {
    const [col, row] = BOARD_PATH[piece.position];
    return coordToXY(col, row);
  }

  return { x: 0, y: 0 };
}

/** Build an array of {x,y} for each step from prev state to current state */
function buildStepPath(
  prev: PieceType,
  curr: PieceType,
  color: PlayerColor,
): { x: number; y: number }[] {
  const config = COLOR_CONFIG[color];
  const steps: { x: number; y: number }[] = [];

  // Captured: active → home (animate back to home base)
  if (prev.status === 'active' && curr.status === 'home') {
    // Just animate directly to home position (a "knocked off" effect)
    steps.push(getPiecePosition(curr));
    return steps;
  }

  // Home → start position (single hop)
  if (prev.status === 'home' && curr.status === 'active' && curr.position !== null) {
    const [col, row] = BOARD_PATH[curr.position];
    steps.push(coordToXY(col, row));
    return steps;
  }

  // Active on main board → moving along main board
  if (
    prev.status === 'active' &&
    prev.position !== null &&
    prev.homeStretchPos === null
  ) {
    const startIdx = prev.position;

    // Moving to another main board position
    if (curr.status === 'active' && curr.position !== null && curr.homeStretchPos === null) {
      let idx = startIdx;
      const endIdx = curr.position;
      // Walk step by step
      while (idx !== endIdx) {
        idx = (idx + 1) % BOARD_SIZE;
        const [col, row] = BOARD_PATH[idx];
        steps.push(coordToXY(col, row));
      }
      return steps;
    }

    // Moving from main board into home stretch
    if (curr.status === 'active' && curr.homeStretchPos !== null) {
      // Walk to home entry first
      let idx = startIdx;
      while (idx !== config.homeEntry) {
        idx = (idx + 1) % BOARD_SIZE;
        const [col, row] = BOARD_PATH[idx];
        steps.push(coordToXY(col, row));
      }
      // Then step through home stretch
      for (let hs = 0; hs <= curr.homeStretchPos; hs++) {
        const [col, row] = config.homeStretchCoords[hs];
        steps.push(coordToXY(col, row));
      }
      return steps;
    }

    // Moving from main board to finished (through home stretch to end)
    if (curr.status === 'finished') {
      let idx = startIdx;
      while (idx !== config.homeEntry) {
        idx = (idx + 1) % BOARD_SIZE;
        const [col, row] = BOARD_PATH[idx];
        steps.push(coordToXY(col, row));
      }
      for (let hs = 0; hs < HOME_STRETCH_SIZE; hs++) {
        const [col, row] = config.homeStretchCoords[hs];
        steps.push(coordToXY(col, row));
      }
      // Final position
      steps.push(getPiecePosition(curr));
      return steps;
    }
  }

  // Already in home stretch → moving further in home stretch
  if (
    prev.status === 'active' &&
    prev.homeStretchPos !== null
  ) {
    const startHS = prev.homeStretchPos;
    const endHS = curr.status === 'finished' ? HOME_STRETCH_SIZE - 1 : curr.homeStretchPos;

    if (endHS !== null) {
      for (let hs = startHS + 1; hs <= endHS; hs++) {
        const [col, row] = config.homeStretchCoords[hs];
        steps.push(coordToXY(col, row));
      }
    }
    if (curr.status === 'finished') {
      steps.push(getPiecePosition(curr));
    }
    return steps;
  }

  return steps;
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
  const controls = useAnimationControls();
  const prevPiece = useRef<PieceType>(piece);

  const isAIPlayer = player.isAI;

  const canMove = useMemo(() => {
    if (isAIPlayer) return false;
    if (!isCurrentPlayer || !dice.hasThrown || dice.value === null) return false;
    const moves = getLegalMoves(player, dice.value, players);
    return moves.some((m) => m.pieceId === piece.id);
  }, [isAIPlayer, isCurrentPlayer, dice, player, players, piece.id]);

  // Animate step-by-step when piece state changes
  useEffect(() => {
    const prev = prevPiece.current;
    prevPiece.current = piece;

    if (!animationsEnabled) {
      const pos = getPiecePosition(piece);
      controls.set(pos);
      return;
    }

    const steps = buildStepPath(prev, piece, piece.color);
    if (steps.length === 0) {
      // No intermediate steps — just go to final position
      const pos = getPiecePosition(piece);
      controls.start({ ...pos, scale: 1 }, { type: 'spring', stiffness: 200, damping: 20 });
      return;
    }

    // Animate through each step sequentially with hop effect
    let cancelled = false;
    (async () => {
      for (let i = 0; i < steps.length; i++) {
        if (cancelled) break;
        // Lift up
        await controls.start(
          { ...steps[i], scale: 1.35 },
          { duration: STEP_DURATION * 0.5, ease: 'easeOut' },
        );
        if (cancelled) break;
        // Land down
        await controls.start(
          { scale: 1 },
          { duration: STEP_DURATION * 0.5, ease: 'easeIn' },
        );
      }
    })();

    return () => { cancelled = true; };
  }, [piece, animationsEnabled, controls]);

  // Set initial position
  useEffect(() => {
    const pos = getPiecePosition(piece);
    controls.set({ ...pos, scale: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleClick() {
    if (canMove) {
      movePiece(piece.id);
    }
  }

  return (
    <motion.g
      animate={controls}
      onClick={handleClick}
      style={{ cursor: canMove ? 'pointer' : 'default' }}
    >
      {/* Pulsing glow under moveable pieces */}
      {canMove && (
        <>
          <motion.circle
            cx={0}
            cy={2}
            r={PIECE_RADIUS + 4}
            fill={`var(--color-${piece.color})`}
            opacity={0.4}
            animate={{ r: [PIECE_RADIUS + 4, PIECE_RADIUS + 14, PIECE_RADIUS + 4], opacity: [0.4, 0.1, 0.4] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx={0}
            cy={2}
            r={PIECE_RADIUS + 2}
            fill={`var(--color-${piece.color})`}
            opacity={0.25}
            animate={{ r: [PIECE_RADIUS + 2, PIECE_RADIUS + 8, PIECE_RADIUS + 2], opacity: [0.25, 0.05, 0.25] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
          />
        </>
      )}
      {/* Shadow */}
      <circle cx={0} cy={2} r={PIECE_RADIUS} fill="rgba(0,0,0,0.18)" />
      {/* Body */}
      <circle
        cx={0}
        cy={0}
        r={PIECE_RADIUS}
        fill={`var(--color-${piece.color})`}
        stroke={canMove ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.15)'}
        strokeWidth={canMove ? 2.5 : 1}
      />
      {/* Highlight */}
      <circle cx={-3} cy={-4} r={5} fill="rgba(255,255,255,0.3)" />
    </motion.g>
  );
}
