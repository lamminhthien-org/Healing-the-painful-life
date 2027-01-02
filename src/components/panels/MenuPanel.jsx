import React, { useEffect, useState } from 'react';
import {
  Wind,
  BookOpen,
  Send,
  SunMedium,
  MessageSquareText,
  Maximize2,
  Minimize2,
  RotateCcw,
  Info,
  Languages,
  Compass,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { forceReloadAndResetCache } from '../../lib/cacheReset.js';
import {
  getFullscreenElement,
  isFullscreenSupported,
  subscribeFullscreenChange,
  toggleFullscreen,
} from '../../lib/fullscreen.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

export function MenuPanel() {
  const soft = useGameStore((s) => s.soft);
  const textBoxes = useGameStore((s) => s.textBoxes);
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const actions = useGameStore((s) => s.actions);
  const { lang, t } = useI18n();
  const [isReloading, setIsReloading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(getFullscreenElement()));
  const fullscreenSupported = isFullscreenSupported();

  useEffect(() => {
    return subscribeFullscreenChange(() => {
      setIsFullscreen(Boolean(getFullscreenElement()));
    });
  }, []);

  const handleToggleFullscreen = async () => {
    if (!fullscreenSupported) return;
    const next = await toggleFullscreen();
    setIsFullscreen(next);
  };

  const handleForceReload = () => {
    if (isReloading) return;
    setIsReloading(true);
    forceReloadAndResetCache();
  };

  return (
    <PanelShell
      id="panel-menu"
      panelKey="menu"
      title={t('menuAria')}
      ariaLabel={t('menuAria')}
      className="panel-menu w-[min(268px,calc(100vw-24px))] p-3"
    >
      <div className="menu-grid grid grid-cols-2 gap-2">
        <button
          type="button"
          id="btn-breath"
          aria-expanded={activePanel === 'breath'}
          aria-controls="panel-breath"
          onClick={() => setActivePanel('breath')}
          className="menu-tile"
        >
          <Wind className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
          <span>{t('breathe')}</span>
        </button>

        <button
          type="button"
          id="btn-story"
          aria-expanded={activePanel === 'story'}
          aria-controls="panel-story"
          onClick={() => setActivePanel('story')}
          className="menu-tile"
        >
          <BookOpen className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
          <span>{t('story')}</span>
        </button>

        <button
          type="button"
          id="btn-release"
          aria-expanded={activePanel === 'release'}
          aria-controls="panel-release"
          onClick={() => setActivePanel('release')}
          className="menu-tile"
        >
          <Send className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
          <span>{t('letGo')}</span>
        </button>

        <button
          type="button"
          id="btn-soft"
          aria-pressed={soft}
          title={t('dimTitle')}
          onClick={() => actions.toggleSoft?.()}
          className={cn('menu-tile', soft && 'is-active')}
        >
          <SunMedium className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
          <span>{t('dim')}</span>
        </button>

        <button
          type="button"
          id="btn-text-boxes"
          aria-pressed={textBoxes}
          title={t('textBoxesTitle')}
          onClick={() => actions.toggleTextBoxes?.()}
          className={cn('menu-tile menu-tile--wide', textBoxes && 'is-active')}
        >
          <span className="menu-tile-main inline-flex items-center gap-2">
            <MessageSquareText className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
            <span>{t('textBoxes')}</span>
          </span>
          <span id="text-boxes-state" className="menu-tile-state">
            {t(textBoxes ? 'textBoxesOn' : 'textBoxesOff')}
          </span>
        </button>

        <button
          type="button"
          id="btn-fullscreen"
          aria-pressed={isFullscreen}
          disabled={!fullscreenSupported}
          title={
            !fullscreenSupported
              ? t('fullscreenUnsupported')
              : t(isFullscreen ? 'fullscreenExit' : 'fullscreenEnter')
          }
          onClick={handleToggleFullscreen}
          className={cn(
            'menu-tile menu-tile--wide disabled:opacity-50 disabled:cursor-not-allowed',
            isFullscreen && 'is-active'
          )}
        >
          <span className="menu-tile-main inline-flex items-center gap-2">
            {isFullscreen ? (
              <Minimize2 className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
            ) : (
              <Maximize2 className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
            )}
            <span>{t('fullscreen')}</span>
          </span>
          <span id="fullscreen-state" className="menu-tile-state">
            {t(isFullscreen ? 'textBoxesOn' : 'textBoxesOff')}
          </span>
        </button>

        <button
          type="button"
          id="btn-force-reload"
          disabled={isReloading}
          title={t('forceReloadTitle')}
          onClick={handleForceReload}
          className="menu-tile menu-tile--wide disabled:opacity-60"
        >
          <span className="menu-tile-main inline-flex items-center gap-2">
            <RotateCcw
              className={cn('ui-icon h-[18px] w-[18px]', isReloading && 'animate-spin')}
              strokeWidth={1.85}
            />
            <span>{t(isReloading ? 'forceReloading' : 'forceReload')}</span>
          </span>
        </button>
      </div>

      <div className="menu-footer mt-2.5 flex items-center justify-between gap-2 border-t border-black/10 pt-2.5">
        <button
          type="button"
          id="btn-support"
          aria-expanded={activePanel === 'support'}
          aria-controls="panel-support"
          onClick={() => setActivePanel('support')}
          className="menu-sub-btn"
        >
          <Info className="h-3.5 w-3.5" strokeWidth={2} />
          <span>{t('supportShort')}</span>
        </button>

        <button
          type="button"
          id="btn-lang"
          aria-label="Language"
          onClick={() => actions.toggleLang?.()}
          className="menu-sub-btn"
        >
          <Languages className="h-3.5 w-3.5" strokeWidth={2} />
          <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
        </button>
      </div>
      <div className="mt-2 flex justify-center">
        <a
          id="btn-secret-rpg"
          href="./game.html"
          title={t('secretRealmTitle')}
          className="menu-sub-btn w-full no-underline opacity-75 transition-opacity hover:opacity-100"
        >
          <Compass className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>{t('secretRealm')}</span>
        </a>
      </div>
      <p className="panel-credit">
        {lang === 'vi' ? 'Cây thông: ' : 'Pine tree: '}
        <a href="https://vinish.dev/free-2d-game-assets/platformer-decor" target="_blank" rel="noopener noreferrer">vinish.dev</a>
        {' · '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
        {lang === 'vi' ? ' (thu phóng, đổi màu)' : ' (scaled, tinted)'}
      </p>
    </PanelShell>
  );
}
