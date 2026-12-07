import React, { useMemo } from 'react';
import './billboard_glitch.css';

/**
 * Idle screen shown on a billboard while it is not in focus: a floating "S".
 * Swap the tile below for an <img src="/images/logo.svg" /> to use a real logo.
 *
 * Sizes use container query units (cqmin) so the same component fills
 * both the tall and the wide billboards.
 */
export function BillboardLogo() {
  // Random phase per billboard so they don't all float in sync
  const delays = useMemo(() => ({
    x: `${-Math.random() * 9}s`,
    y: `${-Math.random() * 7}s`,
  }), []);

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%',
      containerType: 'size',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0D0D0D', overflow: 'hidden',
    }}>
      {/* Halftone */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(123,123,123,0.25) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px',
      }} aria-hidden="true" />

      {/* Hazard stripes */}
      {(['top', 'bottom'] as const).map((edge) => (
        <div key={edge} style={{
          position: 'absolute', left: 0, right: 0, [edge]: 0, height: '18px',
          backgroundImage: 'repeating-linear-gradient(-45deg, #D92323 0 12px, #0D0D0D 12px 24px)',
          [edge === 'top' ? 'borderBottom' : 'borderTop']: '3px solid #FFFFFF',
        }} aria-hidden="true" />
      ))}

      {/* Float: X and Y drift on separate, mismatched loops so the path never visibly repeats */}
      <div className="logo-float-x" style={{ animationDelay: delays.x }}>
        <div className="logo-float-y" style={{ animationDelay: delays.y }}>
          <span aria-label="Shayaan Amir" style={{
            display: 'inline-block',
            fontFamily: "'Archivo Black', Impact, sans-serif",
            fontSize: '55cqmin',
            lineHeight: 1,
            padding: '3cqmin 7cqmin',
            background: '#FFFFFF',
            color: '#0D0D0D',
            boxShadow: '2cqmin 2cqmin 0 #D92323',
          }}>
            S
          </span>
        </div>
      </div>
    </div>
  );
}
