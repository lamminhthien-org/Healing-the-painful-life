import { LANG_STORAGE_KEY } from './constants.js';
import { vi } from './i18nVi.js';
import { en } from './i18nEn.js';

/* ---------- Bilingual i18n (EN / VI, zero-tracking local detection) ---------- */
export const I18N = { vi, en };

export function detectInitialLang() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'vi' || saved === 'en') return saved;
  } catch (_) {
    // Private browsing or blocked storage — continue silently
  }

  const locales = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ''];
  if (locales.some((loc) => typeof loc === 'string' && loc.toLowerCase().startsWith('vi'))) {
    return 'vi';
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === 'Asia/Ho_Chi_Minh' || tz === 'Asia/Saigon') {
      return 'vi';
    }
  } catch (_) {
    // Intl unavailable — fall through to English
  }

  return 'en';
}

export const getInitialLang = detectInitialLang;

export function t(lang, key, fallback = key) {
  const dict = I18N[lang] || I18N.en;
  if (dict && dict[key] !== undefined) return dict[key];
  if (I18N.en && I18N.en[key] !== undefined) return I18N.en[key];
  return fallback;
}

export function createTranslator(lang) {
  return (key, fallback) => t(lang, key, fallback);
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

export function getBiomeLabel(lang, biome) {
  return t(lang, `biome${capitalize(biome)}`, biome);
}

export function getWeatherLabel(lang, weather) {
  return t(lang, `weather${capitalize(weather)}`, weather);
}

export function getTimeLabel(lang, time) {
  return t(lang, `time${capitalize(time)}`, time);
}

export function getEmotionLabel(lang, emotion) {
  return t(lang, `mood${capitalize(emotion)}`, emotion);
}

export function getBiomeStories(lang, biome) {
  const dict = I18N[lang] || I18N.en;
  return dict?.stories?.biome?.[biome] || I18N.en?.stories?.biome?.[biome] || [];
}

export function getWeatherStories(lang, weather) {
  const dict = I18N[lang] || I18N.en;
  return dict?.stories?.weather?.[weather] || I18N.en?.stories?.weather?.[weather] || [];
}

export function getTimeStories(lang, time) {
  const dict = I18N[lang] || I18N.en;
  return dict?.stories?.time?.[time] || I18N.en?.stories?.time?.[time] || [];
}

export function getSignposts(lang, biome) {
  const dict = I18N[lang] || I18N.en;
  return dict?.signposts?.[biome] || I18N.en?.signposts?.[biome] || [];
}
