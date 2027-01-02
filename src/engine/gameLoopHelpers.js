export const PLAYER_ASSETS = {
  idle: 'assets/characters/player-idle.webp',
  'walk-1': 'assets/characters/player-idle.webp',
  'walk-2': 'assets/characters/player-idle.webp',
  jump: 'assets/characters/player-idle.webp',
  rest: 'assets/characters/player-rest.webp',
  restRain: 'assets/characters/player-rest-rain.webp',
  body: 'assets/characters/player-body.webp',
  bodyRain: 'assets/characters/player-body-rain.webp',
  legBack: 'assets/characters/player-leg-back.webp',
  legFront: 'assets/characters/player-leg-front.webp',
  npcRest: 'assets/characters/npc-rest.webp',
  npcRestRain: 'assets/characters/npc-rest-rain.webp',
  npcGuide: 'assets/characters/npc-guide.webp',
  npcGuideRain: 'assets/characters/npc-guide-rain.webp',
  npcOutlook: 'assets/characters/npc-outlook.webp',
  npcOutlookRain: 'assets/characters/npc-outlook-rain.webp',
};

export function pickRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

export function getSafeAreaInsets() {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const insets = {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
  probe.remove();
  return insets;
}

export const nullEl = () => ({
  textContent: '',
  innerHTML: '',
  hidden: false,
  dataset: {},
  children: [],
  firstChild: null,
  style: { setProperty() {}, removeProperty() {} },
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  setAttribute() {},
  getAttribute() { return null; },
  addEventListener() {},
  removeEventListener() {},
  appendChild() {},
  remove() {},
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
});
