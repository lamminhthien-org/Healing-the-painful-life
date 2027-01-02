import { create } from 'zustand';
import { DEFAULT_SFX_OPTIONS } from '../data/audioConfig.js';

const STORAGE_LANG_KEY = 'calm_world_lang';
const STORAGE_TEXT_BOXES_KEY = 'calm_world_text_boxes';

function readInitialTextBoxes() {
  try {
    return window.localStorage.getItem(STORAGE_TEXT_BOXES_KEY) === 'true';
  } catch {
    return false;
  }
}

function readInitialLang() {
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    // ignore storage errors
  }
  const nav = (navigator.language || '').toLowerCase();
  return nav.startsWith('en') ? 'en' : 'vi';
}

export const useGameStore = create((set) => ({
  // Core world state
  lang: readInitialLang(),
  biome: 'meadow',
  time: 'dawn',
  weather: 'clear',
  soft: false,
  textBoxes: readInitialTextBoxes(),
  autoWalk: false,
  hudHidden: false,
  canvasActive: true,
  isMobile: typeof window !== 'undefined' ? window.innerWidth <= 900 : false,

  // Active popover panel: null | 'menu' | 'audio' | 'breath' | 'story' | 'mood' | 'release' | 'support' | 'biome' | 'weather'
  activePanel: null,

  // Character emotion
  moodMode: 'auto', // 'auto' | 'calm' | 'happy' | 'sad' | 'angry' | 'crying'
  currentEmotion: 'calm',
  moodReason: '',

  // Audio state
  muted: false,
  musicVol: 45,
  ambVol: 70,
  sfxVol: 50,
  sfxOptions: { ...DEFAULT_SFX_OPTIONS },
  trackKey: '',
  trackTitle: 'Morning',
  trackMeta: 'Kevin MacLeod · CC BY 4.0',
  trackIndex: 0,
  trackTotal: 21,
  sleepTimerMins: 0, // 0 = off, else 10 | 20 | 30
  sleepTimerRemaining: 0, // seconds remaining

  // Breathing & grounding panel state
  breathPattern: '4-4-6',
  breathRunning: false,
  breathPhaseKey: 'breathReady',
  breathPhaseSecs: 0.5,
  breathCount: '',
  breathScale: 1,
  breathSoundEnabled: true,
  breathCycles: 0,
  breathAffirmation: '',
  groundingStep: 0,

  // Accessibility preference (updated dynamically via matchMedia)
  reducedMotion: typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false,

  // Floating release thought pills (rendered above Canvas 2D)
  releaseOrbs: [],

  // Story panel state
  storyIndex: 0,
  storyHeading: '',
  storyBody: '',
  storySource: '',

  // Feedback overlays
  toastText: '',
  toastVisible: false,
  signBannerText: '',
  signBannerVisible: false,
  keyHintHidden: false,

  // Actions called by React UI or bridged to game loop via callbacks
  actions: {},
  registerActions: (actions) => set({ actions }),

  setStatePatch: (patch) => set(patch),
  setLang: (lang) => {
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
    set({ lang });
  },
  setTextBoxes: (enabled) => {
    const textBoxes = Boolean(enabled);
    try {
      window.localStorage.setItem(STORAGE_TEXT_BOXES_KEY, String(textBoxes));
    } catch {
      // ignore storage errors
    }
    set({ textBoxes });
  },
  setActivePanel: (panel) => set((state) => ({
    activePanel: state.activePanel === panel ? null : panel,
  })),
  closePanel: (panel) => set((state) => ({
    activePanel: !panel || state.activePanel === panel ? null : state.activePanel,
  })),
}));
