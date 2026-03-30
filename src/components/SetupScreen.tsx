import { useState } from 'react';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { AVAILABLE_COLORS } from '../constants/board';
import { languageFlags, languageNames } from '../i18n/translations';
import type { PlayerColor, Language, AIDifficulty } from '../types/game';
import './SetupScreen.css';

type AIName =
  | 'knutlennart' | 'gretalina' | 'perfred'
  | 'evalouise' | 'bojons' | 'mialinn'
  | 'idamy' | 'kimbo' | 'lenafia';

type PlayerType = 'human' | AIName;

interface PlayerSetup {
  color: PlayerColor;
  name: string;
  type: PlayerType;
}

const AI_PROFILES: Record<AIName, { name: string; difficulty: AIDifficulty; label: string }> = {
  knutlennart: { name: 'Knutlennart', difficulty: 'expert', label: 'Knutlennart ★★★' },
  gretalina:   { name: 'Gretalina',   difficulty: 'expert', label: 'Gretalina ★★★' },
  perfred:     { name: 'Perfred',     difficulty: 'expert', label: 'Perfred ★★★' },
  evalouise:   { name: 'Evalouise',   difficulty: 'average', label: 'Evalouise ★★' },
  bojons:      { name: 'Bojöns',      difficulty: 'average', label: 'Bojöns ★★' },
  mialinn:     { name: 'Mialinn',     difficulty: 'average', label: 'Mialinn ★★' },
  idamy:       { name: 'Idamy',       difficulty: 'bad', label: 'Idamy ★' },
  kimbo:       { name: 'Kimbo',       difficulty: 'bad', label: 'Kimbo ★' },
  lenafia:     { name: 'Lenafia',     difficulty: 'bad', label: 'Lenafia ★' },
};

const AI_NAMES: AIName[] = [
  'knutlennart', 'gretalina', 'perfred',
  'evalouise', 'bojons', 'mialinn',
  'idamy', 'kimbo', 'lenafia',
];


const ALL_LANGUAGES: Language[] = ['en', 'sv', 'es', 'de', 'fr'];

export function SetupScreen() {
  const t = useTranslation();
  const startGame = useGameStore((s) => s.startGame);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const highscores = useGameStore((s) => s.highscores);

  const [players, setPlayers] = useState<PlayerSetup[]>([
    { color: 'red', name: '', type: 'human' },
    { color: 'blue', name: '', type: 'human' },
  ]);

  const usedColors = players.map((p) => p.color);
  const availableColors = AVAILABLE_COLORS.filter((c) => !usedColors.includes(c));

  function addPlayer() {
    if (players.length >= 4 || availableColors.length === 0) return;
    // Default new players to AI
    setPlayers([
      ...players,
      { color: availableColors[0], name: '', type: 'evalouise' },
    ]);
  }

  function removePlayer(index: number) {
    if (players.length <= 2) return;
    setPlayers(players.filter((_, i) => i !== index));
  }

  function updatePlayer(index: number, updates: Partial<PlayerSetup>) {
    setPlayers(
      players.map((p, i) => {
        if (i !== index) return p;
        const updated = { ...p, ...updates };
        // When switching to AI, auto-fill name
        if (updates.type && updates.type !== 'human') {
          updated.name = AI_PROFILES[updates.type as AIName].name;
        }
        // When switching to human, clear AI name
        if (updates.type === 'human' && p.type !== 'human') {
          updated.name = '';
        }
        return updated;
      }),
    );
  }

  function handleStart() {
    const configured = players.map((p, i) => {
      const isAI = p.type !== 'human';
      const profile = isAI ? AI_PROFILES[p.type as AIName] : null;
      return {
        color: p.color,
        name: p.name.trim() || (profile?.name ?? `${t[p.color]} ${i + 1}`),
        isAI,
        aiDifficulty: profile?.difficulty ?? null,
      };
    });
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

              <select
                className="type-select"
                value={player.type}
                onChange={(e) =>
                  updatePlayer(index, { type: e.target.value as PlayerType })
                }
              >
                <option value="human">{t.humanPlayer}</option>
                <optgroup label="★★★">
                  {AI_NAMES.filter((n) => AI_PROFILES[n].difficulty === 'expert').map((n) => (
                    <option key={n} value={n}>{AI_PROFILES[n].label}</option>
                  ))}
                </optgroup>
                <optgroup label="★★">
                  {AI_NAMES.filter((n) => AI_PROFILES[n].difficulty === 'average').map((n) => (
                    <option key={n} value={n}>{AI_PROFILES[n].label}</option>
                  ))}
                </optgroup>
                <optgroup label="★">
                  {AI_NAMES.filter((n) => AI_PROFILES[n].difficulty === 'bad').map((n) => (
                    <option key={n} value={n}>{AI_PROFILES[n].label}</option>
                  ))}
                </optgroup>
              </select>

              {player.type === 'human' ? (
                <input
                  className="name-input"
                  type="text"
                  placeholder={`${t.playerName} ${index + 1}`}
                  value={player.name}
                  onChange={(e) => updatePlayer(index, { name: e.target.value })}
                  maxLength={16}
                />
              ) : (
                <div className="ai-badge">
                  {AI_PROFILES[player.type as AIName].name}
                </div>
              )}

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

        {highscores.length > 0 && (
          <div className="setup-highscores">
            <h3 className="setup-hs-title">{t.bestWins}</h3>
            {highscores.slice(0, 5).map((hs, i) => (
              <div key={i} className="setup-hs-row">
                <span className="setup-hs-rank">#{i + 1}</span>
                <span
                  className="setup-hs-dot"
                  style={{ background: `var(--color-${hs.playerColor})` }}
                />
                <span className="setup-hs-name">{hs.playerName}</span>
                <span className="setup-hs-moves">{hs.moves}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
