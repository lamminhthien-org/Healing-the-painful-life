import React from 'react';
import {
  Sprout,
  Sun,
  Snowflake,
  Leaf,
  Trees,
  Waves,
  Flower2,
  CloudLightning,
  CloudRain,
  Wind,
  Mountain,
  Landmark,
  Flame,
  Compass,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

export const BIOME_OPTIONS = [
  { id: 'meadow', labelKey: 'biomeMeadow', Icon: Sprout },
  { id: 'desert', labelKey: 'biomeDesert', Icon: Sun },
  { id: 'snow', labelKey: 'biomeSnow', Icon: Snowflake },
  { id: 'autumn', labelKey: 'biomeAutumn', Icon: Leaf },
  { id: 'forest', labelKey: 'biomeForest', Icon: Trees },
  { id: 'coast', labelKey: 'biomeCoast', Icon: Waves },
  { id: 'asia', labelKey: 'biomeAsia', Icon: Flower2 },
  { id: 'halong', labelKey: 'biomeHalong', Icon: Compass },
  { id: 'hoian', labelKey: 'biomeHoian', Icon: Flame },
  { id: 'hanoi', labelKey: 'biomeHanoi', Icon: Landmark },
  { id: 'sapa', labelKey: 'biomeSapa', Icon: Mountain },
  { id: 'storm', labelKey: 'biomeStorm', Icon: CloudLightning, isStorm: true },
  { id: 'ruins', labelKey: 'biomeRuins', Icon: CloudRain, isStorm: true },
  { id: 'gale', labelKey: 'biomeGale', Icon: Wind, isStorm: true },
];

export const STORM_BIOMES = new Set(['storm', 'ruins', 'gale']);

export function BiomePanel() {
  const biome = useGameStore((s) => s.biome);
  const closePanel = useGameStore((s) => s.closePanel);
  const actions = useGameStore((s) => s.actions);
  const { t } = useI18n();

  return (
    <PanelShell
      id="panel-biome"
      panelKey="biome"
      title={t('biomeNavAria')}
      ariaLabel={t('biomeNavAria')}
      badge={BIOME_OPTIONS.length}
      headerClassName="dock-popover-header"
      className="dock-popover panel-biome"
    >
      <div
        className="biome-dock dock-popover-grid--biome"
        role="group"
        aria-label={t('biomeNavAria')}
      >
        {BIOME_OPTIONS.map(({ id, labelKey, Icon, isStorm }) => {
          const active = biome === id;
          return (
            <button
              key={id}
              type="button"
              data-biome-btn={id}
              aria-pressed={active}
              onClick={() => {
                actions.setBiome?.(id);
                closePanel('biome');
              }}
              className={cn(
                'biome-btn dock-tile',
                active && 'is-active',
                isStorm && 'is-storm-biome'
              )}
            >
              {isStorm && (
                <span className="storm-dot dock-tile-dot" aria-hidden="true" />
              )}
              <Icon className="ui-icon" strokeWidth={1.85} />
              <span className="dock-tile-label">{t(labelKey)}</span>
            </button>
          );
        })}
      </div>

      <p className="dock-storm-legend">
        <span className="storm-dot" aria-hidden="true" />
        <span>{t('stormLegend')}</span>
      </p>
    </PanelShell>
  );
}
