(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});
  const { EMOTION_KEYS, EMOTION_ICONS, I18N } = CW;

  /* ---------- Emotion Engine ---------- */
  function createEmotionController({
    state,
    t,
    getCurrentLang,
    getActiveTime,
    playerWrap,
    playerSpriteWrap,
    moodIconEl,
    moodLabelEl,
    moodReasonEl,
    moodButtons,
  }) {
    function getEmotionLabel(emotion) {
      const keyMap = {
        calm: 'moodCalm',
        happy: 'moodHappy',
        sad: 'moodSad',
        angry: 'moodAngry',
        crying: 'moodCrying',
      };
      return t(keyMap[emotion] || 'moodCalm');
    }

    function getMoodReasonText(reasonKey) {
      const dict = I18N[getCurrentLang()].moodReason;
      if (dict && dict[reasonKey]) return dict[reasonKey];
      const fallback = I18N.en.moodReason;
      return (fallback && fallback[reasonKey]) || '';
    }

    function getSceneBaseEmotion() {
      const time = getActiveTime();
      const weather = state.activeWeather;
      const biome = state.activeBiome;
      if (weather === 'storm') {
        return { emotion: time === 'night' ? 'crying' : 'sad', reason: 'sceneThunder' };
      }
      if (biome === 'storm') {
        return { emotion: time === 'dawn' ? 'sad' : 'crying', reason: 'sceneStorm' };
      }
      if (biome === 'ruins') {
        return { emotion: time === 'night' ? 'crying' : 'sad', reason: 'sceneRuins' };
      }
      if (biome === 'gale') {
        return { emotion: time === 'sunset' ? 'angry' : 'sad', reason: 'sceneGale' };
      }
      if (weather === 'rain' && time === 'night') {
        return { emotion: 'crying', reason: 'sceneRainNight' };
      }
      if (weather === 'rain') {
        return { emotion: 'sad', reason: 'sceneRain' };
      }
      if (weather === 'mist' && (biome === 'snow' || time === 'night')) {
        return { emotion: 'sad', reason: 'sceneMist' };
      }
      if (weather === 'windy' && biome === 'desert') {
        return { emotion: 'angry', reason: 'sceneWindyDesert' };
      }
      if (weather === 'clear' && time === 'dawn' && (biome === 'meadow' || biome === 'autumn' || biome === 'coast' || biome === 'asia')) {
        return { emotion: 'happy', reason: 'sceneDawnHappy' };
      }
      if (weather === 'clear' && time === 'sunset' && (biome === 'meadow' || biome === 'coast')) {
        return { emotion: 'happy', reason: 'sceneSunsetHappy' };
      }
      return { emotion: 'calm', reason: 'sceneCalm' };
    }

    function setEmotionOverride(emotion, reasonKey, durationSec, queue = [], priority = 2) {
      if (!EMOTION_KEYS.includes(emotion)) return;
      if (state.manualMood) return;
      const current = state.emotionOverride;
      if (current && current.priority > priority) return;
      state.emotionOverride = {
        emotion,
        reason: reasonKey,
        remaining: Math.max(0.2, durationSec),
        priority,
        queue: Array.isArray(queue) ? queue.slice() : [],
      };
      syncEmotionState();
    }

    function triggerNpcHappyEmotion() {
      if (state.manualMood) return;
      const current = state.emotionOverride;
      if (
        current &&
        (current.emotion === 'angry' || current.emotion === 'crying' || current.reason === 'story')
      ) {
        return;
      }
      setEmotionOverride('happy', 'npc', 2.8, [], 1);
    }

    function computeActiveEmotion() {
      if (state.manualMood && EMOTION_KEYS.includes(state.manualMood)) {
        return { emotion: state.manualMood, reason: 'manual' };
      }
      if (state.emotionOverride) {
        return {
          emotion: state.emotionOverride.emotion,
          reason: state.emotionOverride.reason,
        };
      }
      if (state.resting) {
        return { emotion: 'calm', reason: 'rest' };
      }
      return getSceneBaseEmotion();
    }

    function updateMoodHud(emotion, reasonKey, force = false) {
      const activeChoice = state.manualMood || 'auto';
      if (
        !force &&
        state.lastAppliedEmotion === emotion &&
        state.lastAppliedMoodReason === reasonKey &&
        state.lastAppliedManualMood === activeChoice
      ) {
        return;
      }
      state.lastAppliedEmotion = emotion;
      state.lastAppliedMoodReason = reasonKey;
      state.lastAppliedManualMood = activeChoice;

      if (playerWrap) playerWrap.dataset.emotion = emotion;
      if (playerSpriteWrap) playerSpriteWrap.dataset.emotion = emotion;
      if (moodIconEl) moodIconEl.textContent = EMOTION_ICONS[emotion] || EMOTION_ICONS.calm;
      if (moodLabelEl) moodLabelEl.textContent = getEmotionLabel(emotion);
      if (moodReasonEl) moodReasonEl.textContent = getMoodReasonText(reasonKey);
      if (moodButtons && moodButtons.length) {
        moodButtons.forEach((btn) => {
          const isActive = btn.dataset.moodBtn === activeChoice;
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });
      }
    }

    function syncEmotionState(force = false) {
      const next = computeActiveEmotion();
      state.currentEmotion = next.emotion;
      state.currentMoodReason = next.reason;
      updateMoodHud(next.emotion, next.reason, force);
    }

    function stepEmotionOverride(dt) {
      const ov = state.emotionOverride;
      if (ov && !state.manualMood) {
        ov.remaining -= dt;
        if (ov.remaining <= 0) {
          if (ov.queue && ov.queue.length > 0) {
            const nextStep = ov.queue.shift();
            state.emotionOverride = {
              emotion: nextStep.emotion,
              reason: nextStep.reason,
              remaining: Math.max(0.2, nextStep.duration),
              priority: typeof nextStep.priority === 'number' ? nextStep.priority : ov.priority,
              queue: ov.queue,
            };
          } else {
            state.emotionOverride = null;
          }
        }
      }
      syncEmotionState();
    }

    function bindEvents() {
      if (moodButtons && moodButtons.length) {
        moodButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const chosen = btn.dataset.moodBtn;
            if (chosen === 'auto') {
              state.manualMood = null;
            } else if (EMOTION_KEYS.includes(chosen)) {
              state.manualMood = chosen;
              state.emotionOverride = null;
            }
            syncEmotionState(true);
          });
        });
      }
    }

    return {
      getEmotionLabel,
      getMoodReasonText,
      getSceneBaseEmotion,
      setEmotionOverride,
      triggerNpcHappyEmotion,
      computeActiveEmotion,
      updateMoodHud,
      syncEmotionState,
      stepEmotionOverride,
      bindEvents,
    };
  }

  CW.createEmotionController = createEmotionController;
})();
