import { useState, useCallback, useEffect } from 'react';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { languageFlags, languageNames } from '../i18n/translations';
import type { Language, ThemeName } from '../types/game';
import './Menu.css';

type MenuView = 'main' | 'settings' | 'about';

const ALL_LANGUAGES: Language[] = ['en', 'sv', 'es', 'de', 'fr'];
const ALL_THEMES: ThemeName[] = ['classic', 'dark', 'neon', 'space', 'unicorn'];

export function Menu() {
  const t = useTranslation();
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  }, []);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const resetGame = useGameStore((s) => s.resetGame);
  const cheatWin = useGameStore((s) => s.cheatWin);
  const players = useGameStore((s) => s.players);
  const gamePhase = useGameStore((s) => s.phase);

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<MenuView>('main');

  function handleReset() {
    if (window.confirm(t.resetConfirm)) {
      resetGame();
      setIsOpen(false);
    }
  }

  function close() {
    setIsOpen(false);
    setView('main');
  }

  const themeLabels: Record<ThemeName, string> = {
    classic: t.themeClassic,
    dark: t.themeDark,
    neon: t.themeNeon,
    space: t.themeSpace,
    unicorn: t.themeUnicorn,
  };

  return (
    <>
      <button
        className="hamburger-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t.menu}
      >
        <span className="hamburger-icon">
          <span />
          <span />
          <span />
        </span>
      </button>

      {isOpen && (
        <>
          <div className="menu-backdrop" onClick={close} />
          <div className="menu-panel">
            {view === 'main' && (
              <>
                <h2 className="menu-title">{t.menu}</h2>
                <button className="menu-item" onClick={toggleFullscreen}>
                  {isFullscreen ? t.exitFullscreen : t.fullscreen}
                </button>
                <button className="menu-item" onClick={() => setView('settings')}>
                  {t.settings}
                </button>
                <button className="menu-item" onClick={() => setView('about')}>
                  {t.about}
                </button>
                <button className="menu-item menu-item--danger" onClick={handleReset}>
                  {t.resetGame}
                </button>

                {gamePhase === 'playing' && (
                  <div className="cheat-section">
                    <div className="cheat-label">Cheat: Trigger Win</div>
                    <div className="cheat-buttons">
                      {players.map((p, i) => (
                        <button
                          key={p.color}
                          className="cheat-btn"
                          style={{ background: `var(--color-${p.color})` }}
                          onClick={() => { cheatWin(i); close(); }}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {view === 'settings' && (
              <>
                <button className="menu-back" onClick={() => setView('main')}>
                  &larr;
                </button>
                <h2 className="menu-title">{t.settings}</h2>

                {/* Language */}
                <div className="setting-group">
                  <label className="setting-label">{t.language}</label>
                  <div className="language-options">
                    {ALL_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        className={`lang-option ${settings.language === lang ? 'active' : ''}`}
                        onClick={() => updateSettings({ language: lang })}
                        title={languageNames[lang]}
                      >
                        <span className="flag">{languageFlags[lang]}</span>
                        <span className="lang-name">{languageNames[lang]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme */}
                <div className="setting-group">
                  <label className="setting-label">{t.theme}</label>
                  <div className="theme-options">
                    {ALL_THEMES.map((theme) => (
                      <button
                        key={theme}
                        className={`theme-option ${settings.theme === theme ? 'active' : ''}`}
                        onClick={() => updateSettings({ theme })}
                      >
                        {themeLabels[theme]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sound */}
                <div className="setting-group setting-row">
                  <label className="setting-label">{t.sound}</label>
                  <button
                    className={`toggle ${settings.soundEnabled ? 'toggle--on' : ''}`}
                    onClick={() =>
                      updateSettings({ soundEnabled: !settings.soundEnabled })
                    }
                  >
                    {settings.soundEnabled ? t.on : t.off}
                  </button>
                </div>

                {/* Animations */}
                <div className="setting-group setting-row">
                  <label className="setting-label">{t.animations}</label>
                  <button
                    className={`toggle ${settings.animationsEnabled ? 'toggle--on' : ''}`}
                    onClick={() =>
                      updateSettings({
                        animationsEnabled: !settings.animationsEnabled,
                      })
                    }
                  >
                    {settings.animationsEnabled ? t.on : t.off}
                  </button>
                </div>
              </>
            )}

            {view === 'about' && (
              <>
                <button className="menu-back" onClick={() => setView('main')}>
                  &larr;
                </button>
                <h2 className="menu-title">{t.aboutTitle}</h2>
                <p className="about-text">{t.aboutRules}</p>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
