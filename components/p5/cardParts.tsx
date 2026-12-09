'use client';

import React, { useState } from 'react';
import { ARCHIVO, MONO, halftone } from '@/components/Mobile/mobileStyles';

/**
 * Card pieces shared by the Projects carousel (3D billboard and simple mode) and the
 * other simple-mode screens. `s` scales every size, so a billboard (drawn large and
 * shrunk by the 3D scene) and a desktop page can use the same parts.
 */

/** White or red title chip, as on the project and role cards. */
export const titleChip = (tone: 'chalk' | 'crimson', size: string, s = 1): React.CSSProperties => ({
  display: 'inline-block',
  background: tone === 'chalk' ? '#FFFFFF' : '#D92323',
  color: tone === 'chalk' ? '#0D0D0D' : '#FFFFFF',
  fontFamily: ARCHIVO, fontSize: size, textTransform: 'uppercase', lineHeight: 1,
  padding: `${5 * s}px ${12 * s}px`, boxShadow: `${4 * s}px ${4 * s}px 0 #0D0D0D`,
  transform: tone === 'crimson' ? 'rotate(-1deg)' : undefined,
});

/** Mono tech tags, alternating filled and outlined. */
export const techTag = (i: number, s = 1): React.CSSProperties => ({
  padding: `${3 * s}px ${9 * s}px`,
  fontFamily: MONO, fontSize: `${12 * s}px`, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
  background: i % 2 === 0 ? '#FFFFFF' : 'transparent',
  color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
  border: `${2 * s}px solid ${i % 2 === 0 ? '#FFFFFF' : '#7B7B7B'}`,
  transform: i % 3 === 0 ? 'rotate(-1.5deg)' : 'rotate(1deg)',
});

/** Rust header strip at the top of a card. */
export const rustStrip = (s = 1): React.CSSProperties => ({
  position: 'relative', display: 'flex', alignItems: 'center', gap: `${14 * s}px`, flexShrink: 0,
  borderBottom: `${3 * s}px solid #FFFFFF`, background: '#732424', padding: `${9 * s}px ${18 * s}px`,
});

export function Bullet({ s = 1 }: { s?: number }) {
  return (
    <span aria-hidden="true" style={{
      marginTop: `${8 * s}px`, width: `${11 * s}px`, height: `${11 * s}px`, flexShrink: 0,
      background: '#D92323', transform: 'skewX(-12deg)', display: 'inline-block',
    }} />
  );
}

/** A card that sits slightly tilted and straightens + lifts on hover, like the billboard cards. */
export function TiltCard({ tilt, shadow = '#732424', s = 1, className = '', style, children }: {
  tilt: number; shadow?: string; s?: number; className?: string; style?: React.CSSProperties; children: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={className}
      style={{
        position: 'relative', overflow: 'hidden',
        border: `${4 * s}px solid #FFFFFF`, background: '#0D0D0D',
        boxShadow: hovered ? `${10 * s}px ${10 * s}px 0 ${shadow}` : `${6 * s}px ${6 * s}px 0 ${shadow}`,
        transform: hovered ? `rotate(0deg) translate(${-3 * s}px, ${-3 * s}px)` : `rotate(${tilt}deg)`,
        transition: 'transform 0.2s, box-shadow 0.2s',
        ...style,
      }}
    >
      <div aria-hidden="true" style={halftone('rgba(123,123,123,0.35)', 0.4)} />
      {children}
    </article>
  );
}
