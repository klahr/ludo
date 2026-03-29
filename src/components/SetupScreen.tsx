import { useState } from 'react';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { AVAILABLE_COLORS } from '../constants/board';
import { languageFlags, languageNames } from '../i18n/translations';
import type { PlayerColor, Language } from '../types/game';
import './SetupScreen.css';

interface PlayerSetup {
  color: PlayerColor;
  name: string;
}

const ALL_LANGUAGES: Language[] = ['en', 'sv', 'es', 'de', 'fr'];

export function SetupScreen() {
  const t = useTranslation();
  const startGame = useGameStore((s) => s.startGame);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const [players, setPlayers] = useState<PlayerSetup[]>([
    { color: 'red', name: '' },
    { color: 'blue', name: '' },
  ]);

  const usedColors = players.map((p) => p.color);
  const availableColors = AVAILABLE_COLORS.filter((c) => !usedColors.includes(c));

  function addPlayer() {
    if (players.length >= 4 || availableColors.length === 0) return;
    setPlayers([...players, { color: availableColors[0], name: '' }]);
  }

  function removePlayer(index: number) {
    if (players.length <= 2) return;
    setPlayers(players.filter((_, i) => i !== index));
  }

  function updatePlayer(index: number, updates: Partial<PlayerSetup>) {
    setPlayers(players.map((p, i) => (i === index ? { ...p, ...updates } : p)));
  }

  function handleStart() {
    const configured = players.map((p, i) => ({
      color: p.color,
      name: p.name.trim() || `${t[p.color]} ${i + 1}`,
    }));
    startGame(configured);
  }

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <h1 className="setup-title">{t.gameTitle}</h1>

        <div className="language-bar">
          {ALL_LANGUAGES.map((lang) => (
            <button
              key={lang}
              className={`lang-btn ${settings.language === lang ? 'active' : ''}`}
              onClick={() => updateSettings({ language: lang })}
              title={languageNames[lang]}
            >
              <span className="flag">{languageFlags[lang]}</span>
            </button>
          ))}
        </div>

        <h2 className="setup-subtitle">{t.selectPlayers}</h2>

        <div className="player-list">
          {players.map((player, index) => (
            <div key={index} className="player-row">
              <div
                className="color-swatch"
                style={{ backgroundColor: `var(--color-${player.color})` }}
              />

              <select
                className="color-select"
                value={player.color}
                onChange={(e) =>
                  updatePlayer(index, { color: e.target.value as PlayerColor })
                }
              >
                <option value={player.color}>{t[player.color]}</option>
                {availableColors.map((c) => (
                  <option key={c} value={c}>
                    {t[c]}
                  </option>
                ))}
              </select>

              <input
                className="name-input"
                type="text"
                placeholder={`${t.playerName} ${index + 1}`}
                value={player.name}
                onChange={(e) => updatePlayer(index, { name: e.target.value })}
                maxLength={16}
              />

              {players.length > 2 && (
                <button
                  className="remove-btn"
                  onClick={() => removePlayer(index)}
                  title={t.removePlayer}
                >
                  &times;
                </button>
              )}
            </div>
          ))}
        </div>

        {players.length < 4 && (
          <button className="add-btn" onClick={addPlayer}>
            + {t.addPlayer}
          </button>
        )}

        <button className="start-btn" onClick={handleStart}>
          {t.startGame}
        </button>
      </div>
    </div>
  );
}
