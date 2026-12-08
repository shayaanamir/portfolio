import type React from 'react';

/** Shared type and texture for the phone layouts, matching the billboards' P5 style. */
export const ARCHIVO = "'Archivo Black', Impact, sans-serif";
export const BARLOW = "'Barlow Condensed', Oswald, sans-serif";
export const MONO = "'Roboto Mono', ui-monospace, monospace";

export const halftone = (color = 'rgba(123,123,123,0.35)', opacity = 0.45): React.CSSProperties => ({
  position: 'absolute', inset: 0, pointerEvents: 'none',
  backgroundImage: `radial-gradient(${color} 1.4px, transparent 1.5px)`,
  backgroundSize: '8px 8px', opacity,
});

/** White / red title chips, as on the project and role cards. */
export const chip = (tone: 'chalk' | 'crimson', size = '22px'): React.CSSProperties => ({
  background: tone === 'chalk' ? '#FFFFFF' : '#D92323',
  color: tone === 'chalk' ? '#0D0D0D' : '#FFFFFF',
  fontFamily: ARCHIVO, fontSize: size, textTransform: 'uppercase', lineHeight: 1,
  padding: '4px 8px', boxShadow: '3px 3px 0 #0D0D0D',
  transform: tone === 'crimson' ? 'rotate(-1deg)' : undefined,
});

/** Mono tech tags, alternating filled and outlined. */
export const tag = (i: number): React.CSSProperties => ({
  padding: '3px 8px',
  fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
  background: i % 2 === 0 ? '#FFFFFF' : 'transparent',
  color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
  border: i % 2 === 0 ? '2px solid #FFFFFF' : '2px solid #7B7B7B',
});

/** Card shell: white border, ink fill, offset shadow, slight tilt. */
export const card = (i: number): React.CSSProperties => ({
  position: 'relative', overflow: 'hidden',
  border: '3px solid #FFFFFF', background: '#0D0D0D',
  boxShadow: '5px 5px 0 #732424',
  transform: `rotate(${i % 2 === 0 ? -0.6 : 0.6}deg)`,
});

/** Rust header strip at the top of a card. */
export const cardHeader: React.CSSProperties = {
  position: 'relative', display: 'flex', alignItems: 'center', gap: '10px',
  borderBottom: '3px solid #FFFFFF', background: '#732424', padding: '7px 14px',
};

export const bullet: React.CSSProperties = {
  marginTop: '8px', width: '10px', height: '10px', flexShrink: 0,
  background: '#D92323', transform: 'skewX(-12deg)', display: 'inline-block',
};
