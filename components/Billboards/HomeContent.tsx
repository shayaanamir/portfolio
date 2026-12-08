import React from 'react';
import { RansomText } from '../p5/RansomText';
import { SlashDivider } from '../p5/SlashDivider';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import './billboard_glitch.css';

const { name, greeting } = PORTFOLIO_DATA;

/** The HELLO, I'M / SHAYAAN AMIR block. Rendered twice: the real one, and a copy used as the torn glitch slice. */
function NameBlock({ decorative = false }: { decorative?: boolean }) {
  const Heading = decorative ? 'div' : 'h1';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
      {/* "HELLO, I'M" ransom label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span
          style={{
            fontFamily: "'Roboto Mono', ui-monospace, monospace",
            fontSize: '26px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.42em',
            color: '#D92323',
          }}
        >
          {greeting}
        </span>
      </div>

      {/* Big name block */}
      <Heading style={{ margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
        <span style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span
            style={{
              display: 'inline-block',
              background: '#FFFFFF',
              color: '#0D0D0D',
              fontFamily: "'Archivo Black', Impact, sans-serif",
              fontSize: '60px',
              textTransform: 'uppercase',
              lineHeight: 1,
              padding: '6px 18px',
              transform: 'rotate(-1.5deg)',
              boxShadow: '6px 6px 0px #0D0D0D',
            }}
          >
            {name.first}
          </span>
          <span
            style={{
              display: 'inline-block',
              background: '#D92323',
              color: '#FFFFFF',
              fontFamily: "'Archivo Black', Impact, sans-serif",
              fontSize: '80px',
              textTransform: 'uppercase',
              lineHeight: 1,
              padding: '6px 18px',
              transform: 'rotate(1deg)',
              boxShadow: '6px 6px 0px #732424',
            }}
          >
            {name.last}
          </span>
        </span>
      </Heading>
    </div>
  );
}

export function HomeContent() {

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#0D0D0D',
      position: 'relative',
      overflow: 'hidden',
      containerType: 'size', // float distances are in cqmin, relative to the billboard
    }}>
      {/* Halftone texture */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(123,123,123,0.25) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px',
      }} aria-hidden="true" />

      {/* Hazard top stripe */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '16px',
        backgroundImage: 'repeating-linear-gradient(-45deg, #D92323 0 12px, #0D0D0D 12px 24px)',
        borderBottom: '3px solid #FFFFFF',
        opacity: 0.9,
      }} aria-hidden="true" />

      {/* Hazard bottom stripe */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '16px',
        backgroundImage: 'repeating-linear-gradient(-45deg, #D92323 0 12px, #0D0D0D 12px 24px)',
        borderTop: '3px solid #FFFFFF',
        opacity: 0.9,
      }} aria-hidden="true" />

      {/* Single screen: HELLO, I'M / SHAYAAN AMIR, floating gently, with an occasional glitch burst */}
      <div className="logo-float-x" style={{ position: 'relative', zIndex: 5 }}>
        <div className="logo-float-y">
          <div className="home-glitch-split" style={{ position: 'relative' }}>
            <NameBlock />
            {/* Torn slice: a copy of the block, clipped to a thin band and jolted sideways during bursts */}
            <div className="home-glitch-slice" style={{ position: 'absolute', inset: 0, background: '#0D0D0D' }} aria-hidden="true">
              <NameBlock decorative />
            </div>
          </div>
        </div>
      </div>

      {/* Scanline flicker during bursts */}
      <div className="home-glitch-scan" style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6,
        backgroundImage: 'repeating-linear-gradient(0deg, rgba(217,35,35,0.18) 0 2px, transparent 2px 6px)',
      }} aria-hidden="true" />
    </div>
  );
}