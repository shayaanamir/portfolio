'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Simple mode skips the 3D city and shows every billboard as one scrolling page.
 *
 * The choice is remembered in localStorage. A link can force it either way with
 * `?simple` (or `?mode=simple`) and `?mode=3d`. Browsers without WebGL start in
 * simple mode, since the 3D scene can't render there.
 */
const STORAGE_KEY = 'portfolio-mode';
const EVENT = 'portfolio-mode-change';

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

let webglSupported: boolean | null = null;

function readMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  if (params.has('simple') || mode === 'simple') return true;
  if (mode === '3d') return false;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'simple') return true;
  if (stored === '3d') return false;
  if (webglSupported === null) webglSupported = hasWebGL();
  return !webglSupported;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useSimpleMode(): [boolean, (simple: boolean) => void] {
  const simple = useSyncExternalStore(subscribe, readMode, () => false);

  const setSimple = useCallback((next: boolean) => {
    window.localStorage.setItem(STORAGE_KEY, next ? 'simple' : '3d');
    // Drop a ?simple / ?mode= override from the address so it doesn't win over the new choice
    const url = new URL(window.location.href);
    if (url.searchParams.has('simple') || url.searchParams.has('mode')) {
      url.searchParams.delete('simple');
      url.searchParams.delete('mode');
      window.history.replaceState(window.history.state, '', url);
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [simple, setSimple];
}
