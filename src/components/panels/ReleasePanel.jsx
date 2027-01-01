import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

export function ReleasePanel() {
  const activePanel = useGameStore((s) => s.activePanel);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (activePanel === 'release') {
      const id = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [activePanel]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    actions.submitRelease?.(trimmed);
    setText('');
    setStatus(t('releaseSent'));

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus(''), 3400);
  }

  return (
    <PanelShell
      id="panel-release"
      panelKey="release"
      title={t('releaseTitle')}
      ariaLabel={t('releaseAria')}
      className="panel-release"
    >
      <p className="panel-desc">{t('releaseDesc')}</p>
      <form id="release-form" onSubmit={handleSubmit}>
        <textarea
          ref={inputRef}
          id="release-input"
          rows={3}
          maxLength={280}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('releasePlaceholder')}
          aria-label={t('releaseInputAria')}
        />
        <div className="panel-actions">
          <span id="release-status" className="release-status" role="status" aria-live="polite">
            {status}
          </span>
          <button type="submit" className="primary-btn">
            {t('releaseSubmit')}
          </button>
        </div>
      </form>
      <p className="panel-note">{t('releasePrivacy')}</p>
    </PanelShell>
  );
}
