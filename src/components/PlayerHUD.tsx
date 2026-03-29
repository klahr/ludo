import type { Player, PlayerColor } from '../types/game';
import './PlayerHUD.css';

interface PlayerHUDProps {
  player: Player;
  isActive: boolean;
  position: PlayerColor;
}

/** Rotation so each HUD faces outward from its corner at 45deg */
const CORNER_ROTATION: Record<PlayerColor, number> = {
  red: 45,
  green: 135,
  yellow: -135,
  blue: -45,
};

export function PlayerHUD({ player, isActive, position }: PlayerHUDProps) {
  const rotation = CORNER_ROTATION[position];
  const piecesOut = player.pieces.filter((p) => p.status === 'active').length;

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
