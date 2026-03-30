import { useState } from 'react';
import { COLOR_CONFIG, BOARD_SIZE, HOME_STRETCH_SIZE } from '../constants/board';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import type { Player, PlayerColor, Piece } from '../types/game';
import './PlayerHUD.css';

interface PlayerHUDProps {
  player: Player;
  isActive: boolean;
  position: PlayerColor;
  playerIndex: number;
  duel?: boolean;
}

const CORNER_ROTATION: Record<PlayerColor, number> = {
  red: 45,
  green: 135,
  yellow: -135,
  blue: -45,
};

const MAX_STEPS_PER_PIECE = BOARD_SIZE + HOME_STRETCH_SIZE;

function pieceProgress(piece: Piece): number {
  if (piece.status === 'home') return 0;
  if (piece.status === 'finished') return MAX_STEPS_PER_PIECE;

  const config = COLOR_CONFIG[piece.color];

  if (piece.homeStretchPos !== null) {
    return BOARD_SIZE + piece.homeStretchPos + 1;
  }

  if (piece.position !== null) {
    return ((piece.position - config.startPos + BOARD_SIZE) % BOARD_SIZE) || 1;
  }

  return 0;
}

export function PlayerHUD({ player, isActive, position, playerIndex, duel }: PlayerHUDProps) {
  const rotation = duel
    ? (player.color === 'green' ? 180 : 0)
    : CORNER_ROTATION[position];
  const toggleAutoplay = useGameStore((s) => s.toggleAutoplay);
  const phase = useGameStore((s) => s.phase);
  const t = useTranslation();
  const [showDialog, setShowDialog] = useState(false);

  const totalProgress = player.pieces.reduce((sum, p) => sum + pieceProgress(p), 0);
  const maxTotal = MAX_STEPS_PER_PIECE * player.piecesPerPlayer;
  const percent = Math.round((totalProgress / maxTotal) * 100);

  // Autoplay is on if the player was originally human but now has AI set
  // We detect this by checking isAI + aiDifficulty === 'average' (autoplay uses average)
  const isAutoplay = player.isAI && player.aiDifficulty === 'average';

  function handleClick() {
    if (phase !== 'playing') return;
    setShowDialog(true);
  }

  function handleToggle() {
    toggleAutoplay(playerIndex);
    setShowDialog(false);
  }

  return (
    <div
      className={`player-hud player-hud--${position} ${isActive ? 'player-hud--active' : ''} ${duel ? 'player-hud--duel' : ''}`}
      style={{
        '--hud-color': `var(--color-${player.color})`,
        '--hud-glow': `var(--color-${player.color}-glow)`,
      } as React.CSSProperties}
    >
      <div
        className="hud-inner"
        style={{ transform: `rotate(${rotation}deg)`, cursor: phase === 'playing' ? 'pointer' : 'default' }}
        onClick={handleClick}
      >
        <div
          className="hud-avatar"
          style={{ backgroundColor: `var(--color-${player.color})` }}
        >
          {player.name.charAt(0).toUpperCase()}
        </div>
        <div className="hud-info">
          <div className="hud-name">
            {player.name}
            {isAutoplay && <span className="hud-auto-badge">AUTO</span>}
          </div>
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

      {showDialog && (
        <>
          <div className="hud-dialog-backdrop" onClick={() => setShowDialog(false)} />
          <div className="hud-dialog" style={{ transform: `rotate(${rotation}deg)` }}>
            <div className="hud-dialog-title">{player.name}</div>
            <button className="hud-dialog-btn" onClick={handleToggle}>
              {isAutoplay ? t.off : t.on} Autoplay
            </button>
            <button className="hud-dialog-close" onClick={() => setShowDialog(false)}>
              &times;
            </button>
          </div>
        </>
      )}
    </div>
  );
}
