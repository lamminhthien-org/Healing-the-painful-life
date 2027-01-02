import { clearBrowserCaches, getBuildId, reloadWithCacheBust } from './cacheReset.js';

const BUILD_ID_STORAGE_KEY = 'peaceful-walk:build-id';
const RELOADED_FOR_BUILD_KEY = 'peaceful-walk:reloaded-for-build';
const CHECK_THROTTLE_MS = 30_000;

let lastCheckAt = 0;

function isHttpProtocol() {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  );
}

async function checkRemoteVersion() {
  if (!isHttpProtocol()) return;
  if (import.meta.env.DEV) return;

  const now = Date.now();
  if (now - lastCheckAt < CHECK_THROTTLE_MS) return;
  lastCheckAt = now;

  const currentBuildId = getBuildId();
  if (!currentBuildId || currentBuildId === 'dev') return;

  try {
    const res = await fetch(`./version.json?_=${now}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const remoteBuildId = typeof data?.buildId === 'string' ? data.buildId : '';
    if (!remoteBuildId || remoteBuildId === currentBuildId) return;

    // Prevent infinite reload loops if a CDN briefly serves an older index.html.
    try {
      if (window.sessionStorage.getItem(RELOADED_FOR_BUILD_KEY) === remoteBuildId) {
        return;
      }
      window.sessionStorage.setItem(RELOADED_FOR_BUILD_KEY, remoteBuildId);
    } catch {
      // Proceed even if sessionStorage is unavailable.
    }

    await clearBrowserCaches();
    reloadWithCacheBust(remoteBuildId);
  } catch {
    // Ignore offline or transient network failures.
  }
}

/**
 * Ensures every new release automatically invalidates stale caches and
 * force-reloads clients running an older build.
 */
export function initReleaseAutoUpdate() {
  if (typeof window === 'undefined') return;

  const currentBuildId = getBuildId();
  if (currentBuildId && currentBuildId !== 'dev') {
    try {
      const previousBuildId = window.localStorage.getItem(BUILD_ID_STORAGE_KEY);
      if (previousBuildId && previousBuildId !== currentBuildId) {
        clearBrowserCaches();
      }
      window.localStorage.setItem(BUILD_ID_STORAGE_KEY, currentBuildId);
    } catch {
      // Ignore storage errors in private browsing.
    }
  }

  checkRemoteVersion();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkRemoteVersion();
    }
  });
}
