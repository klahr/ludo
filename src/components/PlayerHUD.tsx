import { COLOR_CONFIG, BOARD_SIZE, HOME_STRETCH_SIZE } from '../constants/board';
import type { Player, PlayerColor, Piece } from '../types/game';
import './PlayerHUD.css';

interface PlayerHUDProps {
  player: Player;
  isActive: boolean;
  position: PlayerColor;
}

const CORNER_ROTATION: Record<PlayerColor, number> = {
  red: 45,
  green: 135,
  yellow: -135,
  blue: -45,
};

/** Max steps per piece: full loop + home stretch */
const MAX_STEPS_PER_PIECE = BOARD_SIZE + HOME_STRETCH_SIZE; // 58

function pieceProgress(piece: Piece): number {
  if (piece.status === 'home') return 0;
  if (piece.status === 'finished') return MAX_STEPS_PER_PIECE;

  const config = COLOR_CONFIG[piece.color];

  if (piece.homeStretchPos !== null) {
    // In home stretch: full loop + home stretch position + 1
    return BOARD_SIZE + piece.homeStretchPos + 1;
  }

  if (piece.position !== null) {
    // On main board: distance from start
    return ((piece.position - config.startPos + BOARD_SIZE) % BOARD_SIZE) || 1;
  }

  return 0;
}

export function PlayerHUD({ player, isActive, position }: PlayerHUDProps) {
  const rotation = CORNER_ROTATION[position];

  const totalProgress = player.pieces.reduce((sum, p) => sum + pieceProgress(p), 0);
  const maxTotal = MAX_STEPS_PER_PIECE * player.piecesPerPlayer;
  const percent = Math.round((totalProgress / maxTotal) * 100);

  return (
    <div
      className={`player-hud player-hud--${position} ${isActive ? 'player-hud--active' : ''}`}
      style={{
        '--hud-color': `var(--color-${player.color})`,
        '--hud-glow': `var(--color-${player.color}-glow)`,
      } as React.CSSProperties}
    >
      <div className="hud-inner" style={{ transform: `rotate(${rotation}deg)` }}>
        <div
          className="hud-avatar"
          style={{ backgroundColor: `var(--color-${player.color})` }}
        >
          {player.name.charAt(0).toUpperCase()}
        </div>
        <div className="hud-info">
          <div className="hud-name">{player.name}</div>
          <div className="hud-progress-bar">
            <div
              className="hud-progress-fill"
              style={{
                width: `${percent}%`,
                backgroundColor: `var(--color-${player.color})`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
