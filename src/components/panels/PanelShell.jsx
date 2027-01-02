import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { I18N } from '../../data/i18n.js';
import { cn } from '../../lib/utils.js';

export function useI18n() {
  const lang = useGameStore((s) => s.lang);
  const dict = I18N[lang] || I18N.vi || {};
  const t = (key) => (dict && dict[key] !== undefined ? dict[key] : key);
  return { lang, dict, t };
}

export function PanelShell({
  id,
  panelKey,
  title,
  ariaLabel,
  badge,
  headerAction,
  headerClassName,
  className,
  children,
}) {
  const activePanel = useGameStore((s) => s.activePanel);
  const closePanel = useGameStore((s) => s.closePanel);
  const { t } = useI18n();
  const isOpen = activePanel === panelKey;
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    prevFocusRef.current = document.activeElement;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closePanel(panelKey);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      const prev = prevFocusRef.current;
      prevFocusRef.current = null;
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
        prev.focus();
      }
    };
  }, [isOpen, panelKey, closePanel]);

  if (!isOpen) return null;

  return (
    <section
      id={id}
      role="dialog"
      aria-modal="false"
      aria-label={ariaLabel || title}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'hud-panel fixed z-40 rounded-[20px] border border-[var(--hud-border)] bg-[var(--hud-bg-strong)] p-4 text-[var(--hud-text)] shadow-[var(--hud-shadow)] backdrop-blur-md',
        className
      )}
    >
      <div
        className={cn(
          'panel-header mb-3 flex items-center justify-between gap-2',
          headerClassName
        )}
      >
        {badge !== undefined ? (
          <div className="dock-popover-heading inline-flex items-center gap-[7px]">
            <h2 className="m-0 text-[0.96rem] font-semibold">{title}</h2>
            <span className="dock-count-badge">{badge}</span>
          </div>
        ) : (
          <h2 className="m-0 text-[0.96rem] font-semibold">{title}</h2>
        )}

        {headerAction || (
          <button
            type="button"
            className="panel-close grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[var(--hud-muted)] transition-colors hover:bg-black/10 hover:text-[var(--hud-text)]"
            aria-label={t('closeAria')}
            onClick={() => closePanel(panelKey)}
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
