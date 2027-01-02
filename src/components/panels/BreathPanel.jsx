import React, { useRef, useState } from 'react';
import { Bell, BellOff, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';
import { GroundingSection } from './GroundingSection.jsx';

const PATTERNS = ['4-7-8', '4-4-6', '4-6'];
const TABS = ['rhythm', 'grounding'];

export function BreathPanel() {
  const breathPattern = useGameStore((s) => s.breathPattern);
  const breathRunning = useGameStore((s) => s.breathRunning);
  const breathPhaseKey = useGameStore((s) => s.breathPhaseKey);
  const breathPhaseSecs = useGameStore((s) => s.breathPhaseSecs);
  const breathCount = useGameStore((s) => s.breathCount);
  const breathScale = useGameStore((s) => s.breathScale);
  const breathSoundEnabled = useGameStore((s) => s.breathSoundEnabled);
  const breathCycles = useGameStore((s) => s.breathCycles);
  const breathAffirmation = useGameStore((s) => s.breathAffirmation);
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();
  const [tab, setTab] = useState('rhythm');
  const tabRefs = useRef({});

  const desc =
    breathPattern === '4-7-8'
      ? t('breathDesc478')
      : breathPattern === '4-4-6'
        ? t('breathDesc446')
        : t('breathDesc46');
  const transitionSecs = breathRunning ? Math.max(0.5, breathPhaseSecs || 4) : 0.5;
  const cyclesText = breathCycles > 0
    ? t('breathCyclesWarm').replace('{n}', String(breathCycles))
    : '';

  function handleTabKeyDown(e, currentIdx) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextTab = TABS[(currentIdx + delta + TABS.length) % TABS.length];
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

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
          ref={(el) => { tabRefs.current.rhythm = el; }}
          id="breath-tab-rhythm"
          type="button"
          role="tab"
          aria-selected={tab === 'rhythm'}
          aria-controls="breath-tabpanel-rhythm"
          tabIndex={tab === 'rhythm' ? 0 : -1}
          onClick={() => setTab('rhythm')}
          onKeyDown={(e) => handleTabKeyDown(e, 0)}
          className={cn('breath-tab', tab === 'rhythm' && 'is-active')}
        >
          {t('breathTabRhythm')}
        </button>
        <button
          ref={(el) => { tabRefs.current.grounding = el; }}
          id="breath-tab-grounding"
          type="button"
          role="tab"
          aria-selected={tab === 'grounding'}
          aria-controls="breath-tabpanel-grounding"
          tabIndex={tab === 'grounding' ? 0 : -1}
          onClick={() => setTab('grounding')}
          onKeyDown={(e) => handleTabKeyDown(e, 1)}
          className={cn('breath-tab', tab === 'grounding' && 'is-active')}
        >
          {t('breathTabGround')}
        </button>
      </div>

      {tab === 'grounding' ? (
        <div
          id="breath-tabpanel-grounding"
          role="tabpanel"
          aria-labelledby="breath-tab-grounding"
        >
          <GroundingSection onSoften={() => actions.softenScene?.()} />
        </div>
      ) : (
        <div
          id="breath-tabpanel-rhythm"
          role="tabpanel"
          aria-labelledby="breath-tab-rhythm"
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
            <div
              className={cn(
                'breath-halo',
                breathRunning && 'is-active',
                reducedMotion && 'is-reduced-motion'
              )}
              style={
                reducedMotion
                  ? { opacity: breathRunning ? 0.55 : 0.25 }
                  : {
                      transform: `scale(${breathRunning ? breathScale * 1.12 : 1})`,
                      transitionDuration: `${transitionSecs}s`,
                    }
              }
              aria-hidden="true"
            />
            <div
              id="breath-orb"
              className={cn('breath-orb', reducedMotion && 'is-reduced-motion')}
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `scale(${breathScale})`,
                      transitionDuration: `${transitionSecs}s`,
                    }
              }
            >
              <span id="breath-phase" className="breath-phase">
                {t(breathPhaseKey || 'breathReady')}
              </span>
              <span id="breath-count" className="breath-count">
                {breathCount}
              </span>
            </div>
          </div>

          {cyclesText && (
            <p className="breath-cycle-meta">{cyclesText}</p>
          )}

          {!breathRunning && breathAffirmation && (
            <p className="breath-affirmation" role="status" aria-live="polite">
              {breathAffirmation}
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
        </div>
      )}
    </PanelShell>
  );
}
