/* =========================================================================
 * rpgMapModal.js — Difficulty selector chips and 24-stage World Map grid
 * showing biome, time-of-day, weather badges, and progress indicators.
 * Extracted from rpgHud.js to keep both files clean and modular.
 * ========================================================================= */

import { DIFFICULTIES, DIFFICULTY_ORDER, RPG_I18N } from '../data/rpgConfig.js';

const TIME_ICONS = {
  dawn: '🌅',
  sunset: '🌇',
  night: '🌙',
};

const WEATHER_ICONS = {
  clear: '☀️',
  rain: '🌧️',
  windy: '💨',
  mist: '🌫️',
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pick(val, lang) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val[lang] || val.en || val.vi || '';
}

export function renderDifficultySelector(currentId = 'normal', lang = 'vi', compact = false) {
  const base = RPG_I18N[lang] || RPG_I18N.vi;
  const chips = DIFFICULTY_ORDER.map((id) => {
    const d = DIFFICULTIES[id];
    const active = id === currentId;
    const desc = compact ? '' : `<span class="rpg-diff-desc">${esc(pick(d.desc, lang))}</span>`;
    return `
      <button type="button" class="rpg-diff-btn rpg-diff-btn--${id} ${active ? 'is-active' : ''}" data-set-difficulty="${id}" aria-pressed="${active ? 'true' : 'false'}">
        <span class="rpg-diff-name">${esc(pick(d.name, lang))}</span>
        ${desc}
      </button>
    `;
  }).join('');

  return `
    <div class="rpg-diff-wrap ${compact ? 'is-compact' : ''}">
      <span class="rpg-diff-label">${esc(base.difficultyLabel || (lang === 'en' ? 'Difficulty' : 'Độ Khó'))}</span>
      <div class="rpg-diff-row" role="group" aria-label="${esc(base.difficultyLabel || 'Difficulty')}">
        ${chips}
      </div>
    </div>
  `;
}

export function renderWorldMapBody(stages, currentStageId, currentIdx, unlockedCount, unlockedSet, clearedSet, lang, t, difficultyId) {
  const base = RPG_I18N[lang] || RPG_I18N.vi;
  const cards = stages.map((st, idx) => {
    const isCurrent = st.id === currentStageId || idx === currentIdx;
    const isCleared = clearedSet?.has?.(st.id);
    const isUnlocked = unlockedSet
      ? unlockedSet.has(st.id) || unlockedSet.has(idx)
      : idx < unlockedCount;
    const timeKey = st.time || 'dawn';
    const weatherKey = st.weather || 'clear';
    const timeLbl = base.timeLabel?.[timeKey] || timeKey;
    const weatherLbl = base.weatherLabel?.[weatherKey] || weatherKey;
    const statusText = isCurrent ? t.current : isCleared ? t.cleared : isUnlocked ? `#${idx + 1}` : t.locked;
    return `
      <button type="button" class="rpg-stage-card ${isCurrent ? 'is-current' : ''} ${isCleared ? 'is-cleared' : ''}" data-select-stage="${esc(st.id)}" ${isUnlocked ? '' : 'disabled'}>
        <div class="rpg-stage-card-top">
          <span>${esc(t.recLv)} ${st.recommendedLevel || idx + 1}</span>
          <span>${esc(statusText)}</span>
        </div>
        <div class="rpg-stage-card-name">${esc(pick(st.name, lang) || st.id)}</div>
        <div class="rpg-stage-badges">
          <span class="rpg-env-badge">${TIME_ICONS[timeKey] || '☀️'} ${esc(timeLbl)}</span>
          <span class="rpg-env-badge">${WEATHER_ICONS[weatherKey] || '☀️'} ${esc(weatherLbl)}</span>
        </div>
        <div class="rpg-stage-card-sub">${esc(pick(st.subtitle, lang))}</div>
      </button>
    `;
  }).join('');

  return `
    ${renderDifficultySelector(difficultyId, lang, true)}
    <div class="rpg-map-grid">${cards}</div>
  `;
}
