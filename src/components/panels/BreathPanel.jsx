import React, { useState } from 'react';
import { Bell, BellOff, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';
import { GroundingSection } from './GroundingSection.jsx';

const PATTERNS = ['4-7-8', '4-4-6', '4-6'];

export function BreathPanel() {
  const breathPattern = useGameStore((s) => s.breathPattern);
  const breathRunning = useGameStore((s) => s.breathRunning);
  const breathPhaseKey = useGameStore((s) => s.breathPhaseKey);
  const breathPhaseSecs = useGameStore((s) => s.breathPhaseSecs);
  const breathCount = useGameStore((s) => s.breathCount);
  const breathScale = useGameStore((s) => s.breathScale);
  const breathSoundEnabled = useGameStore((s) => s.breathSoundEnabled);
  const breathCycles = useGameStore((s) => s.breathCycles);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();
  const [tab, setTab] = useState('rhythm');

  const desc =
    breathPattern === '4-7-8'
      ? t('breathDesc478')
      : breathPattern === '4-4-6'
        ? t('breathDesc446')
        : t('breathDesc46');
  const transitionSecs = breathRunning ? Math.max(0.5, breathPhaseSecs || 4) : 0.5;

  return (
    <PanelShell
      id="panel-breath"
      panelKey="breath"
      title={t('breathTitle')}
      ariaLabel={t('breathAria')}
      className="panel-breath"
    >
      <div className="breath-tabs" role="tablist" aria-label={t('breathAria')}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'rhythm'}
          onClick={() => setTab('rhythm')}
          className={cn('breath-tab', tab === 'rhythm' && 'is-active')}
        >
          {t('breathTabRhythm')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'grounding'}
          onClick={() => setTab('grounding')}
          className={cn('breath-tab', tab === 'grounding' && 'is-active')}
        >
          {t('breathTabGround')}
        </button>
      </div>

      {tab === 'grounding' ? (
        <GroundingSection onSoften={() => actions.softenScene?.()} />
      ) : (
        <>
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
            <div
              className={cn('breath-halo', breathRunning && 'is-active')}
              style={{
                transform: `scale(${breathRunning ? breathScale * 1.12 : 1})`,
                transitionDuration: `${transitionSecs}s`,
              }}
              aria-hidden="true"
            />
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

          {breathCycles > 0 && (
            <p className="breath-cycle-meta">
              {t('breathCycleLabel')}: <strong>{breathCycles}</strong>
            </p>
          )}

          <div className="breath-tools">
            <button
              type="button"
              aria-pressed={breathSoundEnabled}
              onClick={() => actions.toggleBreathSound?.()}
              className={cn('breath-chip-btn inline-flex items-center gap-1.5', breathSoundEnabled && 'is-active')}
            >
              {breathSoundEnabled ? (
                <Bell className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <BellOff className="h-3.5 w-3.5" strokeWidth={2} />
              )}
              <span>{t(breathSoundEnabled ? 'breathSoundOn' : 'breathSoundOff')}</span>
            </button>

            <button
              type="button"
              onClick={() => actions.softenScene?.()}
              className="breath-chip-btn inline-flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{t('breathSoftenBtn')}</span>
            </button>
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
        </>
      )}
    </PanelShell>
  );
}
