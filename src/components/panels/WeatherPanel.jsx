import React from 'react';
import {
  Sun,
  CloudRain,
  Wind,
  CloudFog,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

export const WEATHER_OPTIONS = [
  { id: 'clear', labelKey: 'weatherClear', Icon: Sun },
  { id: 'rain', labelKey: 'weatherRain', Icon: CloudRain },
  { id: 'windy', labelKey: 'weatherWindy', Icon: Wind },
  { id: 'mist', labelKey: 'weatherMist', Icon: CloudFog },
];

export function WeatherPanel() {
  const weather = useGameStore((s) => s.weather);
  const closePanel = useGameStore((s) => s.closePanel);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  return (
    <PanelShell
      id="panel-weather"
      panelKey="weather"
      title={t('weatherNavAria')}
      ariaLabel={t('weatherNavAria')}
      badge={WEATHER_OPTIONS.length}
      headerClassName="dock-popover-header"
      className="dock-popover panel-weather"
    >
      <div
        className="weather-dock dock-popover-grid--weather"
        role="group"
        aria-label={t('weatherNavAria')}
      >
        {WEATHER_OPTIONS.map(({ id, labelKey, Icon }) => {
          const active = weather === id;
          return (
            <button
              key={id}
              type="button"
              data-weather-btn={id}
              aria-pressed={active}
              onClick={() => {
                actions.setWeather?.(id);
                closePanel('weather');
              }}
              className={cn(
                'weather-btn dock-tile',
                active && 'is-active'
              )}
            >
              <Icon className="ui-icon" strokeWidth={1.85} />
              <span className="dock-tile-label">{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
    </PanelShell>
  );
}
