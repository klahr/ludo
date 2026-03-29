import { useGameStore } from '../state/gameState';
import { translations } from './translations';
import type { TranslationStrings } from './translations';

/** Returns the current translation strings based on the active language setting */
export function useTranslation(): TranslationStrings {
  const language = useGameStore((s) => s.settings.language);
  return translations[language];
}
