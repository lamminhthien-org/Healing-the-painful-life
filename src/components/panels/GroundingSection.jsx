import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { useI18n } from './PanelShell.jsx';

export function GroundingSection({ onSoften }) {
  const { dict, t } = useI18n();
  const steps = dict.groundingSteps || [];
  const stepIdx = useGameStore((s) => s.groundingStep || 0);
  const setStatePatch = useGameStore((s) => s.setStatePatch);

  if (!steps.length) return null;

  const safeIdx = Math.max(0, Math.min(stepIdx, steps.length));
  const isDone = safeIdx >= steps.length;
  const activeStep = steps[Math.min(safeIdx, steps.length - 1)];

  const setStepIdx = (next) => {
    setStatePatch({ groundingStep: Math.max(0, Math.min(steps.length, next)) });
  };

  return (
    <div className="grounding-wrap">
      <p className="breath-pattern-desc grounding-intro">{t('groundingIntro')}</p>

      <div className="grounding-dots" aria-hidden="true">
        {steps.map((step, idx) => (
          <span
            key={step.count}
            className={cn(
              'grounding-dot',
              idx < safeIdx && 'is-done',
              idx === safeIdx && !isDone && 'is-active'
            )}
          />
        ))}
      </div>

      {isDone ? (
        <div className="grounding-card grounding-card--done">
          <div className="grounding-done-badge" aria-hidden="true">
            <Check className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <h3 className="grounding-heading">{t('groundingDoneTitle')}</h3>
          <p className="grounding-prompt">{t('groundingDoneDesc')}</p>
        </div>
      ) : (
        <div className="grounding-card">
          <div className="grounding-count-row">
            <span className="grounding-count">{activeStep.count}</span>
            <span className="grounding-label">{activeStep.label}</span>
          </div>
          <p className="grounding-prompt">{activeStep.prompt}</p>
        </div>
      )}

      <div className="grounding-actions">
        {isDone ? (
          <button
            type="button"
            className="primary-btn inline-flex items-center gap-1.5"
            onClick={() => setStepIdx(0)}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.1} />
            <span>{t('groundingRestart')}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              className="secondary-btn"
              disabled={safeIdx === 0}
              onClick={() => setStepIdx(safeIdx - 1)}
            >
              {t('groundingPrev')}
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={() => setStepIdx(safeIdx + 1)}
            >
              {t('groundingNext')}
            </button>
          </>
        )}
      </div>

      {onSoften && (
        <div className="grounding-soften-row">
          <button
            type="button"
            className="breath-chip-btn"
            onClick={onSoften}
          >
            {t('breathSoftenBtn')}
          </button>
        </div>
      )}
    </div>
  );
}
