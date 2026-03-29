import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import './TurnIndicator.css';

export function TurnIndicator() {
  const t = useTranslation();
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const consecutiveSixes = useGameStore((s) => s.consecutiveSixes);

  const player = players[currentPlayerIndex];
  if (!player) return null;

  return (
    <div className="turn-indicator">
      <div
        className="turn-badge"
        style={{
          '--turn-color': `var(--color-${player.color})`,
        } as React.CSSProperties}
      >
        <span className="turn-dot" />
        <span className="turn-name">{player.name}{t.yourTurn}</span>
      </div>

      {consecutiveSixes >= 3 && (
        <div className="turn-message turn-message--penalty">
          {t.consecutiveSixesPenalty}
        </div>
      )}
    </div>
  );
}
