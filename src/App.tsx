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
  const turnCount = useGameStore((s) => s.turnCount);
  const gameMode = useGameStore((s) => s.gameMode);
  const allHighscores = useGameStore((s) => s.highscores);
  const highscores = allHighscores[gameMode] || [];
  const resetGame = useGameStore((s) => s.resetGame);
  const t = useTranslation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const winnerPlayer = players.find((p) => p.color === winner);
  const isNewRecord =
    highscores.length > 0 && highscores[0].moves === turnCount && phase === 'finished';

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
                <div className="winner-moves">
                  {turnCount} {t.pieces === t.pieces ? 'moves' : 'moves'}
                  {isNewRecord && <span className="new-record">NEW RECORD!</span>}
                </div>

                {highscores.length > 0 && (
                  <div className="highscore-list">
                    <h3 className="highscore-title">{t.bestWins}</h3>
                    {highscores.slice(0, 5).map((hs, i) => (
                      <div key={i} className="highscore-row">
                        <span className="highscore-rank">#{i + 1}</span>
                        <span
                          className="highscore-dot"
                          style={{ background: `var(--color-${hs.playerColor})` }}
                        />
                        <span className="highscore-name">{hs.playerName}</span>
                        <span className="highscore-moves">{hs.moves}</span>
                      </div>
                    ))}
                  </div>
                )}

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
