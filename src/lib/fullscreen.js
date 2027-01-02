export function getFullscreenElement() {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement ||
    null
  );
}

export function isFullscreenSupported() {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement;
  return Boolean(
    document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      el?.requestFullscreen ||
      el?.webkitRequestFullscreen ||
      el?.msRequestFullscreen
  );
}

export function subscribeFullscreenChange(callback) {
  if (typeof document === 'undefined') return () => {};
  const events = ['fullscreenchange', 'webkitfullscreenchange', 'MSFullscreenChange'];
  events.forEach((evt) => document.addEventListener(evt, callback));
  return () => {
    events.forEach((evt) => document.removeEventListener(evt, callback));
  };
}

export async function toggleFullscreen() {
  if (typeof document === 'undefined') return false;
  const current = getFullscreenElement();
  try {
    if (current) {
      if (typeof document.exitFullscreen === 'function') {
        await document.exitFullscreen();
      } else if (typeof document.webkitExitFullscreen === 'function') {
        await document.webkitExitFullscreen();
      } else if (typeof document.msExitFullscreen === 'function') {
        await document.msExitFullscreen();
      }
      return false;
    }

    const el = document.documentElement;
    if (typeof el.requestFullscreen === 'function') {
      await el.requestFullscreen({ navigationUI: 'hide' }).catch(() => el.requestFullscreen());
    } else if (typeof el.webkitRequestFullscreen === 'function') {
      await el.webkitRequestFullscreen();
    } else if (typeof el.msRequestFullscreen === 'function') {
      await el.msRequestFullscreen();
    }
    return Boolean(getFullscreenElement());
  } catch {
    return Boolean(getFullscreenElement());
  }
}
