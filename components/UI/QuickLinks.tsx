'use client';

import React from 'react';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import { GithubLogo, LinkedinLogo } from '@/components/Billboards/icons';

const { links } = PORTFOLIO_DATA;

const iconLink: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: '40px', height: '40px',
  background: '#0D0D0D', border: '2px solid #FFFFFF',
  transform: 'skewX(-12deg)', boxShadow: '3px 3px 0 #D92323',
};

/**
 * Always-visible resume and profile links, so a visitor can get the essentials
 * without going through the 3D scene. Marked data-ui so clicks here don't open the menu.
 */
export function QuickLinks() {
  return (
    <nav
      data-ui
      aria-label="Quick links"
      className="pointer-events-auto absolute right-3 top-3 sm:right-6 sm:top-5 z-40 flex items-center gap-2 sm:gap-3"
    >
      <a
        href={links.resume}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block transition-transform hover:-translate-y-0.5"
        style={{
          transform: 'skewX(-12deg)', background: '#D92323', border: '2px solid #FFFFFF',
          boxShadow: '3px 3px 0 #0D0D0D', padding: '7px 16px',
        }}
      >
        <span style={{
          display: 'inline-block', transform: 'skewX(12deg)',
          fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '15px',
          textTransform: 'uppercase', letterSpacing: '0.06em', color: '#FFFFFF',
        }}>
          ↓ Resume
        </span>
      </a>
      <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" style={iconLink}>
        <span style={{ display: 'inline-block', width: '22px', height: '22px', transform: 'skewX(12deg)' }}>
          <GithubLogo color="#FFFFFF" />
        </span>
      </a>
      <a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" style={iconLink}>
        <span style={{ display: 'inline-block', width: '20px', height: '20px', transform: 'skewX(12deg)' }}>
          <LinkedinLogo color="#FFFFFF" />
        </span>
      </a>
    </nav>
  );
}
