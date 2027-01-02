import React from 'react';
import {
  Sunrise,
  Sunset,
  Moon,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Wind,
  Sparkles,
  MoreHorizontal,
  Github,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { useI18n } from '../panels/PanelShell.jsx';
import { MOOD_OPTIONS } from '../panels/MoodPanel.jsx';

const TIME_OPTIONS = [
  { id: 'dawn', labelKey: 'timeDawn', Icon: Sunrise },
  { id: 'sunset', labelKey: 'timeSunset', Icon: Sunset },
  { id: 'night', labelKey: 'timeNight', Icon: Moon },
];

export function TopHud() {
  const time = useGameStore((s) => s.time);
  const autoWalk = useGameStore((s) => s.autoWalk);
  const muted = useGameStore((s) => s.muted);
  const trackTitle = useGameStore((s) => s.trackTitle);
  const breathRunning = useGameStore((s) => s.breathRunning);
  const currentEmotion = useGameStore((s) => s.currentEmotion);
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  const moodMeta =
    MOOD_OPTIONS.find((m) => m.id === currentEmotion) || MOOD_OPTIONS[1];

  return (
    <header className="hud-top">
      <div className="hud-group hud-left">
        <div className="brand-pill">
          <img
            src="./assets/icon.svg"
            alt=""
            className="brand-icon"
            width={22}
            height={22}
          />
          <span className="brand-name">{t('brand')}</span>
        </div>

        <nav className="time-pills" aria-label={t('timeNavAria')}>
          {TIME_OPTIONS.map(({ id, labelKey, Icon }) => {
            const active = time === id;
            const label = t(labelKey);
            return (
              <button
                key={id}
                type="button"
                data-time-btn={id}
                aria-pressed={active}
                aria-label={label}
                title={label}
                onClick={() => actions.setTime?.(id)}
                className={cn('pill-btn', active && 'is-active')}
              >
                <Icon className="ui-icon" strokeWidth={1.85} />
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hud-group hud-right">
        <button
          type="button"
          id="btn-autowalk"
          aria-pressed={autoWalk}
          aria-label={t('auto')}
          title={t('autoTitle')}
          onClick={() => actions.toggleAutoWalk?.()}
          className={cn('pill-btn pill-auto', autoWalk && 'is-active')}
        >
          {autoWalk ? (
            <Pause className="ui-icon ui-icon--play" strokeWidth={2.2} fill="currentColor" />
          ) : (
            <Play className="ui-icon ui-icon--play" strokeWidth={2.2} fill="currentColor" />
          )}
          <span className="btn-label">{t('auto')}</span>
        </button>

        <button
          type="button"
          id="btn-breath-quick"
          aria-expanded={activePanel === 'breath'}
          aria-controls="panel-breath"
          aria-label={t('breathe')}
          title={t('breathTitle')}
          onClick={(e) => {
            e.stopPropagation();
            setActivePanel('breath');
          }}
          className={cn(
            'pill-btn icon-only-btn pill-breath',
            (activePanel === 'breath' || breathRunning) && 'is-active'
          )}
        >
          <Wind className="ui-icon" strokeWidth={1.85} />
        </button>

        <button
          type="button"
          id="btn-calm-now"
          aria-label={t('calmNowAria')}
          title={t('calmNowAria')}
          onClick={(e) => {
            e.stopPropagation();
            actions.calmNow?.();
          }}
          className="pill-btn pill-calm-now"
        >
          <Sparkles className="ui-icon" strokeWidth={1.85} />
          <span className="btn-label">{t('calmNowBtn')}</span>
        </button>

        <div className={cn('music-bar-pill', activePanel === 'audio' && 'is-open')}>
          <button
            type="button"
            id="btn-audio-prev"
            aria-label={t('audioPrevTrack')}
            title={t('audioPrevTrack')}
            onClick={(e) => {
              e.stopPropagation();
              actions.prevTrack?.();
            }}
            className="music-bar-step"
          >
            <SkipBack className="ui-icon ui-icon--sm" strokeWidth={2} />
          </button>

          <button
            type="button"
            id="btn-audio"
            aria-expanded={activePanel === 'audio'}
            aria-controls="panel-audio"
            aria-label={`${t('sound')}: ${trackTitle}`}
            title={`${trackTitle} · ${t('sound')}`}
            onClick={(e) => {
              e.stopPropagation();
              setActivePanel('audio');
            }}
            className={cn(
              'music-bar-main',
              activePanel === 'audio' && 'is-active'
            )}
          >
            {muted ? (
              <VolumeX className="ui-icon" strokeWidth={1.85} />
            ) : (
              <Volume2 className="ui-icon" strokeWidth={1.85} />
            )}
            <span className="music-bar-title">{trackTitle}</span>
          </button>

          <button
            type="button"
            id="btn-audio-next"
            aria-label={t('audioNextTrack')}
            title={t('audioNextTrack')}
            onClick={(e) => {
              e.stopPropagation();
              actions.nextTrack?.();
            }}
            className="music-bar-step"
          >
            <SkipForward className="ui-icon ui-icon--sm" strokeWidth={2} />
          </button>
        </div>

        <button
          type="button"
          id="btn-mood"
          aria-expanded={activePanel === 'mood'}
          aria-controls="panel-mood"
          aria-label={t('moodTitle')}
          title={t('moodTitle')}
          onClick={(e) => {
            e.stopPropagation();
            setActivePanel('mood');
          }}
          className={cn(
            'pill-btn pill-mood',
            activePanel === 'mood' && 'is-active'
          )}
        >
          <span className="mood-icon" id="mood-icon" aria-hidden="true">
            {moodMeta.emoji}
          </span>
          <span className="btn-label" id="mood-label">
            {t(moodMeta.labelKey)}
          </span>
        </button>

        <button
          type="button"
          id="btn-menu"
          aria-expanded={activePanel === 'menu'}
          aria-controls="panel-menu"
          aria-label={t('menuAria')}
          title={t('menuAria')}
          onClick={(e) => {
            e.stopPropagation();
            setActivePanel('menu');
          }}
          className={cn(
            'pill-btn icon-only-btn pill-menu',
            activePanel === 'menu' && 'is-active'
          )}
        >
          <MoreHorizontal className="ui-icon" strokeWidth={2} />
        </button>

        <button
          type="button"
          id="btn-github"
          aria-expanded={activePanel === 'github'}
          aria-controls="panel-github"
          aria-label={t('githubAria')}
          title={t('githubTitle')}
          onClick={(e) => {
            e.stopPropagation();
            setActivePanel('github');
          }}
          className={cn(
            'pill-btn icon-only-btn pill-github',
            activePanel === 'github' && 'is-active'
          )}
        >
          <Github className="ui-icon" strokeWidth={1.85} />
        </button>
      </div>
    </header>
  );
}
