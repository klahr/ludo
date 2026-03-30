import { useGameStore } from '../state/gameState';
import { BOARD_PATH, COLOR_CONFIG, SAFE_SQUARES, BOARD_SIZE } from '../constants/board';
import { Piece } from './Piece';
import { Dice } from './Dice';
import { PlayerHUD } from './PlayerHUD';
import { CaptureVFX } from './CaptureVFX';
import { useAITurn } from '../ai/useAITurn';
import type { PlayerColor } from '../types/game';
import './GameBoard.css';

/** Size of each cell in SVG units */
const CELL = 40;
/** Total SVG size: 15 cells */
const SVG_SIZE = 15 * CELL;
/** Center of a cell given grid coords */
function cx(col: number): number {
  return col * CELL + CELL / 2;
}
function cy(row: number): number {
  return row * CELL + CELL / 2;
}

/** Color for a main-path square — colored if it's a start position */
function squareColor(index: number): string | undefined {
  for (const [color, config] of Object.entries(COLOR_CONFIG)) {
    if (config.startPos === index) return `var(--color-${color})`;
  }
  return undefined;
}

/** Map safe squares to the nearest player's light color */
function safeSquareColor(index: number): string {
  // Each color owns a 13-square segment starting from their startPos
  for (const [color, config] of Object.entries(COLOR_CONFIG)) {
    const dist = (index - config.startPos + BOARD_SIZE) % BOARD_SIZE;
    if (dist <= 12) return `var(--color-${color}-light)`;
  }
  return 'var(--safe-square-marker)';
}

export function GameBoard() {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const phase = useGameStore((s) => s.phase);

  useAITurn();

  const activeColors = new Set(players.map((p) => p.color));

  return (
    <div className="game-layout">
      <div className="board-container">
        {/* Player HUDs anchored to board corners */}
        {players.map((player, i) => (
          <PlayerHUD
            key={player.color}
            player={player}
            isActive={i === currentPlayerIndex && phase === 'playing'}
            position={player.color}
          />
        ))}

        <svg
          className="board-svg"
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="boardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--board-bg-flat)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--board-bg-flat)" stopOpacity="0.92" />
            </linearGradient>
            <filter id="innerShadow">
              <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" />
              <feOffset dx="0" dy="2" result="offsetBlur" />
              <feComposite in="SourceGraphic" in2="offsetBlur" operator="over" />
            </filter>
          </defs>

          {/* Board background */}
          <rect
            width={SVG_SIZE}
            height={SVG_SIZE}
            rx="12"
            fill="url(#boardGrad)"
            stroke="var(--board-border)"
            strokeWidth="2.5"
          />

          {/* Home bases (colored quadrants) */}
          {(Object.entries(COLOR_CONFIG) as [PlayerColor, typeof COLOR_CONFIG.red][]).map(
            ([color, config]) =>
              activeColors.has(color) && (
                <g key={`base-${color}`}>
                  <HomeBase color={color} coords={config.homeBaseCoords} />
                </g>
              ),
          )}

          {/* Main path squares */}
          {BOARD_PATH.map(([col, row], index) => {
            const isSafe = SAFE_SQUARES.includes(index);
            const startColor = squareColor(index);
            return (
              <g key={`sq-${index}`}>
                <rect
                  x={col * CELL + 2}
                  y={row * CELL + 2}
                  width={CELL - 4}
                  height={CELL - 4}
                  rx="4"
                  fill={startColor || 'var(--square-bg)'}
                  stroke="var(--board-grid)"
                  strokeWidth="1"
                />
                {isSafe && (
                  <circle
                    cx={cx(col)}
                    cy={cy(row)}
                    r="4"
                    fill={safeSquareColor(index)}
                    opacity="0.8"
                  />
                )}
              </g>
            );
          })}

          {/* Home stretch squares */}
          {(Object.entries(COLOR_CONFIG) as [PlayerColor, typeof COLOR_CONFIG.red][]).map(
            ([color, config]) =>
              activeColors.has(color) &&
              config.homeStretchCoords.map(([col, row], i) => (
                <rect
                  key={`hs-${color}-${i}`}
                  x={col * CELL + 2}
                  y={row * CELL + 2}
                  width={CELL - 4}
                  height={CELL - 4}
                  rx="4"
                  fill={`var(--home-${color})`}
                  stroke={`var(--color-${color})`}
                  strokeWidth="1"
                  opacity="0.8"
                />
              )),
          )}

          {/* Center triangle finish indicators */}
          <CenterStar activeColors={activeColors} />

          {/* Game pieces */}
          {players.map((player) =>
            player.pieces.map((piece) => (
              <Piece
                key={piece.id}
                piece={piece}
                player={player}
              />
            )),
          )}

          {/* Capture explosion VFX */}
          <CaptureVFX />
        </svg>

        <Dice />
      </div>
    </div>
  );
}

/** Home base area — the big colored square with 4 piece slots */
function HomeBase({
  color,
  coords,
}: {
  color: PlayerColor;
  coords: [number, number][];
}) {
  // Compute bounding box
  const minCol = Math.min(...coords.map(([c]) => c));
  const minRow = Math.min(...coords.map(([, r]) => r));
  const maxCol = Math.max(...coords.map(([c]) => c));
  const maxRow = Math.max(...coords.map(([, r]) => r));

  return (
    <g>
      {/* Background */}
      <rect
        x={(minCol - 0.5) * CELL}
        y={(minRow - 0.5) * CELL}
        width={(maxCol - minCol + 2) * CELL}
        height={(maxRow - minRow + 2) * CELL}
        rx="8"
        fill={`var(--color-${color})`}
        opacity="0.15"
      />
      {/* Inner white area with circles */}
      <rect
        x={(minCol - 0.15) * CELL}
        y={(minRow - 0.15) * CELL}
        width={(maxCol - minCol + 1.3) * CELL}
        height={(maxRow - minRow + 1.3) * CELL}
        rx="8"
        fill="var(--board-bg-flat)"
        stroke={`var(--color-${color})`}
        strokeWidth="2.5"
      />
      {/* Piece slots */}
      {coords.map(([col, row], i) => (
        <circle
          key={i}
          cx={cx(col)}
          cy={cy(row)}
          r="12"
          fill={`var(--color-${color})`}
          opacity="0.25"
          stroke={`var(--color-${color})`}
          strokeWidth="1"
        />
      ))}
    </g>
  );
}

/** Center star / finish area */
function CenterStar({ activeColors }: { activeColors: Set<PlayerColor> }) {
  const center = SVG_SIZE / 2;
  const triSize = CELL * 1.2;

  const triangles: { color: PlayerColor; points: string }[] = [
    {
      color: 'red',
      points: `${center},${center} ${center - triSize},${center + triSize} ${center + triSize},${center + triSize}`,
    },
    {
      color: 'green',
      points: `${center},${center} ${center - triSize},${center - triSize} ${center - triSize},${center + triSize}`,
    },
    {
      color: 'yellow',
      points: `${center},${center} ${center - triSize},${center - triSize} ${center + triSize},${center - triSize}`,
    },
    {
      color: 'blue',
      points: `${center},${center} ${center + triSize},${center - triSize} ${center + triSize},${center + triSize}`,
    },
  ];

  return (
    <g>
      {triangles.map(
        ({ color, points }) =>
          activeColors.has(color) && (
            <polygon
              key={`tri-${color}`}
              points={points}
              fill={`var(--color-${color})`}
              opacity="0.6"
              stroke="var(--board-bg-flat)"
              strokeWidth="1.5"
            />
          ),
      )}
    </g>
  );
}

export { CELL, cx, cy, SVG_SIZE };
