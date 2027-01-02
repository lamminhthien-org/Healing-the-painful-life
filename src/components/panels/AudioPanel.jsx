import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Bird,
  Clock,
  Footprints,
  ListMusic,
  MessageCircle,
  Music2,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { AUDIO_TRACKS, DEFAULT_SFX_OPTIONS, PLAYLIST_KEYS } from '../../data/audioConfig.js';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';
import { WEATHER_OPTIONS } from './WeatherPanel.jsx';

const PLAYLIST_ITEMS = PLAYLIST_KEYS
  .map((key) => ({ key, ...(AUDIO_TRACKS[key] || {}) }))
  .filter((item) => item.title && item.src);

const SFX_TOGGLE_ITEMS = [
  { key: 'chime', labelKey: 'sfxChime', Icon: Sparkles },
  { key: 'steps', labelKey: 'sfxSteps', Icon: Footprints },
  { key: 'voice', labelKey: 'sfxVoice', Icon: MessageCircle },
  { key: 'thorn', labelKey: 'sfxThorn', Icon: AlertCircle },
  { key: 'breeze', labelKey: 'sfxBreeze', Icon: Wind },
  { key: 'wildlife', labelKey: 'sfxWildlife', Icon: Bird },
];

const CHIME_STYLE_ITEMS = [
  { id: 'auto', labelKey: 'chimeStyleAuto' },
  { id: 'soft', labelKey: 'chimeStyleSoft' },
  { id: 'windchime', labelKey: 'chimeStyleWindchime' },
  { id: 'harp', labelKey: 'chimeStyleHarp' },
  { id: 'water', labelKey: 'chimeStyleWater' },
  { id: 'dawn', labelKey: 'chimeStyleDawn' },
  { id: 'sunset', labelKey: 'chimeStyleSunset' },
  { id: 'night', labelKey: 'chimeStyleNight' },
];

const AUDIO_TABS = [
  { id: 'now', labelKey: 'audioTabNow', Icon: Music2 },
  { id: 'playlist', labelKey: 'audioTabPlaylist', Icon: ListMusic, showCount: true },
  { id: 'effects', labelKey: 'audioTabEffects', Icon: SlidersHorizontal },
];

const SLEEP_TIMER_OPTIONS = [0, 10, 20, 30];

function formatSleepRemaining(secs) {
  const safe = Math.max(0, Math.floor(Number(secs) || 0));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function AudioPanel() {
  const weather = useGameStore((s) => s.weather);
  const muted = useGameStore((s) => s.muted);
  const musicVol = useGameStore((s) => s.musicVol);
  const ambVol = useGameStore((s) => s.ambVol);
  const sfxVol = useGameStore((s) => s.sfxVol);
  const sfxOptions = useGameStore((s) => s.sfxOptions) || DEFAULT_SFX_OPTIONS;
  const trackKey = useGameStore((s) => s.trackKey);
  const trackTitle = useGameStore((s) => s.trackTitle);
  const trackMeta = useGameStore((s) => s.trackMeta);
  const trackIndex = useGameStore((s) => s.trackIndex);
  const trackTotal = useGameStore((s) => s.trackTotal);
  const sleepTimerMins = useGameStore((s) => s.sleepTimerMins);
  const sleepTimerRemaining = useGameStore((s) => s.sleepTimerRemaining);
  const activePanel = useGameStore((s) => s.activePanel);
  const closePanel = useGameStore((s) => s.closePanel);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();
  const [tab, setTab] = useState('now');
  const activeItemRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (activePanel === 'audio' && tab === 'playlist' && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [activePanel, tab, trackKey]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  };

  return (
    <PanelShell
      id="panel-audio"
      panelKey="audio"
      title={t('audioTitle')}
      ariaLabel={t('audioAria')}
      className="panel-audio"
      headerAction={
        <div className="panel-audio-header-actions">
          <button
            type="button"
            id="btn-mute"
            aria-pressed={muted}
            onClick={() => actions.toggleMute?.()}
            className="panel-mute-btn inline-flex items-center gap-1.5"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Volume2 className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            <span>{muted ? t('unmute') : t('mute')}</span>
          </button>
          <button
            type="button"
            className="panel-close grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[var(--hud-muted)] transition-colors hover:bg-black/10 hover:text-[var(--hud-text)]"
            aria-label={t('closeAria')}
            onClick={() => closePanel('audio')}
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      }
    >
      <div className="audio-tabs" role="tablist" aria-label={t('audioAria')}>
        {AUDIO_TABS.map(({ id, labelKey, Icon, showCount }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`audio-pane-${id}`}
              id={`audio-tab-${id}`}
              onClick={() => handleTabChange(id)}
              className={cn('audio-tab', isActive && 'is-active')}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>{t(labelKey)}</span>
              {showCount && (
                <span className="audio-tab-count">{PLAYLIST_ITEMS.length}</span>
              )}
            </button>
          );
        })}
      </div>

      <div ref={bodyRef} className="audio-tab-body">
        {tab === 'now' && (
          <div
            id="audio-pane-now"
            role="tabpanel"
            aria-labelledby="audio-tab-now"
            className="audio-tab-pane"
          >
            <div className="now-playing">
              <div className="now-playing-top">
                <span className="now-playing-label inline-flex items-center gap-1">
                  <Shuffle className="h-3 w-3" strokeWidth={2} />
                  <span>{t('audioShuffleBadge')}</span>
                </span>
                <span className="now-playing-count">
                  {trackIndex + 1} / {trackTotal}
                </span>
              </div>
              <span className="now-playing-title" title={trackTitle}>
                {trackTitle}
              </span>
              <span className="now-playing-meta">{trackMeta}</span>
              <div className="now-playing-controls" role="group" aria-label={t('audioAria')}>
                <button
                  type="button"
                  id="btn-panel-prev"
                  aria-label={t('audioPrevTrack')}
                  title={t('audioPrevTrack')}
                  onClick={() => actions.prevTrack?.()}
                  className="track-ctrl-btn"
                >
                  <SkipBack className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{t('audioPrevTrack')}</span>
                </button>
                <button
                  type="button"
                  id="btn-panel-shuffle-now"
                  aria-label={t('audioShuffleBtn')}
                  title={t('audioShuffleBtn')}
                  onClick={() => actions.shuffleTracks?.()}
                  className="track-ctrl-btn"
                >
                  <Shuffle className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{t('audioShuffleBtn')}</span>
                </button>
                <button
                  type="button"
                  id="btn-panel-next"
                  aria-label={t('audioNextTrack')}
                  title={t('audioNextTrack')}
                  onClick={() => actions.nextTrack?.()}
                  className="track-ctrl-btn"
                >
                  <span>{t('audioNextTrack')}</span>
                  <SkipForward className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="audio-volume-card">
              <div className="slider-list">
                <label className="slider-row" htmlFor="vol-music">
                  <span className="slider-label">
                    <span>{t('sliderMusic')}</span>
                    <output id="val-music">{musicVol}%</output>
                  </span>
                  <input
                    id="vol-music"
                    type="range"
                    min="0"
                    max="100"
                    value={musicVol}
                    onChange={(e) => actions.setMusicVol?.(Number(e.target.value))}
                  />
                </label>

                <label className="slider-row" htmlFor="vol-amb">
                  <span className="slider-label">
                    <span>{t('sliderAmb')}</span>
                    <output id="val-amb">{ambVol}%</output>
                  </span>
                  <input
                    id="vol-amb"
                    type="range"
                    min="0"
                    max="100"
                    value={ambVol}
                    onChange={(e) => actions.setAmbVol?.(Number(e.target.value))}
                  />
                </label>

                <label className="slider-row" htmlFor="vol-sfx">
                  <span className="slider-label">
                    <span>{t('sliderSfx')}</span>
                    <output id="val-sfx">{sfxVol}%</output>
                  </span>
                  <input
                    id="vol-sfx"
                    type="range"
                    min="0"
                    max="100"
                    value={sfxVol}
                    onChange={(e) => actions.setSfxVol?.(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>

            <p className="panel-credit">
              <span>{t('audioCreditPrefix')} </span>
              <a
                href="https://incompetech.com/music/royalty-free/"
                target="_blank"
                rel="noopener noreferrer"
              >
                incompetech.com
              </a>
              <span> · </span>
              <a
                href="https://opengameart.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                opengameart.org
              </a>
            </p>
          </div>
        )}

        {tab === 'playlist' && (
          <div
            id="audio-pane-playlist"
            role="tabpanel"
            aria-labelledby="audio-tab-playlist"
            className="audio-tab-pane audio-tab-pane--playlist"
          >
            <div className="audio-playlist-head">
              <span className="audio-section-label">
                {t('audioPlaylistLabel')} ({PLAYLIST_ITEMS.length})
              </span>
              <button
                type="button"
                id="btn-panel-shuffle-list"
                aria-label={t('audioShuffleBtn')}
                onClick={() => actions.shuffleTracks?.()}
                className="audio-mini-btn"
              >
                <Shuffle className="h-3 w-3" strokeWidth={2} />
                <span>{t('audioShuffleBtn')}</span>
              </button>
            </div>

            <div className="audio-playlist">
              <div className="playlist-scroll" role="listbox" aria-label={t('audioPlaylistLabel')}>
                {PLAYLIST_ITEMS.map((item, idx) => {
                  const isActive = trackKey
                    ? item.key === trackKey
                    : idx === trackIndex;
                  return (
                    <button
                      key={item.key}
                      ref={isActive ? activeItemRef : null}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => actions.selectTrack?.(item.key)}
                      className={cn('playlist-item', isActive && 'is-active')}
                    >
                      <span className="playlist-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="playlist-text">
                        <span className="playlist-title">{item.title}</span>
                        <span className="playlist-artist">{item.artist}</span>
                      </span>
                      {isActive && (
                        <Volume2 className="playlist-playing-icon h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'effects' && (
          <div
            id="audio-pane-effects"
            role="tabpanel"
            aria-labelledby="audio-tab-effects"
            className="audio-tab-pane"
          >
            <div className="audio-fx-section">
              <span className="audio-section-label">{t('audioSoundscapeLabel')}</span>
              <div className="audio-chip-grid" role="group" aria-label={t('audioSoundscapeLabel')}>
                {WEATHER_OPTIONS.map(({ id, labelKey, Icon }) => {
                  const active = weather === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => actions.setWeather?.(id)}
                      className={cn('audio-chip', active && 'is-active')}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      <span>{t(labelKey)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="audio-fx-divider" aria-hidden="true" />

            <div className="audio-fx-section">
              <span className="audio-section-label">{t('audioSfxOptionsLabel')}</span>
              <div className="audio-chip-grid" role="group" aria-label={t('audioSfxOptionsLabel')}>
                {SFX_TOGGLE_ITEMS.map(({ key, labelKey, Icon }) => {
                  const active = Boolean(sfxOptions[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      id={`btn-sfx-${key}`}
                      aria-pressed={active}
                      onClick={() => actions.toggleSfxOption?.(key)}
                      className={cn('audio-chip', active && 'is-active')}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      <span>{t(labelKey)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {sfxOptions.chime && (
              <>
                <div className="audio-fx-divider" aria-hidden="true" />
                <div className="audio-fx-section">
                  <span className="audio-section-label inline-flex items-center gap-1">
                    <Bell className="h-3 w-3" strokeWidth={2} />
                    <span>{t('audioChimeStyleLabel')}</span>
                  </span>
                  <div
                    className="audio-chip-grid audio-chip-grid--centered"
                    role="group"
                    aria-label={t('audioChimeStyleLabel')}
                  >
                    {CHIME_STYLE_ITEMS.map(({ id, labelKey }) => {
                      const active = (sfxOptions.chimeStyle || 'auto') === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          id={`btn-chime-style-${id}`}
                          aria-pressed={active}
                          onClick={() => actions.setChimeStyle?.(id)}
                          className={cn('audio-chip', active && 'is-active')}
                        >
                          <span>{t(labelKey)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div className="audio-fx-divider" aria-hidden="true" />

            <div className="audio-fx-section">
              <div className="audio-sleep-head">
                <span className="audio-section-label inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" strokeWidth={2} />
                  <span>{t('sleepTimerLabel')}</span>
                </span>
                {sleepTimerRemaining > 0 && (
                  <span className="audio-sleep-remaining" aria-live="polite">
                    {formatSleepRemaining(sleepTimerRemaining)}
                  </span>
                )}
              </div>
              <div
                className="audio-segmented"
                role="group"
                aria-label={t('sleepTimerLabel')}
              >
                {SLEEP_TIMER_OPTIONS.map((mins) => {
                  const active = (sleepTimerMins || 0) === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      id={`btn-sleep-timer-${mins}`}
                      aria-pressed={active}
                      onClick={() => actions.setSleepTimer?.(mins)}
                      className={cn('audio-seg-btn', active && 'is-active')}
                    >
                      {mins === 0 ? t('sleepTimerOff') : `${mins}m`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </PanelShell>
  );
}
