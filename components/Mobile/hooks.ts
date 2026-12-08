'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { cameraTravel } from '@/components/Canvas/cameraTravel';

/**
 * Screens where billboard text is too small to read in 3D: phones, and touch
 * devices held upright. Landscape tablets and desktops keep the billboards as they are.
 */
const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse) and (orientation: portrait)';

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

export function useIsMobileLayout(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

/**
 * True once the camera has come to rest at `section` and the billboard's
 * glitch-in has had time to play. Resets whenever the section changes.
 */
export function useCameraArrived(section: string, settleMs = 350): boolean {
  const [arrivedAt, setArrivedAt] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      if (cameraTravel.arrivedAt === section) {
        timer = setTimeout(() => setArrivedAt(section), settleMs);
        return;
      }
      frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [section, settleMs]);

  // Derived, so a section change reads as "not arrived" on the very next render
  return arrivedAt === section;
}
