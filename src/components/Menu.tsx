import { useState, useCallback, useEffect } from 'react';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { languageFlags, languageNames } from '../i18n/translations';
import type { Language, ThemeName } from '../types/game';
import './Menu.css';

const ALL_LANGUAGES: Language[] = ['en', 'sv', 'es', 'de', 'fr'];
const ALL_THEMES: ThemeName[] = ['classic', 'dark', 'neon'];

export function Menu() {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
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

  const themeLabels: Record<ThemeName, string> = {
    classic: t.themeClassic,
    dark: t.themeDark,
    neon: t.themeNeon,
  };

  function handleReset() {
    if (window.confirm(t.resetConfirm)) {
      resetGame();
      setOpen(false);
    }
  }

  return (
    <>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={t.menu}>
        <span className="menu-bar" />
        <span className="menu-bar" />
        <span className="menu-bar" />
      </button>

      {open && (
        <div className="menu-overlay" onClick={() => setOpen(false)}>
          <div className="menu-panel" onClick={(e) => e.stopPropagation()}>
            <h2 className="menu-title">{t.settings}</h2>

            <div className="menu-section">
              <label className="menu-label">{t.language}</label>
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

            <div className="menu-section">
              <label className="menu-label">{t.theme}</label>
              <div className="theme-options">
                {ALL_THEMES.map((theme) => (
                  <button
                    key={theme}
                    className={`theme-btn ${settings.theme === theme ? 'active' : ''}`}
                    onClick={() => updateSettings({ theme })}
                  >
                    {themeLabels[theme]}
                  </button>
                ))}
              </div>
            </div>

            <button className="menu-action" onClick={toggleFullscreen}>
              {isFullscreen ? t.exitFullscreen : t.fullscreen}
            </button>

            <button className="menu-action menu-action--danger" onClick={handleReset}>
              {t.resetGame}
            </button>

            <div className="menu-about">
              <p className="menu-about-text">{t.aboutRules}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
