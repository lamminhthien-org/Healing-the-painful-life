import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, ArrowUp } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { useI18n } from '../panels/PanelShell.jsx';

export function TouchControls() {
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();
  const [pressed, setPressed] = useState({
    left: false,
    right: false,
    rest: false,
    jump: false,
  });

  function makeHandlers(key) {
    const setKey = (isDown) => {
      setPressed((prev) =>
        prev[key] === isDown ? prev : { ...prev, [key]: isDown }
      );
      actions.setTouch?.(key, isDown);
    };

    return {
      onPointerDown: (e) => {
        e.preventDefault();
        setKey(true);
      },
      onPointerUp: () => setKey(false),
      onPointerLeave: () => setKey(false),
      onPointerCancel: () => setKey(false),
      onContextMenu: (e) => e.preventDefault(),
    };
  }

  return (
    <div className="touch-controls lg:hidden" aria-label={t('touchNavAria')}>
      <div className="touch-group">
        <button
          type="button"
          id="touch-left"
          aria-label={t('touchLeftAria')}
          aria-pressed={pressed.left}
          className={cn('touch-btn', pressed.left && 'is-pressed')}
          {...makeHandlers('left')}
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={2.4} />
        </button>
        <button
          type="button"
          id="touch-right"
          aria-label={t('touchRightAria')}
          aria-pressed={pressed.right}
          className={cn('touch-btn', pressed.right && 'is-pressed')}
          {...makeHandlers('right')}
        >
          <ChevronRight className="h-6 w-6" strokeWidth={2.4} />
        </button>
      </div>

      <div className="touch-group">
        <button
          type="button"
          id="touch-rest"
          aria-label={t('touchRestAria')}
          aria-pressed={pressed.rest}
          className={cn('touch-btn', pressed.rest && 'is-pressed')}
          {...makeHandlers('rest')}
        >
          <Moon className="h-5 w-5" strokeWidth={2.2} />
        </button>
        <button
          type="button"
          id="touch-jump"
          aria-label={t('touchJumpAria')}
          aria-pressed={pressed.jump}
          className={cn('touch-btn', pressed.jump && 'is-pressed')}
          {...makeHandlers('jump')}
        >
          <ArrowUp className="h-5 w-5" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
