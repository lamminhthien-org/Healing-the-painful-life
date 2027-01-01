import React from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

export const MOOD_OPTIONS = [
  { id: 'auto', emoji: '✨', labelKey: 'moodAuto' },
  { id: 'calm', emoji: '😌', labelKey: 'moodCalm' },
  { id: 'happy', emoji: '😊', labelKey: 'moodHappy' },
  { id: 'sad', emoji: '😔', labelKey: 'moodSad' },
  { id: 'angry', emoji: '😠', labelKey: 'moodAngry' },
  { id: 'crying', emoji: '😢', labelKey: 'moodCrying' },
];

export function MoodPanel() {
  const moodMode = useGameStore((s) => s.moodMode);
  const moodReason = useGameStore((s) => s.moodReason);
  const actions = useGameStore((s) => s.actions);
  const { dict, t } = useI18n();

  const resolvedReason =
    moodReason && dict.moodReason?.[moodReason]
      ? dict.moodReason[moodReason]
      : moodReason;

  return (
    <PanelShell
      id="panel-mood"
      panelKey="mood"
      title={t('moodTitle')}
      ariaLabel={t('moodAria')}
      className="panel-mood"
    >
      <p className="mood-reason">{resolvedReason}</p>
      <div
        className="mood-grid"
        role="group"
        aria-label={t('moodNavAria')}
      >
        {MOOD_OPTIONS.map((item) => {
          const active = moodMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-mood-btn={item.id}
              aria-pressed={active}
              onClick={() => actions.setMoodMode?.(item.id)}
              className={cn('mood-btn', active && 'is-active')}
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span>{t(item.labelKey)}</span>
            </button>
          );
        })}
      </div>
      <p className="panel-note">{t('moodNote')}</p>
    </PanelShell>
  );
}
