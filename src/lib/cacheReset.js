/* global __APP_BUILD_ID__ */

export function getBuildId() {
  return typeof __APP_BUILD_ID__ !== 'undefined' && __APP_BUILD_ID__ ? __APP_BUILD_ID__ : 'dev';
}

function isHttpProtocol() {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  );
}

/**
 * Appends the current release buildId as a query parameter to local asset URLs
 * so browsers force re-fetch updated unhashed files (images, audio, SVG) on each release.
 */
export function withAssetVersion(src) {
  if (!src || typeof src !== 'string') return src;
  if (!isHttpProtocol()) return src;
  if (/^(?:data:|blob:|https?:|\/\/)/i.test(src)) return src;
  const id = getBuildId();
  if (!id || id === 'dev') return src;
  if (/[?&]v=/.test(src)) return src;
  const sep = src.includes('?') ? '&' : '?';
  return `${src}${sep}v=${encodeURIComponent(id)}`;
}

/**
 * Unregisters service workers and deletes all Cache Storage entries without
 * wiping user preferences in localStorage.
 */
export async function clearBrowserCaches() {
  try {
    if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistrations === 'function') {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.allSettled(registrations.map((reg) => reg.unregister()));
    }
  } catch {
    // Ignore errors in restricted contexts (e.g. file:// or private browsing).
  }

  try {
    if ('caches' in window && typeof window.caches.keys === 'function') {
      const keys = await window.caches.keys();
      await Promise.allSettled(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // Ignore Cache Storage errors.
  }
}

export function reloadWithCacheBust(token = String(Date.now())) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_cb', token);
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

/**
 * Unregisters service workers and clears Cache Storage while preserving user
 * configs/preferences in localStorage and sessionStorage, then performs a
 * cache-busted reload to fetch the latest app.
 */
export async function forceReloadAndResetCache() {
  await clearBrowserCaches();
  reloadWithCacheBust(String(Date.now()));
}
