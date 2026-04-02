import { createUseTranslation } from '@gr8rs/shared';
import { translations } from './translations';
import type { TranslationStrings } from './translations';
import { useGameStore } from '../state/gameState';

export const useTranslation: () => TranslationStrings = createUseTranslation(
  () => useGameStore((s) => s.settings.language),
  translations,
);
