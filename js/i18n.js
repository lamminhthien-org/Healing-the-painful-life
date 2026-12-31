(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});
  const { LANG_STORAGE_KEY } = CW;

  /* ---------- Bilingual i18n (EN / VI, zero-tracking local detection) ---------- */
  CW.I18N = CW.I18N || {};
  CW.I18N.vi = CW.I18N.vi || {};
  CW.I18N.en = CW.I18N.en || {};

  function detectInitialLang() {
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

  CW.detectInitialLang = detectInitialLang;
})();
