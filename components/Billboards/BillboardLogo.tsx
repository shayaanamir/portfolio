import React, { useState } from 'react';
import './billboard_glitch.css';

/**
 * Idle screen shown on a billboard while it is not in focus: a floating, P5-style "S"
 * — tilted black slab with a white edge, white cutout tile, black S —
 * with a brief colour-split / torn-slice glitch every few seconds.
 *
 * Drawn as SVG so the tilted pieces use SVG transforms: CSS rotate/skew misbehave
 * inside CSS3D's preserve-3d in Firefox.
 * Sizes use container query units (cqmin) so it fills both tall and wide billboards.
 */

// Irregular cut-paper shapes
const SLAB_POINTS = '-64,-76 76,-60 68,62 -6,80 -78,58';
const TILE_POINTS = '-52,-61 58,-52 52,63 -58,54';

const FONT = "'Archivo Black', Impact, sans-serif";

function SLetter({ fill }: { fill: string }) {
  return (
    <text x="0" y="44" textAnchor="middle" fontFamily={FONT} fontSize="132" fill={fill} transform="rotate(-8)">
      S
    </text>
  );
}

/** Hard red offset shadow under the S. */
function RedShadow() {
  return <g transform="translate(6 6)"><SLetter fill="#D92323" /></g>;
}

function Tile() {
  return <polygon points={TILE_POINTS} fill="#FFFFFF" transform="rotate(9)" />;
}

function randomTiming() {
  return {
    floatX: `${-Math.random() * 9}s`,
    floatY: `${-Math.random() * 7}s`,
    glitchDelay: `${-Math.random() * 6}s`,
    glitchDuration: `${5 + Math.random() * 2.5}s`,
  };
}

export function BillboardLogo() {
  // Random phase per billboard so they neither float nor glitch in sync
  const [timing] = useState(randomTiming);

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
      <div className="logo-float-x" style={{ animationDelay: timing.floatX }}>
        <div className="logo-float-y" style={{ animationDelay: timing.floatY }}>
          <svg
            viewBox="-100 -100 200 200"
            role="img"
            aria-label="Shayaan Amir"
            className="s-logo"
            style={{
              width: '72cqmin', height: '72cqmin', overflow: 'visible', display: 'block',
              ['--glitch-delay' as string]: timing.glitchDelay,
              ['--glitch-duration' as string]: timing.glitchDuration,
            }}
          >

            {/* Black slab with white edge and a red drop shadow */}
            <g transform="rotate(-12)">
              <polygon points={SLAB_POINTS} fill="#732424" transform="translate(7 7)" />
              <polygon points={SLAB_POINTS} fill="#0D0D0D" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="miter" />
            </g>

            {/* White cutout tile + S, with colour-split ghosts that only appear during bursts */}
            <Tile />
            <g className="s-glitch-cyan"><SLetter fill="#00E5FF" /></g>
            <g className="s-glitch-red"><SLetter fill="#D92323" /></g>
            {/* Hard red shadow under the S */}
            <RedShadow />
            <SLetter fill="#0D0D0D" />

            {/* Torn slice: a copy of tile + S, clipped to a band and jolted sideways during bursts */}
            <g className="s-glitch-slice">
              <Tile />
              <RedShadow />
              <SLetter fill="#0D0D0D" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
