import { COLOR_CONFIG } from '../constants/board';
import type { Player, PlayerColor } from '../types/game';
import './PlayerHUD.css';

interface PlayerHUDProps {
  player: Player;
  isActive: boolean;
  position: PlayerColor;
}

export function PlayerHUD({ player, isActive, position }: PlayerHUDProps) {
  const rotation = COLOR_CONFIG[position].rotation;
  const piecesOut = player.pieces.filter((p) => p.status === 'active').length;

  return (
    <div
      className={`player-hud player-hud--${position} ${isActive ? 'player-hud--active' : ''}`}
      style={{
        '--hud-rotation': `${rotation}deg`,
        '--hud-color': `var(--color-${player.color})`,
      } as React.CSSProperties}
    >
      <div className="hud-inner">
        <div
          className="hud-avatar"
          style={{ backgroundColor: `var(--color-${player.color})` }}
        >
          {player.name.charAt(0).toUpperCase()}
        </div>
        <div className="hud-info">
          <div className="hud-name">{player.name}</div>
          <div className="hud-stats">
            <span className="hud-stat">
              <span className="hud-stat-dot" style={{ background: `var(--color-${player.color})` }} />
              {piecesOut}
            </span>
            <span className="hud-stat hud-stat--finished">
              {player.finishedCount}/4
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
