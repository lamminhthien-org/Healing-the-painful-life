import { create } from 'zustand';

const STORAGE_LANG_KEY = 'calm_world_lang';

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
  textBoxes: false,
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
  sfxVol: 50,
  trackTitle: 'Morning',
  trackMeta: 'Kevin MacLeod · CC BY 4.0',

  // Breathing panel state
  breathPattern: '4-4-6',
  breathRunning: false,
  breathPhaseKey: 'breathReady',
  breathCount: '',
  breathScale: 1,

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
  setActivePanel: (panel) => set((state) => ({
    activePanel: state.activePanel === panel ? null : panel,
  })),
  closePanel: (panel) => set((state) => ({
    activePanel: !panel || state.activePanel === panel ? null : state.activePanel,
  })),
}));
