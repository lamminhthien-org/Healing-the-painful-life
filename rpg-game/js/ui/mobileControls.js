/* ---------- Echoes of the Path — Mobile Touch Joystick & MOBA/MMO Skill Arc ---------- */
import { SKILLS_DATA } from '../data/rpgConfig.js';

const DEFAULT_JOYSTICK_RADIUS = 58;
const KNOB_MAX_TRAVEL = 38;
const DEADZONE = 0.16;
const RUN_THRESHOLD = 0.68;
const JUMP_TRIGGER_Y = -0.64;
const JUMP_RELEASE_Y = -0.44;

const SKILL_ARC_LAYOUT = [
  { id: 'slash', cls: 'rpg-moba-btn--attack', role: 'attack' },
  { id: 'bolt', cls: 'rpg-moba-btn--s1', role: 'skill' },
  { id: 'tempest', cls: 'rpg-moba-btn--s2', role: 'skill' },
  { id: 'sanctuary', cls: 'rpg-moba-btn--s3', role: 'skill' },
  { id: 'judgment', cls: 'rpg-moba-btn--ult', role: 'skill' },
];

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

export function createMobileControls(rootEl, icons, actions = {}) {
  let lang = 'vi';
  let lastSkillSig = '';

  const container = document.createElement('div');
  container.className = 'rpg-mobile-controls rpg-hidden';
  container.setAttribute('data-el', 'mobileControls');
  container.innerHTML = `
    <div class="rpg-joy-zone" data-el="joyZone" aria-label="Movement joystick">
      <div class="rpg-joy-base" data-el="joyBase">
        <span class="rpg-joy-ring-glow" data-el="joyGlow"></span>
        <span class="rpg-joy-tick rpg-joy-tick--up" aria-hidden="true">${icons.jump}</span>
        <span class="rpg-joy-tick rpg-joy-tick--left" aria-hidden="true">${icons.left}</span>
        <span class="rpg-joy-tick rpg-joy-tick--right" aria-hidden="true">${icons.right}</span>
        <div class="rpg-joy-knob" data-el="joyKnob">
          <span class="rpg-joy-knob-core"></span>
        </div>
      </div>
    </div>

    <div class="rpg-moba-pad" data-el="mobaPad" role="toolbar" aria-label="Combat controls"></div>
  `;
  rootEl.appendChild(container);

  const q = (sel) => container.querySelector(sel);
  const joyZone = q('[data-el="joyZone"]');
  const joyBase = q('[data-el="joyBase"]');
  const joyGlow = q('[data-el="joyGlow"]');
  const joyKnob = q('[data-el="joyKnob"]');
  const mobaPad = q('[data-el="mobaPad"]');

  let skillButtons = new Map();
  let dashBtn = null;
  let dashCdNum = null;
  let activeJoyPointer = null;
  let joyCenterX = 0;
  let joyCenterY = 0;
  let joyRadius = DEFAULT_JOYSTICK_RADIUS;
  let stickDir = 0; // -1 | 0 | 1
  let stickRun = false;
  let stickJump = false;
  const activeButtons = new Map();

  function buildPad(skills) {
    const list = Array.isArray(skills) && skills.length ? skills : SKILLS_DATA;
    const byId = new Map(list.map((s) => [s.id, s]));
    const dashLabel = lang === 'en' ? 'Dash' : 'Lướt';
    const jumpLabel = lang === 'en' ? 'Jump' : 'Nhảy';
    const skillParts = [];

    for (const slot of SKILL_ARC_LAYOUT) {
      const sk = byId.get(slot.id);
      if (!sk) continue;
      const mp = sk.mpCost ?? sk.mp ?? 0;
      const label = escapeHtml(pickText(sk.name, lang) || sk.id);
      const icon = icons[sk.id] || icons.slash;
      const isAttack = slot.role === 'attack';
      skillParts.push(`
        <button
          type="button"
          class="rpg-moba-btn ${slot.cls}"
          data-moba-role="${slot.role}"
          data-moba-skill="${escapeHtml(sk.id)}"
          aria-label="${label}"
          title="${label}"
        >
          ${icon}
          <span class="rpg-skill-cd-sweep"><span class="rpg-skill-cd-num"></span></span>
          ${!isAttack && mp > 0 ? `<span class="rpg-skill-mp">${mp}</span>` : ''}
        </button>
      `);
    }

    skillParts.push(`
      <button type="button" class="rpg-moba-btn rpg-moba-btn--dash" data-moba-role="dash" aria-label="${dashLabel}" title="${dashLabel}">
        ${icons.dash}
        <span class="rpg-skill-cd-sweep"><span class="rpg-skill-cd-num"></span></span>
      </button>
      <button type="button" class="rpg-moba-btn rpg-moba-btn--jump" data-moba-role="jump" aria-label="${jumpLabel}" title="${jumpLabel}">
        ${icons.jump}
      </button>
    `);

    mobaPad.innerHTML = skillParts.join('');
    skillButtons = new Map();
    mobaPad.querySelectorAll('[data-moba-skill]').forEach((btn) => {
      skillButtons.set(btn.dataset.mobaSkill, {
        btn,
        num: btn.querySelector('.rpg-skill-cd-num'),
      });
    });
    dashBtn = mobaPad.querySelector('[data-moba-role="dash"]');
    dashCdNum = dashBtn?.querySelector('.rpg-skill-cd-num') || null;
  }

  function applyStickState(nextDir, nextRun, nextJump) {
    if (nextDir !== stickDir) {
      stickDir = nextDir;
      actions.onInput?.('left', nextDir < 0);
      actions.onInput?.('right', nextDir > 0);
    }
    if (nextRun !== stickRun) {
      stickRun = nextRun;
      actions.onInput?.('run', nextRun);
    }
    if (nextJump !== stickJump) {
      stickJump = nextJump;
      actions.onInput?.('jump', nextJump);
    }
  }

  function resetJoystickVisual() {
    joyBase.classList.remove('is-active', 'is-running', 'dir-left', 'dir-right', 'dir-up');
    joyKnob.style.transform = 'translate3d(0px, 0px, 0px)';
    joyGlow.style.transform = 'rotate(0deg)';
    joyGlow.style.opacity = '0';
  }

  function releaseJoystick() {
    activeJoyPointer = null;
    applyStickState(0, false, false);
    resetJoystickVisual();
  }

  function updateJoystickFromPoint(clientX, clientY) {
    const rawDx = clientX - joyCenterX;
    const rawDy = clientY - joyCenterY;
    const dist = Math.hypot(rawDx, rawDy);
    const maxTravel = Math.min(KNOB_MAX_TRAVEL, joyRadius * 0.72);
    const clampedDist = Math.min(dist, maxTravel);
    const angle = Math.atan2(rawDy, rawDx);

    const knobX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const knobY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;
    joyKnob.style.transform = `translate3d(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px, 0px)`;

    const normX = maxTravel > 0 ? knobX / maxTravel : 0;
    const normY = maxTravel > 0 ? knobY / maxTravel : 0;
    const absX = Math.abs(normX);

    const nextDir = absX >= DEADZONE ? (normX > 0 ? 1 : -1) : 0;
    const nextRun = absX >= RUN_THRESHOLD;
    const nextJump = stickJump ? normY <= JUMP_RELEASE_Y : normY <= JUMP_TRIGGER_Y;

    joyBase.classList.toggle('is-running', nextRun);
    joyBase.classList.toggle('dir-left', nextDir < 0);
    joyBase.classList.toggle('dir-right', nextDir > 0);
    joyBase.classList.toggle('dir-up', nextJump);

    if (dist > 6) {
      joyGlow.style.opacity = String(Math.min(1, clampedDist / maxTravel));
      joyGlow.style.transform = `rotate(${(angle * 180) / Math.PI}deg)`;
    } else {
      joyGlow.style.opacity = '0';
    }

    applyStickState(nextDir, nextRun, nextJump);
  }

  function safeCapture(el, pointerId) {
    try { el?.setPointerCapture?.(pointerId); } catch (_) {}
  }

  function onJoyPointerDown(e) {
    if (activeJoyPointer !== null) return;
    e.preventDefault();
    const rect = joyBase.getBoundingClientRect();
    joyCenterX = rect.left + rect.width / 2;
    joyCenterY = rect.top + rect.height / 2;
    joyRadius = Math.max(40, rect.width / 2);
    activeJoyPointer = e.pointerId;
    safeCapture(joyZone, e.pointerId);
    joyBase.classList.add('is-active');
    updateJoystickFromPoint(e.clientX, e.clientY);
  }

  function onJoyPointerMove(e) {
    if (e.pointerId !== activeJoyPointer) return;
    e.preventDefault();
    updateJoystickFromPoint(e.clientX, e.clientY);
  }

  function onJoyPointerUp(e) {
    if (e.pointerId !== activeJoyPointer) return;
    releaseJoystick();
  }

  function onPadPointerDown(e) {
    const btn = e.target.closest('[data-moba-role]');
    if (!btn) return;
    e.preventDefault();
    const role = btn.dataset.mobaRole;
    safeCapture(btn, e.pointerId);
    btn.classList.add('is-pressed');

    if (role === 'attack') {
      activeButtons.set(e.pointerId, { btn, role: 'attack' });
      actions.onInput?.('attack', true);
    } else if (role === 'jump') {
      activeButtons.set(e.pointerId, { btn, role: 'jump' });
      actions.onInput?.('jump', true);
    } else if (role === 'dash') {
      activeButtons.set(e.pointerId, { btn, role: 'tap' });
      actions.onDash?.();
    } else if (role === 'skill') {
      activeButtons.set(e.pointerId, { btn, role: 'tap' });
      actions.onSkill?.(btn.dataset.mobaSkill);
    }
  }

  function releasePadPointer(e) {
    const entry = activeButtons.get(e.pointerId);
    if (!entry) return;
    activeButtons.delete(e.pointerId);
    entry.btn.classList.remove('is-pressed');
    if (entry.role === 'attack') {
      actions.onInput?.('attack', false);
    } else if (entry.role === 'jump') {
      actions.onInput?.('jump', false);
    }
  }

  function releaseAll() {
    if (activeJoyPointer !== null || stickDir !== 0 || stickRun || stickJump) {
      releaseJoystick();
    }
    for (const entry of activeButtons.values()) {
      entry.btn.classList.remove('is-pressed');
      if (entry.role === 'attack') actions.onInput?.('attack', false);
      if (entry.role === 'jump') actions.onInput?.('jump', false);
    }
    activeButtons.clear();
  }

  function updateCooldownButton(btn, numEl, rem, dur, isLowMp = false) {
    if (!btn) return;
    const pct = rem > 0 && dur > 0 ? Math.min(100, (rem / dur) * 100) : 0;
    btn.style.setProperty('--cd-pct', pct.toFixed(1));
    btn.classList.toggle('is-cooldown', rem > 0.04);
    if (numEl) {
      numEl.textContent = rem > 0.04 ? (rem >= 10 ? Math.ceil(rem) : rem.toFixed(1)) : '';
    }
    btn.classList.toggle('is-low-mp', Boolean(isLowMp));
  }

  function update(snapshot, nextLang) {
    if (!snapshot) return;
    const effectiveLang = nextLang === 'en' ? 'en' : 'vi';
    if (effectiveLang !== lang) {
      lang = effectiveLang;
      lastSkillSig = '';
    }

    const show = snapshot.mode === 'playing' && !snapshot.activeModal;
    const wasHidden = container.classList.contains('rpg-hidden');
    container.classList.toggle('rpg-hidden', !show);
    if (!show && !wasHidden) {
      releaseAll();
    }

    const skills = Array.isArray(snapshot.skills) && snapshot.skills.length ? snapshot.skills : SKILLS_DATA;
    const sig = skills.map((s) => `${s.id}:${s.mpCost ?? s.mp ?? 0}`).join('|');
    if (sig !== lastSkillSig) {
      lastSkillSig = sig;
      buildPad(skills);
    }

    const player = snapshot.player || {};
    const mp = Math.max(0, Math.round(player.mp ?? 0));
    const cooldowns = player.cooldowns || {};

    for (const sk of skills) {
      const ref = skillButtons.get(sk.id);
      if (!ref) continue;
      const cdVal = cooldowns[sk.id];
      const rem = typeof cdVal === 'number' ? cdVal : (cdVal?.remaining ?? 0);
      const dur = typeof cdVal === 'number' ? (sk.cooldown || 1) : (cdVal?.duration || sk.cooldown || 1);
      const cost = sk.mpCost ?? sk.mp ?? 0;
      updateCooldownButton(ref.btn, ref.num, rem, dur, cost > 0 && mp < cost);
    }

    if (dashBtn) {
      const dCd = cooldowns.dash;
      const dRem = typeof dCd === 'number' ? dCd : (dCd?.remaining ?? 0);
      const dDur = typeof dCd === 'number' ? 0.9 : (dCd?.duration || 0.9);
      updateCooldownButton(dashBtn, dashCdNum, dRem, dDur, false);
    }
  }

  joyZone.addEventListener('pointerdown', onJoyPointerDown);
  joyZone.addEventListener('pointermove', onJoyPointerMove);
  joyZone.addEventListener('pointerup', onJoyPointerUp);
  joyZone.addEventListener('pointercancel', onJoyPointerUp);
  joyZone.addEventListener('lostpointercapture', onJoyPointerUp);

  mobaPad.addEventListener('pointerdown', onPadPointerDown);
  mobaPad.addEventListener('pointerup', releasePadPointer);
  mobaPad.addEventListener('pointercancel', releasePadPointer);
  mobaPad.addEventListener('lostpointercapture', releasePadPointer);

  buildPad(SKILLS_DATA);

  return {
    update,
    releaseAll,
    destroy() {
      releaseAll();
      joyZone.removeEventListener('pointerdown', onJoyPointerDown);
      joyZone.removeEventListener('pointermove', onJoyPointerMove);
      joyZone.removeEventListener('pointerup', onJoyPointerUp);
      joyZone.removeEventListener('pointercancel', onJoyPointerUp);
      joyZone.removeEventListener('lostpointercapture', onJoyPointerUp);

      mobaPad.removeEventListener('pointerdown', onPadPointerDown);
      mobaPad.removeEventListener('pointerup', releasePadPointer);
      mobaPad.removeEventListener('pointercancel', releasePadPointer);
      mobaPad.removeEventListener('lostpointercapture', releasePadPointer);
      container.remove();
    },
  };
}
