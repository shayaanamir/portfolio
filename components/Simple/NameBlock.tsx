'use client';

import React from 'react';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import { ARCHIVO, MONO } from '@/components/Mobile/mobileStyles';
import '@/components/Billboards/billboard_glitch.css';

const { name, greeting } = PORTFOLIO_DATA;

/** HELLO, I'M / FIRST LAST, as on the Home billboard. `scale` multiplies the type sizes. */
export function NameBlock({ decorative = false, scale = 1 }: { decorative?: boolean; scale?: number }) {
  const Heading = decorative ? 'div' : 'h1';
  return (
    <div className="flex flex-col items-center gap-4 sm:gap-5">
      <span style={{ fontFamily: MONO, fontSize: `calc(clamp(15px, 3vw, 24px) * ${scale})`, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.42em', color: '#D92323' }}>
        {greeting}
      </span>
      <Heading className="flex flex-wrap justify-center gap-2.5" style={{ margin: 0 }}>
        <span style={{
          display: 'inline-block', background: '#FFFFFF', color: '#0D0D0D',
          fontFamily: ARCHIVO, fontSize: `calc(clamp(40px, 9vw, 72px) * ${scale})`, textTransform: 'uppercase', lineHeight: 1,
          padding: '6px 16px', transform: 'rotate(-1.5deg)', boxShadow: '6px 6px 0 #732424',
        }}>
          {name.first}
        </span>
        <span style={{
          display: 'inline-block', background: '#D92323', color: '#FFFFFF',
          fontFamily: ARCHIVO, fontSize: `calc(clamp(48px, 11vw, 92px) * ${scale})`, textTransform: 'uppercase', lineHeight: 1,
          padding: '6px 16px', transform: 'rotate(1deg)', boxShadow: '6px 6px 0 #FFFFFF',
        }}>
          {name.last}
        </span>
      </Heading>
    </div>
  );
}

/** The name block with the Home billboard's periodic glitch burst (torn slice + colour split). */
export function GlitchName({ reduce, scale = 1 }: { reduce: boolean; scale?: number }) {
  return (
    <div className={reduce ? 'relative' : 'home-glitch-split relative'}>
      <NameBlock scale={scale} />
      {!reduce && (
        <div className="home-glitch-slice absolute inset-0" style={{ background: '#0D0D0D' }} aria-hidden="true">
          <NameBlock decorative scale={scale} />
        </div>
      )}
    </div>
  );
}
