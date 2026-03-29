import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { getLegalMoves } from '../state/moves';
import './TurnIndicator.css';

export function TurnIndicator() {
  const t = useTranslation();
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const dice = useGameStore((s) => s.dice);
  const consecutiveSixes = useGameStore((s) => s.consecutiveSixes);
  const skipTurn = useGameStore((s) => s.skipTurn);

  const player = players[currentPlayerIndex];
  if (!player) return null;

  const hasNoMoves =
    dice.hasThrown &&
    dice.value !== null &&
    getLegalMoves(player, dice.value, players).length === 0;

  const allHome = player.pieces.every((p) => p.status === 'home');
  const needsSix = allHome && dice.hasThrown && dice.value !== 6;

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

      {needsSix && (
        <div className="turn-message">{t.rollSixToStart}</div>
      )}

      {hasNoMoves && (
        <div className="turn-message">
          {t.noMoves}
          <button className="skip-btn" onClick={skipTurn}>
            {t.skipTurn}
          </button>
        </div>
      )}
    </div>
  );
}
