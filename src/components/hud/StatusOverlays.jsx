import React from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { useI18n } from '../panels/PanelShell.jsx';

export function StatusOverlays() {
  const keyHintHidden = useGameStore((s) => s.keyHintHidden);
  const toastText = useGameStore((s) => s.toastText);
  const toastVisible = useGameStore((s) => s.toastVisible);
  const { t } = useI18n();

  return (
    <>
      <div
        className={cn('key-hint', keyHintHidden && 'is-hidden')}
        id="key-hint"
        aria-hidden="true"
      >
        {t('keyHint')}
      </div>

      {toastVisible && toastText && (
        <div
          className="scene-toast"
          id="scene-toast"
          role="status"
          aria-live="polite"
        >
          {toastText}
        </div>
      )}
    </>
  );
}
