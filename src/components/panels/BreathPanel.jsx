import React from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

const PATTERNS = ['4-4-6', '4-6'];

export function BreathPanel() {
  const breathPattern = useGameStore((s) => s.breathPattern);
  const breathRunning = useGameStore((s) => s.breathRunning);
  const breathPhaseKey = useGameStore((s) => s.breathPhaseKey);
  const breathCount = useGameStore((s) => s.breathCount);
  const breathScale = useGameStore((s) => s.breathScale);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  const desc = breathPattern === '4-4-6' ? t('breathDesc446') : t('breathDesc46');
  const transitionSecs = breathRunning
    ? breathPhaseKey === 'breathExhale'
      ? 6
      : 4
    : 0.5;

  return (
    <PanelShell
      id="panel-breath"
      panelKey="breath"
      title={t('breathTitle')}
      ariaLabel={t('breathAria')}
      className="panel-breath"
    >
      <div
        className="breath-patterns"
        role="group"
        aria-label={t('breathPatternsAria')}
      >
        {PATTERNS.map((pattern) => {
          const active = breathPattern === pattern;
          return (
            <button
              key={pattern}
              type="button"
              data-pattern={pattern}
              aria-pressed={active}
              onClick={() => actions.setBreathPattern?.(pattern)}
              className={cn('pattern-btn', active && 'is-active')}
            >
              {pattern}
            </button>
          );
        })}
      </div>

      <p id="breath-pattern-desc" className="breath-pattern-desc">
        {desc}
      </p>

      <div className="breath-stage">
        <div className="breath-halo" aria-hidden="true" />
        <div
          id="breath-orb"
          className="breath-orb"
          style={{
            transform: `scale(${breathScale})`,
            transitionDuration: `${transitionSecs}s`,
          }}
        >
          <span id="breath-phase" className="breath-phase">
            {t(breathPhaseKey || 'breathReady')}
          </span>
          <span id="breath-count" className="breath-count">
            {breathCount}
          </span>
        </div>
      </div>

      <div className="panel-actions">
        <button
          type="button"
          id="btn-breath-toggle"
          className="primary-btn"
          onClick={() => actions.toggleBreath?.()}
        >
          {breathRunning ? t('breathPause') : t('breathStart')}
        </button>
      </div>
    </PanelShell>
  );
}
