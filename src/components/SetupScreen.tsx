import { useState } from 'react';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { AVAILABLE_COLORS, DUEL_AVAILABLE_COLORS } from '../constants/board';
import { languageFlags, languageNames } from '../i18n/translations';
import type { PlayerColor, Language, AIDifficulty, GameMode } from '../types/game';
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

const AI_PROFILES: Record<AIName, { name: string; difficulty: AIDifficulty }> = {
  knutlennart: { name: 'Knutlennart', difficulty: 'expert' },
  gretalina:   { name: 'Gretalina',   difficulty: 'expert' },
  perfred:     { name: 'Perfred',     difficulty: 'expert' },
  evalouise:   { name: 'Evalouise',   difficulty: 'average' },
  bojons:      { name: 'Bojöns',      difficulty: 'average' },
  mialinn:     { name: 'Mialinn',     difficulty: 'average' },
  idamy:       { name: 'Idamy',       difficulty: 'bad' },
  kimbo:       { name: 'Kimbo',       difficulty: 'bad' },
  lenafia:     { name: 'Lenafia',     difficulty: 'bad' },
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
  const saveSetup = useGameStore((s) => s.saveSetup);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const allHighscores = useGameStore((s) => s.highscores);
  const lastSetup = useGameStore((s) => s.lastSetup);

  const [gameMode, setGameMode] = useState<GameMode>(lastSetup?.gameMode ?? 'classic');
  const [players, setPlayers] = useState<PlayerSetup[]>(
    lastSetup?.players?.map((p) => ({
      color: p.color as PlayerColor,
      name: p.name,
      type: p.type as PlayerType,
    })) ?? [
      { color: 'red', name: '', type: 'human' },
      { color: 'blue', name: '', type: 'human' },
    ],
  );
  const [piecesPerPlayer, setPiecesPerPlayer] = useState(lastSetup?.piecesPerPlayer ?? 4);
  const [quickStart, setQuickStart] = useState(lastSetup?.quickStart ?? false);

  const isDuel = gameMode === 'duel';
  const colorPool = isDuel ? DUEL_AVAILABLE_COLORS : AVAILABLE_COLORS;
  const usedColors = players.map((p) => p.color);
  const availableColors = colorPool.filter((c) => !usedColors.includes(c));

  function switchMode(mode: GameMode) {
    setGameMode(mode);
    if (mode === 'duel') {
      setPlayers([
        { color: 'red', name: '', type: 'human' },
        { color: 'green', name: '', type: 'human' },
      ]);
    } else {
      setPlayers([
        { color: 'red', name: '', type: 'human' },
        { color: 'blue', name: '', type: 'human' },
      ]);
    }
  }

  function addPlayer() {
    if (isDuel) return;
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
    saveSetup({
      gameMode,
      piecesPerPlayer,
      quickStart,
      players: players.map((p) => ({ color: p.color, name: p.name, type: p.type })),
    });
    startGame(configured, piecesPerPlayer, gameMode, quickStart);
  }

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <h1 className="setup-title">{t.gameTitle}</h1>

        <div className="mode-selector">
          <button
            className={`mode-btn ${gameMode === 'classic' ? 'active' : ''}`}
            onClick={() => switchMode('classic')}
          >
            {t.modeClassic}
          </button>
          <button
            className={`mode-btn ${gameMode === 'duel' ? 'active' : ''}`}
            onClick={() => switchMode('duel')}
          >
            {t.modeDuel}
          </button>
        </div>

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
                    <option key={n} value={n}>{AI_PROFILES[n].name}</option>
                  ))}
                </optgroup>
                <optgroup label="★★">
                  {AI_NAMES.filter((n) => AI_PROFILES[n].difficulty === 'average').map((n) => (
                    <option key={n} value={n}>{AI_PROFILES[n].name}</option>
                  ))}
                </optgroup>
                <optgroup label="★">
                  {AI_NAMES.filter((n) => AI_PROFILES[n].difficulty === 'bad').map((n) => (
                    <option key={n} value={n}>{AI_PROFILES[n].name}</option>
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

        {!isDuel && players.length < 4 && (
          <button className="add-btn" onClick={addPlayer}>
            + {t.addPlayer}
          </button>
        )}

        <div className="pawns-selector">
          <label className="pawns-label">{t.pawnsPerPlayer}</label>
          <div className="pawns-options">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                className={`pawns-btn ${piecesPerPlayer === n ? 'active' : ''}`}
                onClick={() => setPiecesPerPlayer(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="pawns-selector">
          <label className="pawns-label">{t.quickStart}</label>
          <button
            className={`toggle ${quickStart ? 'toggle--on' : ''}`}
            onClick={() => setQuickStart(!quickStart)}
          >
            {quickStart ? t.on : t.off}
          </button>
        </div>

        <button className="start-btn" onClick={handleStart}>
          {t.startGame}
        </button>

        <div className="donate-wrapper">
          {/* @ts-expect-error Stripe web component */}
          <stripe-buy-button
            buy-button-id="buy_btn_1TGdw4J2tiNkkhn0XdI0jzd0"
            publishable-key="pk_live_51NyKuFJ2tiNkkhn0iHvdFGi21x3wg6lC7FJqZfyReNXgfTFTWVMeRCpHYsP4qtoQRwyNF7R23QMuJnSgRQMgsTHb001DGQqqV8"
          />
        </div>

        {(allHighscores[gameMode]?.length > 0) && (
          <div className="setup-highscores">
            <h3 className="setup-hs-title">{t.bestWins}</h3>
            {allHighscores[gameMode].slice(0, 5).map((hs, i) => (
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
