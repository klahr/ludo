import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import { Menu as SharedMenu } from '@gr8rs/shared';
import type { MenuAction } from '@gr8rs/shared';

export function Menu() {
  const t = useTranslation();
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const resetGame = useGameStore((s) => s.resetGame);

  const actions: MenuAction[] = [
    {
      label: t.resetGame,
      onClick: () => { if (window.confirm(t.resetConfirm)) resetGame(); },
      danger: true,
    },
  ];

  return (
    <SharedMenu
      theme={settings.theme}
      language={settings.language}
      onThemeChange={(theme) => updateSettings({ theme })}
      onLanguageChange={(language) => updateSettings({ language })}
      t={t}
      actions={actions}
      aboutText={t.aboutRules}
    />
  );
}
