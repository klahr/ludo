import { useEffect } from 'react';
import { useGameStore } from './state/gameState';
import { useTranslation } from './i18n/useTranslation';
import { SetupScreen } from './components/SetupScreen';
import { GameBoard } from './components/GameBoard';
import { Menu } from './components/Menu';
import './App.css';

export function App() {
  const phase = useGameStore((s) => s.phase);
  const theme = useGameStore((s) => s.settings.theme);
  const winner = useGameStore((s) => s.winner);
  const players = useGameStore((s) => s.players);
  const resetGame = useGameStore((s) => s.resetGame);
  const t = useTranslation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const winnerPlayer = players.find((p) => p.color === winner);

  return (
    <div className="app">
      <Menu />

      {phase === 'setup' && <SetupScreen />}

      {(phase === 'playing' || phase === 'finished') && (
        <>
          <GameBoard />

          {phase === 'finished' && winnerPlayer && (
            <div className="winner-overlay">
              <div className="winner-card">
                <div
                  className="winner-avatar"
                  style={{ backgroundColor: `var(--color-${winnerPlayer.color})` }}
                >
                  {winnerPlayer.name.charAt(0).toUpperCase()}
                </div>
                <h2 className="winner-text">
                  {winnerPlayer.name} {t.playerWins}
                </h2>
                <button className="winner-btn" onClick={resetGame}>
                  {t.newGame}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
