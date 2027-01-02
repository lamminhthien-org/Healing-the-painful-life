/* ---------- Secret Realm — Bootstrap & Input Controller ---------- */
import { createGameEngine } from './core/gameEngine.js';
import { createRpgHud } from './ui/rpgHud.js';

const canvas = document.getElementById('rpg-canvas');
const hudRoot = document.getElementById('rpg-hud');

if (canvas && hudRoot) {
  let latestSnapshot = null;
  let engine = null;
  let hud = null;

  const heldKeys = new Set();

  function releaseAllInputs() {
    heldKeys.clear();
    hud?.releaseTouchInputs?.();
    if (!engine) return;
    engine.setInput('left', false);
    engine.setInput('right', false);
    engine.setInput('jump', false);
    engine.setInput('run', false);
    engine.setInput('dash', false);
    engine.setInput('interact', false);
    engine.setInput('attack', false);
  }

  function handleToggleMap() {
    if (!engine) return;
    if (typeof engine.toggleMap === 'function') {
      engine.toggleMap();
    } else if (typeof engine.openModal === 'function') {
      if (latestSnapshot?.activeModal === 'map') {
        engine.closeModal?.();
      } else {
        engine.openModal('map');
      }
    } else {
      hud?.toggleLocalMap();
    }
    releaseAllInputs();
  }

  hud = createRpgHud(hudRoot, {
    onStart: () => engine?.startGame(),
    onSelectStage: (biomeId) => engine?.selectStage(biomeId),
    onNextStage: () => engine?.nextStage(),
    onRetryStage: () => engine?.retryStage(),
    onTogglePause: () => engine?.togglePause(),
    onCloseModal: () => {
      if (hud?.closeLocalMap()) return;
      engine?.closeModal();
    },
    onToggleMap: handleToggleMap,
    onToggleMute: () => engine?.toggleMute(),
    onToggleLang: () => engine?.toggleLang(),
    onHeal: () => engine?.healAtShrine(),
    onBuyUpgrade: (id) => engine?.buyUpgrade(id),
    onSkill: (skillId) => engine?.triggerSkill(skillId),
    onDash: () => engine?.triggerDash(),
    onInteract: () => engine?.triggerInteract(),
    onInput: (key, pressed) => engine?.setInput(key, pressed),
  });

  engine = createGameEngine(canvas, (snapshot) => {
    latestSnapshot = snapshot;
    hud.update(snapshot);
  });

  const SKILL_BINDINGS = {
    KeyJ: 'slash',
    KeyZ: 'slash',
    KeyK: 'bolt',
    KeyX: 'bolt',
    KeyL: 'tempest',
    KeyC: 'tempest',
    KeyU: 'sanctuary',
    KeyQ: 'sanctuary',
    KeyI: 'judgment',
    KeyE: 'judgment',
  };

  function isEditableTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function hasActiveModal() {
    return Boolean(hud?.isLocalMapOpen() || latestSnapshot?.activeModal);
  }

  function onKeyDown(e) {
    if (isEditableTarget(e.target)) return;
    const code = e.code;

    if (
      code === 'Space' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown'
    ) {
      e.preventDefault();
    }

    if (code === 'Escape' || e.key === 'Escape' || code === 'KeyP') {
      if (e.repeat) return;
      e.preventDefault();
      if (hud?.closeLocalMap()) {
        releaseAllInputs();
        return;
      }
      if (latestSnapshot?.activeModal) {
        engine.closeModal();
      } else if (latestSnapshot?.mode === 'playing' || latestSnapshot?.mode === 'paused') {
        engine.togglePause();
      }
      releaseAllInputs();
      return;
    }

    if (code === 'KeyM' && !e.repeat) {
      handleToggleMap();
      return;
    }

    // Allow Enter/Space to start on title screen
    if (latestSnapshot?.mode === 'title' && !hasActiveModal() && (code === 'Enter' || code === 'Space') && !e.repeat) {
      engine.startGame();
      return;
    }

    if (hasActiveModal() || latestSnapshot?.mode !== 'playing') return;

    if (code === 'ArrowLeft' || code === 'KeyA') {
      heldKeys.add(code);
      engine.setInput('left', true);
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      heldKeys.add(code);
      engine.setInput('right', true);
    } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      heldKeys.add(code);
      engine.setInput('jump', true);
    } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
      heldKeys.add(code);
      engine.setInput('run', true);
      if (!e.repeat) engine.triggerDash();
    } else if (code === 'KeyF' && !e.repeat) {
      engine.triggerInteract();
    } else if (SKILL_BINDINGS[code] && !e.repeat) {
      engine.triggerSkill(SKILL_BINDINGS[code]);
    }
  }

  function onKeyUp(e) {
    const code = e.code;
    heldKeys.delete(code);

    if (code === 'ArrowLeft' || code === 'KeyA') {
      if (!heldKeys.has('ArrowLeft') && !heldKeys.has('KeyA')) {
        engine.setInput('left', false);
      }
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      if (!heldKeys.has('ArrowRight') && !heldKeys.has('KeyD')) {
        engine.setInput('right', false);
      }
    } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (!heldKeys.has('Space') && !heldKeys.has('ArrowUp') && !heldKeys.has('KeyW')) {
        engine.setInput('jump', false);
      }
    } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
      if (!heldKeys.has('ShiftLeft') && !heldKeys.has('ShiftRight')) {
        engine.setInput('run', false);
      }
    }
  }

  function onCanvasPointerDown(e) {
    if (e.button !== 0) return;
    if (hasActiveModal() || latestSnapshot?.mode !== 'playing') return;
    engine.triggerSkill('slash');
  }

  function onVisibilityChange() {
    if (document.hidden) releaseAllInputs();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', releaseAllInputs);
  document.addEventListener('visibilitychange', onVisibilityChange);
  canvas.addEventListener('pointerdown', onCanvasPointerDown);

  const cleanup = () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', releaseAllInputs);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    canvas.removeEventListener('pointerdown', onCanvasPointerDown);
    hud.destroy();
    engine.destroy();
  };
  window.addEventListener('pagehide', cleanup, { once: true });

  engine.start();
}
