/* ---------- Echoes of the Path — Watercolor Fantasy RPG HUD ---------- */
import { RPG_I18N, SKILLS_DATA, UPGRADES_DATA } from '../data/rpgConfig.js';
import { BIOME_ORDER, WORLD_STAGES } from '../data/worldStages.js';

const HUD_EXTRA = {
  vi: {
    eyebrow: 'Lối nhỏ ẩn mình · Peaceful Walk',
    pauseSubtitle: 'Nhịp thở vẫn ở đây. Bạn có thể quay lại bất cứ lúc nào.',
    interactPortal: 'Bước qua Cổng Miền Đất Mới',
    recLv: 'Gợi ý Lv',
    statLv: 'Cấp',
    statKills: 'Hạ gục',
    statCombo: 'Liên kích',
    statGold: 'Vàng',
    dash: 'Lướt',
    shrineHealDesc: 'Hồi phục toàn bộ sinh lực và linh khí bên ánh đèn ấm.',
    keyHint: '← → / A D: Di chuyển · Space / W: Nhảy · Shift: Lướt · J K L U I: Kỹ năng · F: Tương tác · M: Bản đồ · P / Esc: Tạm dừng',
    backAria: 'Quay lại Peaceful Walk',
    mapAria: 'Mở bản đồ',
    soundAria: 'Bật/tắt âm thanh',
    langAria: 'Đổi ngôn ngữ',
    pauseAria: 'Tạm dừng',
  },
  en: {
    eyebrow: 'Hidden Path · Peaceful Walk',
    pauseSubtitle: 'Take a gentle breath. Resume whenever you are ready.',
    interactPortal: 'Enter Next Realm Portal',
    recLv: 'Rec. Lv',
    statLv: 'Level',
    statKills: 'Cleared',
    statCombo: 'Best Combo',
    statGold: 'Gold',
    dash: 'Dash',
    shrineHealDesc: 'Restore full health and spirit beside the warm lantern glow.',
    keyHint: '← → / A D: Move · Space / W: Jump · Shift: Dash · J K L U I: Skills · F: Interact · M: Map · P / Esc: Pause',
    backAria: 'Return to Peaceful Walk',
    mapAria: 'Open journey map',
    soundAria: 'Toggle audio mute',
    langAria: 'Toggle language',
    pauseAria: 'Pause game',
  },
};

function getText(lang) {
  const base = RPG_I18N[lang] || RPG_I18N.vi;
  const extra = HUD_EXTRA[lang] || HUD_EXTRA.vi;
  return {
    eyebrow: extra.eyebrow,
    title: base.title,
    subtitle: base.subtitle,
    begin: base.startBtn,
    returnHome: base.returnBtn,
    keyHint: extra.keyHint,
    lv: base.lv,
    wave: base.wave,
    bossStaggered: base.staggered,
    combo: base.combo,
    mapTitle: base.worldMap,
    shrineTitle: base.shrineTitle,
    shrineHealDesc: extra.shrineHealDesc,
    shrineHealBtn: base.healFullBtn,
    pauseTitle: base.pause,
    pauseSubtitle: extra.pauseSubtitle,
    resume: base.resume,
    restart: base.replayStageBtn,
    openMap: base.worldMap,
    mute: base.mute,
    unmute: base.unmute,
    close: base.close,
    victoryTitle: base.victoryTitle,
    victorySub: base.victoryDesc,
    defeatTitle: base.defeatTitle,
    defeatSub: base.defeatDesc,
    nextStage: base.nextRealmBtn,
    retry: base.retryBtn,
    statLv: extra.statLv,
    statKills: extra.statKills,
    statCombo: extra.statCombo,
    statGold: extra.statGold,
    interactNpc: base.shrineHint,
    interactPortal: extra.interactPortal,
    locked: base.locked,
    current: base.current,
    cleared: base.cleared,
    recLv: extra.recLv,
    buy: base.upgradeBtn,
    maxed: base.maxed,
    dash: extra.dash,
    backAria: extra.backAria,
    mapAria: extra.mapAria,
    soundAria: extra.soundAria,
    langAria: extra.langAria,
    pauseAria: extra.pauseAria,
  };
}

const CANON_STAGES = BIOME_ORDER.map((id, idx) => {
  const st = WORLD_STAGES[id];
  return {
    id,
    index: idx,
    recommendedLevel: st?.recommendedLevel ?? idx + 1,
    name: st?.name ?? { vi: id, en: id },
    subtitle: st?.subtitle ?? { vi: '', en: '' },
  };
});

const SKILL_HOTKEYS = {
  slash: 'J',
  bolt: 'K',
  tempest: 'L',
  sanctuary: 'U',
  judgment: 'I',
};

const ICONS = {
  map: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
  soundOn: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9 9 0 0 1 0 13.6"/></svg>',
  soundOff: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
  pause: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="9" y1="6" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="18"/></svg>',
  back: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9"/></svg>',
  slash: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5"/><path d="M14 5h5v5"/><path d="M7 13l4 4"/></svg>',
  bolt: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6Z"/></svg>',
  tempest: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h10a3 3 0 1 0-3-3"/><path d="M3 13h14a3 3 0 1 1-3 3"/><path d="M6 17h5"/></svg>',
  sanctuary: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>',
  judgment: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/></svg>',
  dash: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h11"/><path d="M12 6l6 6-6 6"/><path d="M3 8h4M3 16h4"/></svg>',
  left: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  right: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  jump: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 14 12 8 18 14"/><line x1="12" y1="8" x2="12" y2="20"/></svg>',
  close: '<svg class="rpg-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
};

function pickText(val, lang) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val[lang] || val.en || val.vi || '';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clampPct(num, den) {
  if (!den || den <= 0) return 0;
  return Math.max(0, Math.min(100, (num / den) * 100));
}

export function createRpgHud(rootEl, actions = {}) {
  let lang = 'vi';
  let localMapOpen = false;
  let lastSnapshot = null;
  let lastModalKey = '';
  let lastSkillSignature = '';
  let lastWaveTotal = -1;
  let lastFocusBeforeModal = null;
  let prevVisibleModal = false;

  rootEl.innerHTML = `
    <header class="rpg-topbar" data-role="topbar">
      <div class="rpg-hero-pill">
        <div class="rpg-lvl-badge">
          <span class="rpg-lvl-prefix" data-t="lv">Lv</span>
          <span class="rpg-lvl-val" data-el="lvl">1</span>
        </div>
        <div class="rpg-bars-col">
          <div class="rpg-bar-track">
            <div class="rpg-bar-fill rpg-bar-fill--hp" data-el="hpFill"></div>
            <div class="rpg-bar-fill rpg-bar-fill--shield" data-el="shieldFill" style="width:0%"></div>
            <span class="rpg-bar-text" data-el="hpText">100/100</span>
          </div>
          <div class="rpg-bar-track rpg-bar-track--mp">
            <div class="rpg-bar-fill rpg-bar-fill--mp" data-el="mpFill"></div>
            <span class="rpg-bar-text" data-el="mpText">60/60</span>
          </div>
          <div class="rpg-bar-track rpg-bar-track--xp">
            <div class="rpg-bar-fill rpg-bar-fill--xp" data-el="xpFill" style="width:0%"></div>
          </div>
        </div>
        <div class="rpg-gold-chip" title="Gold">
          <img class="rpg-gold-icon" src="./assets/rpg/items/gold-coin.webp" alt="" width="16" height="16" />
          <span data-el="gold">0</span>
        </div>
      </div>

      <div class="rpg-stage-pill" data-el="stagePill">
        <span class="rpg-stage-name" data-el="stageName">—</span>
        <div class="rpg-wave-row">
          <span class="rpg-wave-label" data-el="waveLabel">1/3</span>
          <div class="rpg-wave-pips" data-el="wavePips"></div>
        </div>
      </div>

      <nav class="rpg-top-actions" aria-label="HUD Controls">
        <button type="button" class="rpg-icon-btn" data-act="map" aria-label="Map">${ICONS.map}</button>
        <button type="button" class="rpg-icon-btn" data-act="mute" aria-label="Mute">${ICONS.soundOn}</button>
        <button type="button" class="rpg-icon-btn rpg-icon-btn--lang" data-act="lang" aria-label="Language">VI</button>
        <button type="button" class="rpg-icon-btn" data-act="pause" aria-label="Pause">${ICONS.pause}</button>
        <a class="rpg-icon-btn rpg-icon-btn--back" href="./index.html" data-el="backLink" aria-label="Back to Peaceful Walk">${ICONS.back}</a>
      </nav>
    </header>

    <div class="rpg-combo-badge rpg-hidden" data-el="comboBadge">
      <span class="rpg-combo-num" data-el="comboNum">0</span>
      <span class="rpg-combo-label" data-t="combo">Combo</span>
    </div>

    <div class="rpg-upper-overlays">
      <section class="rpg-boss-wrap rpg-hidden" data-el="bossWrap" aria-label="Boss Health">
        <div class="rpg-boss-head">
          <div class="rpg-boss-titles">
            <span class="rpg-boss-name" data-el="bossName"></span>
            <span class="rpg-boss-title" data-el="bossTitle"></span>
          </div>
          <div class="rpg-boss-meta">
            <span class="rpg-boss-tag rpg-hidden" data-el="bossTag"></span>
            <span data-el="bossHpText"></span>
          </div>
        </div>
        <div class="rpg-boss-track">
          <div class="rpg-boss-fill" data-el="bossFill"></div>
        </div>
        <p class="rpg-boss-line rpg-hidden" data-el="bossLine"></p>
      </section>

      <div class="rpg-banner rpg-hidden" data-el="banner">
        <p class="rpg-banner-title" data-el="bannerTitle"></p>
        <p class="rpg-banner-sub rpg-hidden" data-el="bannerSub"></p>
      </div>
    </div>

    <div class="rpg-prompt-wrap">
      <button type="button" class="rpg-prompt-btn rpg-hidden" data-act="interact" data-el="promptBtn">
        <span class="rpg-prompt-key">F</span>
        <span data-el="promptText"></span>
      </button>
    </div>

    <div class="rpg-bottom-area" data-el="bottomArea">
      <div class="rpg-skill-dock" data-el="skillDock" role="toolbar" aria-label="Skills"></div>
    </div>

    <div class="rpg-touch-left" data-el="touchLeft">
      <button type="button" class="rpg-touch-btn" data-hold="left" aria-label="Move left">${ICONS.left}</button>
      <button type="button" class="rpg-touch-btn" data-hold="right" aria-label="Move right">${ICONS.right}</button>
    </div>

    <div class="rpg-touch-right" data-el="touchRight">
      <button type="button" class="rpg-touch-btn" data-act="dash" aria-label="Dash">${ICONS.dash}</button>
      <button type="button" class="rpg-touch-btn" data-hold="jump" aria-label="Jump">${ICONS.jump}</button>
    </div>

    <div class="rpg-backdrop rpg-hidden" data-el="overlayBackdrop"></div>
  `;

  const q = (sel) => rootEl.querySelector(sel);
  const el = {
    topbar: q('[data-role="topbar"]'),
    lvl: q('[data-el="lvl"]'),
    hpFill: q('[data-el="hpFill"]'),
    shieldFill: q('[data-el="shieldFill"]'),
    hpText: q('[data-el="hpText"]'),
    mpFill: q('[data-el="mpFill"]'),
    mpText: q('[data-el="mpText"]'),
    xpFill: q('[data-el="xpFill"]'),
    gold: q('[data-el="gold"]'),
    stageName: q('[data-el="stageName"]'),
    waveLabel: q('[data-el="waveLabel"]'),
    wavePips: q('[data-el="wavePips"]'),
    mapBtn: q('[data-act="map"]'),
    muteBtn: q('[data-act="mute"]'),
    langBtn: q('[data-act="lang"]'),
    pauseBtn: q('[data-act="pause"]'),
    backLink: q('[data-el="backLink"]'),
    comboBadge: q('[data-el="comboBadge"]'),
    comboNum: q('[data-el="comboNum"]'),
    bossWrap: q('[data-el="bossWrap"]'),
    bossName: q('[data-el="bossName"]'),
    bossTitle: q('[data-el="bossTitle"]'),
    bossTag: q('[data-el="bossTag"]'),
    bossHpText: q('[data-el="bossHpText"]'),
    bossFill: q('[data-el="bossFill"]'),
    bossLine: q('[data-el="bossLine"]'),
    banner: q('[data-el="banner"]'),
    bannerTitle: q('[data-el="bannerTitle"]'),
    bannerSub: q('[data-el="bannerSub"]'),
    promptBtn: q('[data-el="promptBtn"]'),
    promptText: q('[data-el="promptText"]'),
    bottomArea: q('[data-el="bottomArea"]'),
    skillDock: q('[data-el="skillDock"]'),
    touchLeft: q('[data-el="touchLeft"]'),
    touchRight: q('[data-el="touchRight"]'),
    overlayBackdrop: q('[data-el="overlayBackdrop"]'),
  };

  let skillButtons = new Map();

  function buildSkillDock(skills) {
    const list = Array.isArray(skills) && skills.length ? skills : SKILLS_DATA;
    const t = getText(lang);
    skillButtons = new Map();
    const parts = list.map((sk) => {
      const id = sk.id;
      const key = sk.hotkey || sk.key || SKILL_HOTKEYS[id] || '';
      const mp = sk.mpCost ?? sk.mp ?? 0;
      const label = escapeHtml(pickText(sk.name, lang) || id);
      const icon = ICONS[id] || ICONS.slash;
      return `
        <button type="button" class="rpg-skill-btn" data-skill="${escapeHtml(id)}" title="${label}" aria-label="${label}">
          ${icon}
          <span class="rpg-skill-cd-sweep"><span class="rpg-skill-cd-num"></span></span>
          ${key ? `<span class="rpg-skill-key">${escapeHtml(key)}</span>` : ''}
          ${mp > 0 ? `<span class="rpg-skill-mp">${mp}</span>` : ''}
        </button>
      `;
    });

    parts.push('<span class="rpg-skill-divider" aria-hidden="true"></span>');
    parts.push(`
      <button type="button" class="rpg-skill-btn rpg-skill-btn--dash" data-act="dash" title="${escapeHtml(t.dash)}" aria-label="${escapeHtml(t.dash)}">
        ${ICONS.dash}
        <span class="rpg-skill-key">⇧</span>
      </button>
    `);

    el.skillDock.innerHTML = parts.join('');
    el.skillDock.querySelectorAll('[data-skill]').forEach((btn) => {
      skillButtons.set(btn.dataset.skill, {
        btn,
        num: btn.querySelector('.rpg-skill-cd-num'),
      });
    });
  }

  function renderWavePips(total, current, waveCleared) {
    if (total !== lastWaveTotal) {
      lastWaveTotal = total;
      el.wavePips.innerHTML = Array.from({ length: Math.max(0, total) })
        .map(() => '<span class="rpg-wave-pip"></span>')
        .join('');
    }
    const pips = el.wavePips.children;
    for (let i = 0; i < pips.length; i++) {
      const done = i < current || (i === current && waveCleared);
      const cur = i === current && !waveCleared;
      pips[i].classList.toggle('is-done', done);
      pips[i].classList.toggle('is-current', cur);
    }
  }

  function renderStaticLabels() {
    const t = getText(lang);
    rootEl.querySelectorAll('[data-t]').forEach((node) => {
      const key = node.dataset.t;
      if (t[key]) node.textContent = t[key];
    });
    el.langBtn.textContent = lang === 'vi' ? 'VI' : 'EN';
    el.mapBtn.setAttribute('aria-label', t.mapAria);
    el.mapBtn.setAttribute('title', t.mapAria);
    el.muteBtn.setAttribute('aria-label', t.soundAria);
    el.langBtn.setAttribute('aria-label', t.langAria);
    el.pauseBtn.setAttribute('aria-label', t.pauseAria);
    el.backLink.setAttribute('aria-label', t.backAria);
    el.backLink.setAttribute('title', t.backAria);
    document.documentElement.lang = lang;
  }

  function renderOverlay(snapshot) {
    const t = getText(lang);
    const mode = snapshot.mode || 'title';
    const effectiveModal = localMapOpen ? 'map' : snapshot.activeModal || null;
    const isPlaying = mode === 'playing';
    const player = snapshot.player || {};
    const stage = snapshot.stage || CANON_STAGES[snapshot.stageIndex || 0] || CANON_STAGES[0];
    const unlockedCount = typeof snapshot.unlockedStages === 'number'
      ? snapshot.unlockedStages
      : Array.isArray(snapshot.unlockedStages)
        ? snapshot.unlockedStages.length
        : 1;
    const unlockedSet = Array.isArray(snapshot.unlockedStages)
      ? new Set(snapshot.unlockedStages)
      : null;

    let modalType = null;
    if (effectiveModal) modalType = effectiveModal;
    else if (mode === 'title') modalType = 'title';
    else if (mode === 'paused') modalType = 'pause';
    else if (mode === 'victory') modalType = 'victory';
    else if (mode === 'defeat') modalType = 'defeat';

    const showOverlay = Boolean(modalType);
    el.overlayBackdrop.classList.toggle('rpg-hidden', !showOverlay);

    if (showOverlay && !prevVisibleModal) {
      lastFocusBeforeModal = document.activeElement;
    } else if (!showOverlay && prevVisibleModal) {
      if (lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
        lastFocusBeforeModal.focus();
      }
      lastFocusBeforeModal = null;
    }
    prevVisibleModal = showOverlay;

    if (!showOverlay) {
      lastModalKey = '';
      return;
    }

    const upgradeSig = Array.isArray(snapshot.upgrades)
      ? snapshot.upgrades.map((u) => `${u.id}:${player.upgrades?.[u.id] || 0}`).join(',')
      : '';
    const key = [
      modalType,
      lang,
      snapshot.stageIndex,
      unlockedSet ? [...unlockedSet].join(',') : unlockedCount,
      snapshot.muted ? 1 : 0,
      player.gold || 0,
      player.level || 1,
      player.kills || 0,
      player.maxCombo || 0,
      isPlaying ? 1 : 0,
      upgradeSig,
    ].join('|');

    if (key === lastModalKey) return;
    lastModalKey = key;

    if (modalType === 'title') {
      el.overlayBackdrop.innerHTML = `
        <div class="rpg-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.title)}">
          <p class="rpg-card-eyebrow">${escapeHtml(t.eyebrow)}</p>
          <h1 class="rpg-card-title">${escapeHtml(t.title)}</h1>
          <p class="rpg-card-subtitle">${escapeHtml(t.subtitle)}</p>
          <div class="rpg-btn-row">
            <button type="button" class="rpg-btn rpg-btn--primary" data-act="start">${escapeHtml(t.begin)}</button>
            <button type="button" class="rpg-btn" data-act="map">${escapeHtml(t.openMap)}</button>
            <a class="rpg-btn rpg-btn--ghost" href="./index.html">${escapeHtml(t.returnHome)}</a>
          </div>
          <p class="rpg-key-hint">${escapeHtml(t.keyHint)}</p>
        </div>
      `;
    } else if (modalType === 'victory' || modalType === 'defeat') {
      const isWin = modalType === 'victory';
      const hasNext = (snapshot.stageIndex ?? 0) < (CANON_STAGES.length - 1);
      el.overlayBackdrop.innerHTML = `
        <div class="rpg-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(isWin ? t.victoryTitle : t.defeatTitle)}">
          <p class="rpg-card-eyebrow">${escapeHtml(pickText(stage.name, lang))}</p>
          <h2 class="rpg-card-title">${escapeHtml(isWin ? t.victoryTitle : t.defeatTitle)}</h2>
          <p class="rpg-card-subtitle">${escapeHtml(isWin ? t.victorySub : t.defeatSub)}</p>
          <div class="rpg-stat-grid">
            <div class="rpg-stat-box"><span class="rpg-stat-val">${player.level || 1}</span><span class="rpg-stat-lbl">${escapeHtml(t.statLv)}</span></div>
            <div class="rpg-stat-box"><span class="rpg-stat-val">${player.kills || 0}</span><span class="rpg-stat-lbl">${escapeHtml(t.statKills)}</span></div>
            <div class="rpg-stat-box"><span class="rpg-stat-val">${player.maxCombo || 0}</span><span class="rpg-stat-lbl">${escapeHtml(t.statCombo)}</span></div>
            <div class="rpg-stat-box"><span class="rpg-stat-val">${player.gold || 0}</span><span class="rpg-stat-lbl">${escapeHtml(t.statGold)}</span></div>
          </div>
          <div class="rpg-btn-row">
            ${isWin && hasNext ? `<button type="button" class="rpg-btn rpg-btn--primary" data-act="nextStage">${escapeHtml(t.nextStage)}</button>` : ''}
            <button type="button" class="rpg-btn ${isWin && hasNext ? '' : 'rpg-btn--primary'}" data-act="retryStage">${escapeHtml(t.retry)}</button>
            <button type="button" class="rpg-btn" data-act="map">${escapeHtml(t.openMap)}</button>
            <a class="rpg-btn rpg-btn--ghost" href="./index.html">${escapeHtml(t.returnHome)}</a>
          </div>
        </div>
      `;
    } else if (modalType === 'pause') {
      el.overlayBackdrop.innerHTML = `
        <div class="rpg-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.pauseTitle)}">
          <p class="rpg-card-eyebrow">${escapeHtml(pickText(stage.name, lang))}</p>
          <h2 class="rpg-card-title">${escapeHtml(t.pauseTitle)}</h2>
          <p class="rpg-card-subtitle">${escapeHtml(t.pauseSubtitle)}</p>
          <div class="rpg-btn-row">
            <button type="button" class="rpg-btn rpg-btn--primary" data-act="resume">${escapeHtml(t.resume)}</button>
            <button type="button" class="rpg-btn" data-act="retryStage">${escapeHtml(t.restart)}</button>
            <button type="button" class="rpg-btn" data-act="map">${escapeHtml(t.openMap)}</button>
            <button type="button" class="rpg-btn" data-act="mute">${escapeHtml(snapshot.muted ? t.unmute : t.mute)}</button>
            <button type="button" class="rpg-btn" data-act="lang">${lang === 'vi' ? 'English' : 'Tiếng Việt'}</button>
            <a class="rpg-btn rpg-btn--ghost" href="./index.html">${escapeHtml(t.returnHome)}</a>
          </div>
        </div>
      `;
    } else if (modalType === 'map') {
      const stages = Array.isArray(snapshot.stages) && snapshot.stages.length
        ? snapshot.stages
        : CANON_STAGES;
      const cards = stages.map((st, idx) => {
        const isCurrent = st.id === stage.id || idx === snapshot.stageIndex;
        const isUnlocked = unlockedSet
          ? unlockedSet.has(st.id) || unlockedSet.has(idx)
          : idx < unlockedCount;
        return `
          <button type="button" class="rpg-stage-card ${isCurrent ? 'is-current' : ''}" data-select-stage="${escapeHtml(st.id)}" ${isUnlocked ? '' : 'disabled'}>
            <div class="rpg-stage-card-top">
              <span>${escapeHtml(t.recLv)} ${st.recommendedLevel || idx + 1}</span>
              <span>${escapeHtml(isCurrent ? t.current : isUnlocked ? `#${idx + 1}` : t.locked)}</span>
            </div>
            <div class="rpg-stage-card-name">${escapeHtml(pickText(st.name, lang) || st.id)}</div>
            <div class="rpg-stage-card-sub">${escapeHtml(pickText(st.subtitle, lang))}</div>
          </button>
        `;
      }).join('');
      el.overlayBackdrop.innerHTML = `
        <div class="rpg-card rpg-card--wide" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.mapTitle)}">
          <div class="rpg-card-head">
            <h2 class="rpg-card-title">${escapeHtml(t.mapTitle)}</h2>
            <button type="button" class="rpg-icon-btn" data-act="closeModal" aria-label="${escapeHtml(t.close)}">${ICONS.close}</button>
          </div>
          <div class="rpg-map-grid">${cards}</div>
        </div>
      `;
    } else if (modalType === 'shrine') {
      const upgrades = Array.isArray(snapshot.upgrades) && snapshot.upgrades.length
        ? snapshot.upgrades
        : UPGRADES_DATA;
      const playerUpgrades = player.upgrades || {};
      const gold = player.gold || 0;
      const upgradeCards = upgrades.map((up) => {
        const rank = playerUpgrades[up.id] || 0;
        const maxRank = up.maxRank || up.maxLevel || 5;
        const isMax = rank >= maxRank;
        const cost = typeof up.cost === 'function'
          ? up.cost(rank)
          : Math.round((up.baseCost ?? up.cost ?? 40) * Math.pow(up.costScale || 1.45, rank));
        const canBuy = !isMax && gold >= cost;
        const iconHtml = up.iconImg
          ? `<img class="rpg-upgrade-icon" src="./${escapeHtml(up.iconImg)}" alt="" width="44" height="44" />`
          : '';
        return `
          <div class="rpg-upgrade-card">
            <div class="rpg-upgrade-row">
              ${iconHtml}
              <div class="rpg-upgrade-info">
                <div class="rpg-upgrade-top">
                  <span class="rpg-upgrade-name">${escapeHtml(pickText(up.name, lang) || up.id)}</span>
                  <span class="rpg-upgrade-rank">${rank}/${maxRank}</span>
                </div>
                <p class="rpg-upgrade-desc">${escapeHtml(pickText(up.desc || up.description, lang))}</p>
              </div>
            </div>
            <div class="rpg-upgrade-foot">
              <span class="rpg-upgrade-cost">${isMax ? escapeHtml(t.maxed) : `${cost} G`}</span>
              <button type="button" class="rpg-btn rpg-btn--sm ${canBuy ? 'rpg-btn--primary' : ''}" data-buy="${escapeHtml(up.id)}" ${canBuy ? '' : 'disabled'}>
                ${escapeHtml(isMax ? t.maxed : t.buy)}
              </button>
            </div>
          </div>
        `;
      }).join('');

      el.overlayBackdrop.innerHTML = `
        <div class="rpg-card rpg-card--wide" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.shrineTitle)}">
          <div class="rpg-card-head">
            <h2 class="rpg-card-title">${escapeHtml(t.shrineTitle)} · ${gold} G</h2>
            <button type="button" class="rpg-icon-btn" data-act="closeModal" aria-label="${escapeHtml(t.close)}">${ICONS.close}</button>
          </div>
          <div class="rpg-shrine-heal-row">
            <span class="rpg-shrine-heal-copy">${escapeHtml(t.shrineHealDesc)}</span>
            <button type="button" class="rpg-btn rpg-btn--sm rpg-btn--primary" data-act="heal">${escapeHtml(t.shrineHealBtn)}</button>
          </div>
          <div class="rpg-upgrade-list">${upgradeCards}</div>
        </div>
      `;
    }

    const focusTarget = el.overlayBackdrop.querySelector('button.rpg-btn--primary, button:not(:disabled)');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function update(snapshot) {
    if (!snapshot) return;
    lastSnapshot = snapshot;

    const nextLang = snapshot.lang === 'en' ? 'en' : 'vi';
    if (nextLang !== lang) {
      lang = nextLang;
      renderStaticLabels();
      lastSkillSignature = '';
    }
    const t = getText(lang);

    if (snapshot.activeModal && snapshot.activeModal !== 'map') {
      localMapOpen = false;
    }

    const isTitle = snapshot.mode === 'title';
    const showGameplayHud = !isTitle;
    el.topbar.classList.toggle('rpg-hidden', isTitle);
    el.bottomArea.classList.toggle('rpg-hidden', !showGameplayHud);
    el.touchLeft.classList.toggle('rpg-hidden', !showGameplayHud);
    el.touchRight.classList.toggle('rpg-hidden', !showGameplayHud);

    const player = snapshot.player || {};
    const hp = Math.max(0, Math.round(player.hp ?? 0));
    const maxHp = Math.max(1, Math.round(player.maxHp ?? 100));
    const shield = Math.max(0, Math.round(player.shield ?? 0));
    const mp = Math.max(0, Math.round(player.mp ?? 0));
    const maxMp = Math.max(1, Math.round(player.maxMp ?? 60));
    const xp = Math.max(0, player.xp ?? 0);
    const xpNeeded = Math.max(1, player.xpNeeded ?? 100);

    el.lvl.textContent = String(player.level || 1);
    el.hpFill.style.width = `${clampPct(hp, maxHp)}%`;
    el.shieldFill.style.width = `${clampPct(shield, maxHp)}%`;
    el.hpText.textContent = shield > 0 ? `${hp}+${shield}/${maxHp}` : `${hp}/${maxHp}`;
    el.mpFill.style.width = `${clampPct(mp, maxMp)}%`;
    el.mpText.textContent = `${mp}/${maxMp}`;
    el.xpFill.style.width = `${clampPct(xp, xpNeeded)}%`;
    el.gold.textContent = String(player.gold ?? 0);

    const stage = snapshot.stage || CANON_STAGES[snapshot.stageIndex || 0] || CANON_STAGES[0];
    el.stageName.textContent = pickText(stage.name, lang) || '—';
    const totalWaves = snapshot.totalWaves ?? 3;
    const waveIdx = snapshot.waveIndex ?? 0;
    const displayWave = Math.min(totalWaves, waveIdx + 1);
    el.waveLabel.textContent = `${t.wave} ${displayWave}/${totalWaves}`;
    renderWavePips(totalWaves, waveIdx, Boolean(snapshot.waveCleared));

    el.muteBtn.innerHTML = snapshot.muted ? ICONS.soundOff : ICONS.soundOn;

    // Combo
    const combo = player.combo ?? 0;
    el.comboBadge.classList.toggle('rpg-hidden', !showGameplayHud || combo < 2);
    if (combo >= 2) el.comboNum.textContent = String(combo);

    // Boss bar
    const boss = snapshot.boss;
    const showBoss = showGameplayHud && boss && (boss.hp ?? 0) > 0;
    el.bossWrap.classList.toggle('rpg-hidden', !showBoss);
    if (showBoss) {
      el.bossWrap.classList.toggle('is-staggered', Boolean(boss.staggered));
      el.bossName.textContent = pickText(boss.name, lang);
      el.bossTitle.textContent = pickText(boss.title, lang);
      const bHp = Math.max(0, Math.round(boss.hp));
      const bMax = Math.max(1, Math.round(boss.maxHp || 1));
      el.bossFill.style.width = `${clampPct(bHp, bMax)}%`;
      el.bossHpText.textContent = `${bHp}/${bMax}`;
      el.bossTag.classList.toggle('rpg-hidden', !boss.staggered);
      el.bossTag.textContent = t.bossStaggered;
      const line = pickText(boss.enrageLine, lang);
      el.bossLine.classList.toggle('rpg-hidden', !line);
      if (line) el.bossLine.textContent = `“${line}”`;
    }

    // Banner
    const banner = snapshot.banner;
    el.banner.classList.toggle('rpg-hidden', !banner || !banner.title);
    if (banner && banner.title) {
      el.banner.className = `rpg-banner rpg-banner--${banner.tone || 'normal'}`;
      el.bannerTitle.textContent = pickText(banner.title, lang);
      const sub = pickText(banner.subtitle, lang);
      el.bannerSub.classList.toggle('rpg-hidden', !sub);
      if (sub) el.bannerSub.textContent = sub;
    }

    // Interact prompt
    const hasPrompt = showGameplayHud && !snapshot.activeModal && !localMapOpen && (snapshot.nearPortal || snapshot.nearNpc);
    el.promptBtn.classList.toggle('rpg-hidden', !hasPrompt);
    if (hasPrompt) {
      el.promptText.textContent = snapshot.nearPortal ? t.interactPortal : t.interactNpc;
    }

    // Skills
    const skills = Array.isArray(snapshot.skills) && snapshot.skills.length ? snapshot.skills : SKILLS_DATA;
    const skillSig = skills.map((s) => `${s.id}:${s.mpCost ?? s.mp ?? 0}`).join('|');
    if (skillSig !== lastSkillSignature) {
      lastSkillSignature = skillSig;
      buildSkillDock(skills);
    }

    const cooldowns = player.cooldowns || {};
    for (const sk of skills) {
      const ref = skillButtons.get(sk.id);
      if (!ref) continue;
      const cd = cooldowns[sk.id];
      const rem = cd && cd.remaining > 0 ? cd.remaining : 0;
      const dur = cd && cd.duration > 0 ? cd.duration : 1;
      const pct = rem > 0 ? Math.min(100, (rem / dur) * 100) : 0;
      ref.btn.style.setProperty('--cd-pct', pct.toFixed(1));
      ref.btn.classList.toggle('is-cooldown', rem > 0.04);
      ref.num.textContent = rem > 0.04 ? (rem >= 10 ? Math.ceil(rem) : rem.toFixed(1)) : '';
      const cost = sk.mpCost ?? sk.mp ?? 0;
      ref.btn.classList.toggle('is-low-mp', cost > 0 && mp < cost);
    }

    renderOverlay(snapshot);
  }

  function handleClick(e) {
    const buyBtn = e.target.closest('[data-buy]');
    if (buyBtn && !buyBtn.disabled) {
      actions.onBuyUpgrade?.(buyBtn.dataset.buy);
      return;
    }

    const stageBtn = e.target.closest('[data-select-stage]');
    if (stageBtn && !stageBtn.disabled) {
      localMapOpen = false;
      actions.onSelectStage?.(stageBtn.dataset.selectStage);
      if (lastSnapshot) update(lastSnapshot);
      return;
    }

    const skillBtn = e.target.closest('[data-skill]');
    if (skillBtn) {
      actions.onSkill?.(skillBtn.dataset.skill);
      return;
    }

    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const act = actBtn.dataset.act;
    switch (act) {
      case 'start': actions.onStart?.(); break;
      case 'nextStage': actions.onNextStage?.(); break;
      case 'retryStage': actions.onRetryStage?.(); break;
      case 'resume':
        localMapOpen = false;
        if (lastSnapshot?.activeModal) {
          actions.onCloseModal?.();
        } else if (lastSnapshot?.mode === 'paused') {
          actions.onTogglePause?.();
        }
        if (lastSnapshot) update(lastSnapshot);
        break;
      case 'closeModal':
        localMapOpen = false;
        actions.onCloseModal?.();
        if (lastSnapshot) update(lastSnapshot);
        break;
      case 'pause':
        localMapOpen = false;
        actions.onTogglePause?.();
        break;
      case 'map':
        actions.onToggleMap?.();
        break;
      case 'mute': actions.onToggleMute?.(); break;
      case 'lang': actions.onToggleLang?.(); break;
      case 'heal': actions.onHeal?.(); break;
      case 'dash': actions.onDash?.(); break;
      case 'interact': actions.onInteract?.(); break;
      default: break;
    }
  }

  // Touch hold buttons (← → Jump)
  const activePointers = new Map();
  function handlePointerDown(e) {
    const holdBtn = e.target.closest('[data-hold]');
    if (!holdBtn) return;
    e.preventDefault();
    const key = holdBtn.dataset.hold;
    holdBtn.setPointerCapture?.(e.pointerId);
    holdBtn.classList.add('is-pressed');
    activePointers.set(e.pointerId, { btn: holdBtn, key });
    actions.onInput?.(key, true);
  }

  function releasePointer(e) {
    const entry = activePointers.get(e.pointerId);
    if (!entry) return;
    activePointers.delete(e.pointerId);
    entry.btn.classList.remove('is-pressed');
    actions.onInput?.(entry.key, false);
  }

  rootEl.addEventListener('click', handleClick);
  rootEl.addEventListener('pointerdown', handlePointerDown);
  rootEl.addEventListener('pointerup', releasePointer);
  rootEl.addEventListener('pointercancel', releasePointer);
  rootEl.addEventListener('lostpointercapture', releasePointer);

  renderStaticLabels();
  buildSkillDock(SKILLS_DATA);

  return {
    update,
    toggleLocalMap() {
      localMapOpen = !localMapOpen;
      if (lastSnapshot) update(lastSnapshot);
      return localMapOpen;
    },
    closeLocalMap() {
      if (!localMapOpen) return false;
      localMapOpen = false;
      if (lastSnapshot) update(lastSnapshot);
      return true;
    },
    isLocalMapOpen() {
      return localMapOpen;
    },
    destroy() {
      rootEl.removeEventListener('click', handleClick);
      rootEl.removeEventListener('pointerdown', handlePointerDown);
      rootEl.removeEventListener('pointerup', releasePointer);
      rootEl.removeEventListener('pointercancel', releasePointer);
      rootEl.removeEventListener('lostpointercapture', releasePointer);
      for (const entry of activePointers.values()) {
        actions.onInput?.(entry.key, false);
      }
      activePointers.clear();
    },
  };
}
