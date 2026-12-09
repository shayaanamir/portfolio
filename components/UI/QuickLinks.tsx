'use client';

import React from 'react';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import { GithubLogo, LinkedinLogo } from '@/components/Billboards/icons';
import { AudioButtons } from '@/components/Audio/AudioButtons';

const { links } = PORTFOLIO_DATA;

// Quiet by default (dim, thin outline, no fill); full strength on hover or keyboard focus.
const base =
  'inline-flex items-center justify-center h-8 border border-white/30 bg-black/55 text-white/65 backdrop-blur-[2px] ' +
  'transition-colors duration-150 hover:border-white hover:bg-[#D92323] hover:text-white ' +
  'focus-visible:border-white focus-visible:bg-[#D92323] focus-visible:text-white outline-none';

/**
 * Always-visible controls: the mode switch and music toggle at the top right, and the
 * resume and profile links at the bottom right, so a visitor can get the essentials
 * without going through the 3D scene. Marked data-ui so clicks here don't open the menu.
 */
export function QuickLinks({ onSimple }: { onSimple?: () => void }) {
  return (
    <>
    <nav
      data-ui
      aria-label="Site controls"
      className="pointer-events-auto absolute right-3 top-3 sm:right-5 sm:top-4 z-40 flex items-center gap-1.5"
    >
      {onSimple && (
        <button
          type="button"
          onClick={onSimple}
          title="Show everything on one plain page, without the 3D city"
          className={`${base} px-3`}
          style={{ transform: 'skewX(-12deg)' }}
        >
          <span style={{
            display: 'inline-block', transform: 'skewX(12deg)',
            fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: '14px',
            textTransform: 'uppercase', letterSpacing: '0.14em',
          }}>
            Simple mode
          </span>
        </button>
      )}
      <AudioButtons className={`${base} w-8`} style={{ transform: 'skewX(-12deg)' }} iconSize={15} />
    </nav>
    <nav
      data-ui
      aria-label="Quick links"
      // Top left on phones, where the dial takes the bottom of the screen; bottom right elsewhere
      className="pointer-events-auto absolute left-3 top-3 md:left-auto md:top-auto md:bottom-4 md:right-5 z-40 flex items-center gap-1.5"
    >
      <a
        href={links.resume}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} px-3`}
        style={{ transform: 'skewX(-12deg)' }}
      >
        <span style={{
          display: 'inline-block', transform: 'skewX(12deg)',
          fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: '14px',
          textTransform: 'uppercase', letterSpacing: '0.14em',
        }}>
          Resume
        </span>
      </a>
      <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={`${base} w-8`} style={{ transform: 'skewX(-12deg)' }}>
        <span style={{ display: 'inline-block', width: '16px', height: '16px', transform: 'skewX(12deg)' }}>
          <GithubLogo color="currentColor" />
        </span>
      </a>
      <a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={`${base} w-8`} style={{ transform: 'skewX(-12deg)' }}>
        <span style={{ display: 'inline-block', width: '15px', height: '15px', transform: 'skewX(12deg)' }}>
          <LinkedinLogo color="currentColor" />
        </span>
      </a>
    </nav>
    </>
  );
}
