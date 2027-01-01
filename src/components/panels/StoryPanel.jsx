import React from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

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
  storm: 'biomeStorm',
  ruins: 'biomeRuins',
  gale: 'biomeGale',
};

const TIME_KEY_MAP = {
  dawn: 'timeDawn',
  sunset: 'timeSunset',
  night: 'timeNight',
};

const WEATHER_KEY_MAP = {
  clear: 'weatherClear',
  rain: 'weatherRain',
  windy: 'weatherWindy',
  mist: 'weatherMist',
  storm: 'weatherStorm',
};

export function StoryPanel() {
  const biome = useGameStore((s) => s.biome);
  const time = useGameStore((s) => s.time);
  const weather = useGameStore((s) => s.weather);
  const storyHeading = useGameStore((s) => s.storyHeading);
  const storyBody = useGameStore((s) => s.storyBody);
  const storySource = useGameStore((s) => s.storySource);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  const contextText = `${t(BIOME_KEY_MAP[biome] || biome)} · ${t(TIME_KEY_MAP[time] || time)} · ${t(WEATHER_KEY_MAP[weather] || weather)}`;

  return (
    <PanelShell
      id="panel-story"
      panelKey="story"
      title={t('storyTitle')}
      ariaLabel={t('storyAria')}
      className="panel-story"
    >
      <div className="story-context-pill">{contextText}</div>
      {storyHeading && <h3 className="story-heading">{storyHeading}</h3>}
      <p className="story-body">{storyBody}</p>
      <div className="panel-actions story-actions">
        <span className="story-source">{storySource}</span>
        <button
          type="button"
          className="primary-btn"
          onClick={() => actions.nextStory?.()}
        >
          {t('storyNext')}
        </button>
      </div>
    </PanelShell>
  );
}
