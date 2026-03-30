import { useGameStore } from '../state/gameState';
import { getBoardConfig } from '../constants/board';
import { Piece } from './Piece';
import { Dice } from './Dice';
import { PlayerHUD } from './PlayerHUD';
import { CaptureVFX } from './CaptureVFX';
import { useAITurn } from '../ai/useAITurn';
import type { PlayerColor } from '../types/game';
import type { BoardConfig } from '../constants/board';
import './GameBoard.css';

/** Size of each cell in SVG units */
const CELL = 40;
/** Total SVG size: 15 cells */
const SVG_SIZE = 15 * CELL;

function cx(col: number): number {
  return col * CELL + CELL / 2;
}
function cy(row: number): number {
  return row * CELL + CELL / 2;
}

function squareColor(index: number, bc: BoardConfig): string | undefined {
  for (const [color, config] of Object.entries(bc.colorConfig)) {
    if (config && config.startPos === index) return `var(--color-${color})`;
  }
  return undefined;
}

function safeSquareColor(index: number, bc: BoardConfig): string {
  for (const [color, config] of Object.entries(bc.colorConfig)) {
    if (config && config.startPos === index) return `var(--color-${color}-light)`;
  }
  return 'var(--safe-square-marker)';
}

export function GameBoard() {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const phase = useGameStore((s) => s.phase);
  const gameMode = useGameStore((s) => s.gameMode);

  useAITurn();

  const bc = getBoardConfig(gameMode);
  const activeColors = new Set(players.map((p) => p.color));

  return (
    <div className="game-layout">
      <div className={`board-container ${gameMode === 'duel' ? 'board-container--duel' : ''}`}>
        {players.map((player, i) => (
          <PlayerHUD
            key={player.color}
            player={player}
            isActive={i === currentPlayerIndex && phase === 'playing'}
            position={player.color}
            playerIndex={i}
            duel={gameMode === 'duel'}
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
          </defs>

          <rect
            width={SVG_SIZE}
            height={SVG_SIZE}
            rx="12"
            fill="url(#boardGrad)"
            stroke="var(--board-border)"
            strokeWidth="2.5"
          />

          {/* Home bases */}
          {(Object.entries(bc.colorConfig) as [PlayerColor, typeof bc.colorConfig.red][]).map(
            ([color, config]) =>
              config && activeColors.has(color) && (
                <g key={`base-${color}`}>
                  <HomeBase color={color} coords={config.homeBaseCoords} />
                </g>
              ),
          )}

          {/* Main path squares */}
          {bc.boardPath.map(([col, row], index) => {
            const isSafe = bc.safeSquares.includes(index);
            const startColor = squareColor(index, bc);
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
                    fill={safeSquareColor(index, bc)}
                    opacity="0.8"
                  />
                )}
              </g>
            );
          })}

          {/* Home stretch squares */}
          {(Object.entries(bc.colorConfig) as [PlayerColor, typeof bc.colorConfig.red][]).map(
            ([color, config]) =>
              config && activeColors.has(color) &&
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

          <CenterStar activeColors={activeColors} duel={gameMode === 'duel'} />

          {players.map((player) =>
            player.pieces.map((piece) => (
              <Piece key={piece.id} piece={piece} player={player} />
            )),
          )}

          <CaptureVFX />
        </svg>

        <Dice />
      </div>
    </div>
  );
}

function HomeBase({
  color,
  coords,
}: {
  color: PlayerColor;
  coords: [number, number][];
}) {
  const minCol = Math.min(...coords.map(([c]) => c));
  const minRow = Math.min(...coords.map(([, r]) => r));
  const maxCol = Math.max(...coords.map(([c]) => c));
  const maxRow = Math.max(...coords.map(([, r]) => r));

  return (
    <g>
      <rect
        x={(minCol - 0.5) * CELL}
        y={(minRow - 0.5) * CELL}
        width={(maxCol - minCol + 2) * CELL}
        height={(maxRow - minRow + 2) * CELL}
        rx="8"
        fill={`var(--color-${color})`}
        opacity="0.15"
      />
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

function CenterStar({ activeColors, duel }: { activeColors: Set<PlayerColor>; duel: boolean }) {
  const center = SVG_SIZE / 2;
  const triSize = CELL * 1.2;

  // Triangle directions: bottom, left, top, right
  const bottom = `${center},${center} ${center - triSize},${center + triSize} ${center + triSize},${center + triSize}`;
  const left = `${center},${center} ${center - triSize},${center - triSize} ${center - triSize},${center + triSize}`;
  const top = `${center},${center} ${center - triSize},${center - triSize} ${center + triSize},${center - triSize}`;
  const right = `${center},${center} ${center + triSize},${center - triSize} ${center + triSize},${center + triSize}`;

  const triangles: { color: PlayerColor; points: string }[] = duel
    ? [
        { color: 'red', points: bottom },
        { color: 'green', points: top },
      ]
    : [
        { color: 'red', points: bottom },
        { color: 'green', points: left },
        { color: 'yellow', points: top },
        { color: 'blue', points: right },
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
