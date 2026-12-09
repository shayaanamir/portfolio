'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SlantBanner } from '@/components/p5/SlantBanner';
import { CallingCardButton } from '@/components/p5/CallingCardButton';
import { SECTION_HEADINGS } from '@/components/Billboards/sectionHeadings';
import { GithubLogo, LinkedinLogo } from '@/components/Billboards/icons';
import { MobileAbout } from '@/components/Mobile/MobileAbout';
import { MobileProjects } from '@/components/Mobile/MobileProjects';
import { MobileExperience } from '@/components/Mobile/MobileExperience';
import { MobileContact } from '@/components/Mobile/MobileContact';
import { ARCHIVO, BARLOW, MONO } from '@/components/Mobile/mobileStyles';
import { SimpleGameMenu } from './SimpleGameMenu';
import { GlitchName } from './NameBlock';
import { menuItems } from '@/data/menuItems';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import '@/components/Billboards/billboard_glitch.css';
import { AudioButtons } from '@/components/Audio/AudioButtons';
import { playNavSound, preloadNavSound, startMusic } from '@/components/Audio/sound';

const { name, title, location, about, links } = PORTFOLIO_DATA;

/** Narrow screens reuse the billboards' phone layouts (under the section's banner). */
const NARROW_SECTIONS: Record<string, () => React.ReactElement> = {
  about: MobileAbout,
  projects: MobileProjects,
  experience: MobileExperience,
  contact: MobileContact,
};

const WIDE_QUERY = '(min-width: 1024px)';

function useIsWide(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(WIDE_QUERY);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}

const HAZARD = 'repeating-linear-gradient(-45deg, #D92323 0 12px, #0D0D0D 12px 24px)';
/** Two rows: links on top, section tabs below. */
const NAV_HEIGHT = 98;

interface SimplePortfolioProps {
  onExit: () => void;
}

/**
 * Simple mode: no 3D scene. Desktops get a full-screen, game-style menu; phones get
 * every billboard on one scrolling page. Both keep the P5 style.
 */
export function SimplePortfolio({ onExit }: SimplePortfolioProps) {
  const wide = useIsWide();
  // No intro to wait for here: the music starts right away (or on the first tap, if the browser insists)
  useEffect(() => {
    preloadNavSound();
    startMusic();
  }, []);
  return wide ? <SimpleGameMenu onExit={onExit} /> : <SimpleScrollPage onExit={onExit} />;
}

/** Phones: every billboard on one scrolling page, with a sticky section bar to jump between them. */
function SimpleScrollPage({ onExit }: SimplePortfolioProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const reduce = useReducedMotion();

  // Scroll-spy: the section crossing the upper third of the screen is the active tab
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id.replace('section-', ''));
        }
      },
      { root, rootMargin: '-30% 0px -65% 0px' },
    );
    root.querySelectorAll('section[id^="section-"]').forEach((el) => observer.observe(el));
    const hero = root.querySelector('#section-top');
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const jumpTo = (id: string) => {
    playNavSound();
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div
      ref={scrollRef}
      className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-[#0D0D0D] text-white"
      style={{ scrollPaddingTop: NAV_HEIGHT }}
    >
      {/* Halftone texture behind everything */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0" style={{
        backgroundImage: 'radial-gradient(rgba(217,35,35,0.14) 1.4px, transparent 1.5px)',
        backgroundSize: '10px 10px',
      }} />

      <SimpleNav active={active} onJump={jumpTo} onExit={onExit} />

      <Hero reduce={!!reduce} onJump={jumpTo} />

      <main className="relative mx-auto flex w-full max-w-3xl flex-col gap-20 px-4 pb-24 pt-16 sm:px-6">
        {menuItems.map((item, i) => {
          const Content = NARROW_SECTIONS[item.id];
          const heading = SECTION_HEADINGS[item.id];
          if (!Content) return null;
          return (
            <motion.section
              key={item.id}
              id={`section-${item.id}`}
              aria-label={heading?.title ?? item.label}
              initial={reduce ? false : { opacity: 0, x: i % 2 === 0 ? -40 : 40, skewX: i % 2 === 0 ? -6 : 6 }}
              whileInView={{ opacity: 1, x: 0, skewX: 0 }}
              viewport={{ once: true, amount: 0.08, root: scrollRef }}
              transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            >
              {heading && <SlantBanner {...heading} titleSize="clamp(24px, 5vw, 34px)" />}
              <div className="pt-2">
                <Content />
              </div>
            </motion.section>
          );
        })}
      </main>

      <Footer onExit={onExit} onTop={() => jumpTo('top')} />
    </div>
  );
}

/**
 * Two rows, so nothing has to hide on a phone: initials, Resume and the 3D switch on top,
 * then all four section tabs sharing the full width, their text scaling with the screen.
 */
function SimpleNav({ active, onJump, onExit }: { active: string | null; onJump: (id: string) => void; onExit: () => void }) {
  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-40 flex flex-col"
      style={{ height: NAV_HEIGHT, background: '#0D0D0D', borderBottom: '3px solid #FFFFFF', boxShadow: '0 4px 0 #D92323' }}
    >
      <div className="flex flex-1 items-center justify-between gap-2 px-3 sm:px-5">
        <button
          type="button"
          onClick={() => onJump('top')}
          aria-label="Back to top"
          className="shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{ background: '#D92323', border: '2px solid #FFFFFF', transform: 'skewX(-12deg)', padding: '4px 10px', boxShadow: '3px 3px 0 #732424' }}
        >
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '18px', lineHeight: 1, color: '#FFFFFF' }}>
            {name.first[0]}{name.last[0]}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={links.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center px-3 outline-none transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
            style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF', color: '#FFFFFF' }}
          >
            <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: BARLOW, fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
              Resume
            </span>
          </a>
          <AudioButtons
            className="inline-flex h-8 w-8 items-center justify-center text-white outline-none transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
            style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF' }}
            iconSize={15}
          />
          <ModeButton onClick={onExit} />
        </div>
      </div>

      {/* Section tabs: all four always visible, each as wide as its label needs */}
      <ul className="flex items-center gap-1.5 px-3 pb-2.5 sm:gap-2 sm:px-5" style={{ listStyle: 'none', margin: 0 }}>
        {menuItems.map((item) => {
          const on = active === item.id;
          return (
            <li key={item.id} className="min-w-0 flex-auto">
              <button
                type="button"
                onClick={() => onJump(item.id)}
                aria-current={on ? 'true' : undefined}
                className="w-full outline-none transition-colors duration-150 hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
                style={{
                  transform: 'skewX(-12deg)',
                  border: `2px solid ${on ? '#FFFFFF' : 'rgba(255,255,255,0.35)'}`,
                  background: on ? '#D92323' : 'transparent',
                  color: '#FFFFFF',
                  padding: '6px 4px',
                }}
              >
                <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: 'clamp(9.5px, 3vw, 14px)', letterSpacing: '0.03em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Switches back to the 3D city. */
function ModeButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Switch to the 3D city"
      className="inline-flex h-8 items-center px-3 outline-none transition-colors hover:bg-[#D92323] hover:text-white focus-visible:bg-[#D92323] focus-visible:text-white"
      style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF', background: '#FFFFFF', color: '#0D0D0D', boxShadow: '3px 3px 0 #D92323' }}
    >
      <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        3D mode
      </span>
    </button>
  );
}

function Hero({ reduce, onJump }: { reduce: boolean; onJump: (id: string) => void }) {
  return (
    <header
      id="section-top"
      className="relative flex flex-col items-center justify-center overflow-hidden px-5 py-20 text-center"
      style={{ minHeight: `calc(88vh - ${NAV_HEIGHT}px)`, borderBottom: '3px solid #FFFFFF' }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{
        backgroundImage: 'radial-gradient(rgba(123,123,123,0.25) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px',
      }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-4" style={{ backgroundImage: HAZARD, borderTop: '3px solid #FFFFFF' }} />

      {/* The name block with the Home billboard's periodic glitch burst */}
      <GlitchName reduce={reduce} />

      <p className="relative mt-8" style={{ fontFamily: BARLOW, fontSize: 'clamp(22px, 4vw, 32px)', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF', margin: '32px 0 0' }}>
        {title} <span style={{ color: '#D92323' }}>{'//'}</span> {location}
      </p>
      <p className="relative max-w-xl" style={{ fontFamily: BARLOW, fontSize: 'clamp(18px, 2.6vw, 22px)', fontWeight: 600, color: 'rgba(255,255,255,0.78)', margin: '8px 0 0' }}>
        {about.headline}
      </p>

      <div className="relative mt-10 flex flex-wrap items-center justify-center gap-5">
        <CallingCardButton tone="crimson" onClick={() => onJump('projects')} trailing={<span aria-hidden="true">↓</span>}>
          See my work
        </CallingCardButton>
        <CallingCardButton tone="chalk" href={links.resume} icon={<span aria-hidden="true">↓</span>}>
          Resume
        </CallingCardButton>
      </div>

      <div className="relative mt-8 flex items-center gap-3">
        <SocialLink href={links.github} label="GitHub"><GithubLogo color="currentColor" /></SocialLink>
        <SocialLink href={links.linkedin} label="LinkedIn"><LinkedinLogo color="currentColor" /></SocialLink>
      </div>

      {!reduce && (
        <div className="home-glitch-scan pointer-events-none absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(217,35,35,0.18) 0 2px, transparent 2px 6px)',
        }} aria-hidden="true" />
      )}
    </header>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid h-11 w-11 place-items-center text-white outline-none transition-colors hover:bg-[#D92323] focus-visible:bg-[#D92323]"
      style={{ border: '2px solid #FFFFFF', transform: 'skewX(-12deg)', boxShadow: '3px 3px 0 #732424' }}
    >
      <span style={{ display: 'inline-block', width: '20px', height: '20px', transform: 'skewX(12deg)' }}>{children}</span>
    </a>
  );
}

function Footer({ onExit, onTop }: { onExit: () => void; onTop: () => void }) {
  return (
    <footer className="relative" style={{ borderTop: '3px solid #FFFFFF', background: '#141414' }}>
      <div aria-hidden="true" className="h-4" style={{ backgroundImage: HAZARD, borderBottom: '3px solid #FFFFFF' }} />
      <div className="mx-auto flex w-full max-w-3xl flex-wrap  items-center justify-between gap-4 px-4 py-8 sm:px-6">
        <p style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.6)', margin: 0, textTransform: 'uppercase' }}>
          {name.first} {name.last} <span style={{ color: '#D92323' }}>{'//'}</span> {new Date().getFullYear()}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onTop}
            className="inline-flex h-8 items-center px-3 text-white outline-none transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
            style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF' }}
          >
            <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              ↑ Top
            </span>
          </button>
          <ModeButton onClick={onExit} />
        </div>
      </div>
    </footer>
  );
}
