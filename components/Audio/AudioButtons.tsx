'use client';

import React, { useSyncExternalStore } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { isMusicOn, isSoundOn, setMusicOn, setSoundOn, subscribeAudioSettings } from './sound';

export function useMusicOn(): boolean {
  return useSyncExternalStore(subscribeAudioSettings, isMusicOn, () => false);
}

export function useSoundOn(): boolean {
  return useSyncExternalStore(subscribeAudioSettings, isSoundOn, () => true);
}

type ButtonProps = {
  className?: string;
  style?: React.CSSProperties;
  iconSize?: number;
};

/** The music note, struck through when the music is off. */
export function MusicIcon({ on, size }: { on: boolean; size: number }) {
  return (
    <span className="relative inline-flex">
      <Music size={size} strokeWidth={2.4} style={{ opacity: on ? 1 : 0.6 }} />
      {!on && (
        <svg aria-hidden="true" className="absolute inset-0" width={size} height={size} viewBox="0 0 24 24">
          <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

export function SoundIcon({ on, size }: { on: boolean; size: number }) {
  return on ? <Volume2 size={size} strokeWidth={2.4} /> : <VolumeX size={size} strokeWidth={2.4} style={{ opacity: 0.6 }} />;
}

/** Toggles the background music (off by default). Styling comes from the bar it sits in. */
export function MusicButton({ className, style, iconSize = 16 }: ButtonProps) {
  const on = useMusicOn();
  const label = on ? 'Turn music off' : 'Turn music on';
  return (
    <button type="button" onClick={() => setMusicOn(!on)} aria-label={label} aria-pressed={on} title={label} className={className} style={style}>
      <span style={{ display: 'inline-flex', transform: 'skewX(12deg)' }}>
        <MusicIcon on={on} size={iconSize} />
      </span>
    </button>
  );
}

/** Toggles the sound effects (on by default). Styling comes from the bar it sits in. */
export function SoundButton({ className, style, iconSize = 16 }: ButtonProps) {
  const on = useSoundOn();
  const label = on ? 'Turn sound effects off' : 'Turn sound effects on';
  return (
    <button type="button" onClick={() => setSoundOn(!on)} aria-label={label} aria-pressed={on} title={label} className={className} style={style}>
      <span style={{ display: 'inline-flex', transform: 'skewX(12deg)' }}>
        <SoundIcon on={on} size={iconSize} />
      </span>
    </button>
  );
}

/** Both toggles side by side, sharing one style. */
export function AudioButtons(props: ButtonProps) {
  return (
    <>
      <MusicButton {...props} />
      <SoundButton {...props} />
    </>
  );
}
