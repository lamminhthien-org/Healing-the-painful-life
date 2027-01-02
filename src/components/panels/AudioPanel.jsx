import React, { useEffect, useRef } from 'react';
import {
  Bell,
  Bird,
  Footprints,
  MessageCircle,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  AlertCircle,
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
  const activePanel = useGameStore((s) => s.activePanel);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();
  const activeItemRef = useRef(null);

  useEffect(() => {
    if (activePanel === 'audio' && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [activePanel, trackKey]);

  return (
    <PanelShell
      id="panel-audio"
      panelKey="audio"
      title={t('audioTitle')}
      ariaLabel={t('audioAria')}
      className="panel-audio"
      headerAction={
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
      }
    >
      <div className="now-playing">
        <div className="now-playing-top">
          <span className="now-playing-label inline-flex items-center gap-1">
            <Shuffle className="h-3 w-3" strokeWidth={2} />
            <span>{t('audioShuffleBadge')}</span>
          </span>
          <span className="now-playing-count">{trackIndex + 1} / {trackTotal}</span>
        </div>
        <span className="now-playing-title">{trackTitle}</span>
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
            id="btn-panel-shuffle"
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

      <div className="audio-playlist">
        <span className="audio-section-label">
          {t('audioPlaylistLabel')} ({PLAYLIST_ITEMS.length})
        </span>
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

      <div className="audio-soundscape">
        <span className="audio-section-label">{t('audioSoundscapeLabel')}</span>
        <div className="audio-chips" role="group" aria-label={t('audioSoundscapeLabel')}>
          {WEATHER_OPTIONS.map(({ id, labelKey, Icon }) => {
            const active = weather === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => actions.setWeather?.(id)}
                className={cn('audio-chip inline-flex items-center gap-1', active && 'is-active')}
              >
                <Icon className="h-3 w-3" strokeWidth={2} />
                <span>{t(labelKey)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="audio-soundscape">
        <span className="audio-section-label">{t('audioSfxOptionsLabel')}</span>
        <div className="audio-chips" role="group" aria-label={t('audioSfxOptionsLabel')}>
          {SFX_TOGGLE_ITEMS.map(({ key, labelKey, Icon }) => {
            const active = Boolean(sfxOptions[key]);
            return (
              <button
                key={key}
                type="button"
                id={`btn-sfx-${key}`}
                aria-pressed={active}
                onClick={() => actions.toggleSfxOption?.(key)}
                className={cn('audio-chip inline-flex items-center gap-1', active && 'is-active')}
              >
                <Icon className="h-3 w-3" strokeWidth={2} />
                <span>{t(labelKey)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {sfxOptions.chime && (
        <div className="audio-soundscape">
          <span className="audio-section-label inline-flex items-center gap-1">
            <Bell className="h-3 w-3" strokeWidth={2} />
            <span>{t('audioChimeStyleLabel')}</span>
          </span>
          <div className="audio-chips" role="group" aria-label={t('audioChimeStyleLabel')}>
            {CHIME_STYLE_ITEMS.map(({ id, labelKey }) => {
              const active = (sfxOptions.chimeStyle || 'auto') === id;
              return (
                <button
                  key={id}
                  type="button"
                  id={`btn-chime-style-${id}`}
                  aria-pressed={active}
                  onClick={() => actions.setChimeStyle?.(id)}
                  className={cn('audio-chip inline-flex items-center gap-1', active && 'is-active')}
                >
                  <span>{t(labelKey)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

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

      <p className="panel-note">{t('audioNote')}</p>
      <p className="panel-credit">
        <span>{t('audioCreditPrefix')} </span>
        <a
          href="https://incompetech.com/music/royalty-free/"
          target="_blank"
          rel="noopener noreferrer"
        >
          incompetech.com
        </a>
        <span> (CC BY 4.0) · </span>
        <a
          href="https://opengameart.org/"
          target="_blank"
          rel="noopener noreferrer"
        >
          opengameart.org
        </a>
        <span> (CC0 / CC-BY)</span>
      </p>
    </PanelShell>
  );
}
