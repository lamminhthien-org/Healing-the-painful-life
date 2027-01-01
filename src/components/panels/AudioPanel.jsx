import React from 'react';
import { SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';
import { WEATHER_OPTIONS } from './WeatherPanel.jsx';

const BIOME_KEY_MAP = {
  meadow: 'biomeMeadow',
  desert: 'biomeDesert',
  snow: 'biomeSnow',
  autumn: 'biomeAutumn',
  forest: 'biomeForest',
  coast: 'biomeCoast',
  asia: 'biomeAsia',
  halong: 'biomeHalong',
  hoian: 'biomeHoian',
  hanoi: 'biomeHanoi',
  sapa: 'biomeSapa',
};

const TIME_KEY_MAP = {
  dawn: 'timeDawn',
  sunset: 'timeSunset',
  night: 'timeNight',
};

export function AudioPanel() {
  const biome = useGameStore((s) => s.biome);
  const time = useGameStore((s) => s.time);
  const weather = useGameStore((s) => s.weather);
  const muted = useGameStore((s) => s.muted);
  const musicVol = useGameStore((s) => s.musicVol);
  const ambVol = useGameStore((s) => s.ambVol);
  const sfxVol = useGameStore((s) => s.sfxVol);
  const trackTitle = useGameStore((s) => s.trackTitle);
  const trackMeta = useGameStore((s) => s.trackMeta);
  const trackIndex = useGameStore((s) => s.trackIndex);
  const trackTotal = useGameStore((s) => s.trackTotal);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  const sceneLabel = `${t(BIOME_KEY_MAP[biome] || biome)} · ${t(TIME_KEY_MAP[time] || time)}`;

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
          <span className="now-playing-label">{sceneLabel}</span>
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
