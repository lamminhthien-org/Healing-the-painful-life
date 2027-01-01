import React from 'react';
import { ChevronUp } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { useI18n } from '../panels/PanelShell.jsx';
import { BIOME_OPTIONS } from '../panels/BiomePanel.jsx';
import { WEATHER_OPTIONS } from '../panels/WeatherPanel.jsx';

export function UnifiedDock() {
  const biome = useGameStore((s) => s.biome);
  const weather = useGameStore((s) => s.weather);
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const { t } = useI18n();

  const biomeMeta =
    BIOME_OPTIONS.find((item) => item.id === biome) || BIOME_OPTIONS[0];
  const weatherMeta =
    WEATHER_OPTIONS.find((item) => item.id === weather) || WEATHER_OPTIONS[0];

  const BiomeIcon = biomeMeta.Icon;
  const WeatherIcon = weatherMeta.Icon;

  return (
    <div className="dock-stack" id="dock-stack">
      <div
        className="unified-dock"
        role="toolbar"
        aria-label={`${t('biomeNavAria')} & ${t('weatherNavAria')}`}
      >
        <button
          type="button"
          id="btn-biome"
          aria-expanded={activePanel === 'biome'}
          aria-controls="panel-biome"
          onClick={(e) => {
            e.stopPropagation();
            setActivePanel('biome');
          }}
          className={cn('dock-trigger')}
        >
          <span className="dock-trigger-icon" aria-hidden="true">
            <BiomeIcon className="ui-icon" strokeWidth={1.85} />
          </span>
          <span className="dock-trigger-label">{t(biomeMeta.labelKey)}</span>
          <ChevronUp className="dock-trigger-chevron" strokeWidth={2.2} aria-hidden="true" />
        </button>

        <span className="dock-divider" aria-hidden="true" />

        <button
          type="button"
          id="btn-weather"
          aria-expanded={activePanel === 'weather'}
          aria-controls="panel-weather"
          onClick={(e) => {
            e.stopPropagation();
            setActivePanel('weather');
          }}
          className={cn('dock-trigger')}
        >
          <span className="dock-trigger-icon" aria-hidden="true">
            <WeatherIcon className="ui-icon" strokeWidth={1.85} />
          </span>
          <span className="dock-trigger-label">{t(weatherMeta.labelKey)}</span>
          <ChevronUp className="dock-trigger-chevron" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
