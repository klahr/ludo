import { useMemo, useRef, useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { useGameStore } from '../state/gameState';
import { getLegalMoves } from '../state/moves';
import { getBoardConfig } from '../constants/board';
import type { BoardConfig } from '../constants/board';
import { CELL } from './GameBoard';
import type { Piece as PieceType, Player, PlayerColor } from '../types/game';

const PIECE_RADIUS = 14;
const STEP_DURATION = 0.12;

function coordToXY(col: number, row: number) {
  return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 };
}

function getPiecePosition(piece: PieceType, bc: BoardConfig): { x: number; y: number } {
  const config = bc.colorConfig[piece.color];
  if (!config) return { x: 0, y: 0 };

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
    const [col, row] = bc.boardPath[piece.position];
    return coordToXY(col, row);
  }

  return { x: 0, y: 0 };
}

function buildStepPath(
  prev: PieceType,
  curr: PieceType,
  color: PlayerColor,
  bc: BoardConfig,
): { x: number; y: number }[] {
  const config = bc.colorConfig[color];
  if (!config) return [];
  const steps: { x: number; y: number }[] = [];

  if (prev.status === 'active' && curr.status === 'home') {
    steps.push(getPiecePosition(curr, bc));
    return steps;
  }

  if (prev.status === 'home' && curr.status === 'active' && curr.position !== null) {
    const [col, row] = bc.boardPath[curr.position];
    steps.push(coordToXY(col, row));
    return steps;
  }

  if (prev.status === 'active' && prev.position !== null && prev.homeStretchPos === null) {
    const startIdx = prev.position;

    if (curr.status === 'active' && curr.position !== null && curr.homeStretchPos === null) {
      let idx = startIdx;
      while (idx !== curr.position) {
        idx = (idx + 1) % bc.boardSize;
        const [col, row] = bc.boardPath[idx];
        steps.push(coordToXY(col, row));
      }
      return steps;
    }

    if (curr.status === 'active' && curr.homeStretchPos !== null) {
      let idx = startIdx;
      while (idx !== config.homeEntry) {
        idx = (idx + 1) % bc.boardSize;
        const [col, row] = bc.boardPath[idx];
        steps.push(coordToXY(col, row));
      }
      for (let hs = 0; hs <= curr.homeStretchPos; hs++) {
        const [col, row] = config.homeStretchCoords[hs];
        steps.push(coordToXY(col, row));
      }
      return steps;
    }

    if (curr.status === 'finished') {
      let idx = startIdx;
      while (idx !== config.homeEntry) {
        idx = (idx + 1) % bc.boardSize;
        const [col, row] = bc.boardPath[idx];
        steps.push(coordToXY(col, row));
      }
      for (let hs = 0; hs < bc.homeStretchSize; hs++) {
        const [col, row] = config.homeStretchCoords[hs];
        steps.push(coordToXY(col, row));
      }
      steps.push(getPiecePosition(curr, bc));
      return steps;
    }
  }

  if (prev.status === 'active' && prev.homeStretchPos !== null) {
    const startHS = prev.homeStretchPos;
    const endHS = curr.status === 'finished' ? bc.homeStretchSize - 1 : curr.homeStretchPos;

    if (endHS !== null) {
      for (let hs = startHS + 1; hs <= endHS; hs++) {
        const [col, row] = config.homeStretchCoords[hs];
        steps.push(coordToXY(col, row));
      }
    }
    if (curr.status === 'finished') {
      steps.push(getPiecePosition(curr, bc));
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
  const gameMode = useGameStore((s) => s.gameMode);

  const bc = getBoardConfig(gameMode);
  const isCurrentPlayer = players[currentPlayerIndex]?.color === piece.color;
  const controls = useAnimationControls();
  const prevPiece = useRef<PieceType>(piece);
  const isAIPlayer = player.isAI;

  const canMove = useMemo(() => {
    if (isAIPlayer) return false;
    if (!isCurrentPlayer || !dice.hasThrown || dice.value === null) return false;
    const moves = getLegalMoves(player, dice.value, players, bc);
    return moves.some((m) => m.pieceId === piece.id);
  }, [isAIPlayer, isCurrentPlayer, dice, player, players, piece.id, bc]);

  useEffect(() => {
    const prev = prevPiece.current;
    prevPiece.current = piece;

    if (!animationsEnabled) {
      const pos = getPiecePosition(piece, bc);
      controls.set(pos);
      return;
    }

    const steps = buildStepPath(prev, piece, piece.color, bc);
    if (steps.length === 0) {
      const pos = getPiecePosition(piece, bc);
      controls.start({ ...pos, scale: 1 }, { type: 'spring', stiffness: 200, damping: 20 });
      return;
    }

    let cancelled = false;
    (async () => {
      for (let i = 0; i < steps.length; i++) {
        if (cancelled) break;
        await controls.start(
          { ...steps[i], scale: 1.35 },
          { duration: STEP_DURATION * 0.5, ease: 'easeOut' },
        );
        if (cancelled) break;
        await controls.start(
          { scale: 1 },
          { duration: STEP_DURATION * 0.5, ease: 'easeIn' },
        );
      }
    })();

    return () => { cancelled = true; };
  }, [piece, animationsEnabled, controls, bc]);

  useEffect(() => {
    const pos = getPiecePosition(piece, bc);
    controls.set({ ...pos, scale: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleClick() {
    if (canMove) movePiece(piece.id);
  }

  return (
    <motion.g
      animate={controls}
      onClick={handleClick}
      style={{ cursor: canMove ? 'pointer' : 'default' }}
    >
      {canMove && (
        <>
          <motion.circle
            cx={0} cy={2} r={PIECE_RADIUS + 4}
            fill={`var(--color-${piece.color})`} opacity={0.4}
            animate={{ r: [PIECE_RADIUS + 4, PIECE_RADIUS + 14, PIECE_RADIUS + 4], opacity: [0.4, 0.1, 0.4] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx={0} cy={2} r={PIECE_RADIUS + 2}
            fill={`var(--color-${piece.color})`} opacity={0.25}
            animate={{ r: [PIECE_RADIUS + 2, PIECE_RADIUS + 8, PIECE_RADIUS + 2], opacity: [0.25, 0.05, 0.25] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
          />
        </>
      )}
      <circle cx={0} cy={2} r={PIECE_RADIUS} fill="rgba(0,0,0,0.18)" />
      <circle
        cx={0} cy={0} r={PIECE_RADIUS}
        fill={`var(--color-${piece.color})`}
        stroke={canMove ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.15)'}
        strokeWidth={canMove ? 2.5 : 1}
      />
      <circle cx={-3} cy={-4} r={5} fill="rgba(255,255,255,0.3)" />
    </motion.g>
  );
}
