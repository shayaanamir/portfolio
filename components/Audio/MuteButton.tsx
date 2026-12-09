'use client';

import React, { useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isMusicMuted, setMusicMuted, subscribeMusicMuted } from './sound';

export function useMusicMuted(): boolean {
  return useSyncExternalStore(subscribeMusicMuted, isMusicMuted, () => false);
}

/** Toggles the background music. Styling comes from the bar it sits in. */
export function MuteButton({ className, style, iconSize = 16 }: {
  className?: string;
  style?: React.CSSProperties;
  iconSize?: number;
}) {
  const muted = useMusicMuted();
  const label = muted ? 'Play music' : 'Mute music';
  return (
    <button
      type="button"
      onClick={() => setMusicMuted(!muted)}
      aria-label={label}
      aria-pressed={muted}
      title={label}
      className={className}
      style={style}
    >
      <span style={{ display: 'inline-flex', transform: 'skewX(12deg)' }}>
        {muted ? <VolumeX size={iconSize} strokeWidth={2.4} /> : <Volume2 size={iconSize} strokeWidth={2.4} />}
      </span>
    </button>
  );
}
