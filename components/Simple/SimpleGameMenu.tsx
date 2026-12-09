'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CallingCardButton } from '@/components/p5/CallingCardButton';
import { GithubLogo, LinkedinLogo } from '@/components/Billboards/icons';
import { ARCHIVO, BARLOW, MONO } from '@/components/Mobile/mobileStyles';
import { menuItems } from '@/data/menuItems';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import { DesktopAbout, DesktopProjects, DesktopExperience, DesktopContact } from './DesktopSections';
import { GlitchName } from './NameBlock';
import { RansomText } from '@/components/UI/RansomText';
import { MenuHighlight } from '@/components/UI/MenuHighlight';
import { AudioButtons } from '@/components/Audio/AudioButtons';
import { playNavSound } from '@/components/Audio/sound';

const { name, title, location, about, links } = PORTFOLIO_DATA;

/** Home first, then the billboards in menu order. */
const ITEMS = [{ id: 'home', label: 'HOME' }, ...menuItems];

const SCREENS: Record<string, () => React.ReactElement> = {
  about: DesktopAbout,
  projects: DesktopProjects,
  experience: DesktopExperience,
  contact: DesktopContact,
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN = [0.55, 0, 0.75, 0] as const;

/** Each menu entry sits a little further right than the one above, so the list runs on a slant. */
const MENU_STEP_X = 20;
/** Label size used until the menu has measured itself (see useFitMenuFont). */
const MENU_FONT_FALLBACK = 'clamp(34px, 3.4vw, 64px)';
const MENU_FONT_MIN = 28;
const MENU_FONT_MAX = 84;
/** Room kept between the furthest-reaching menu label and the start of the stage's content. */
const MENU_CONTENT_GAP = 24;
/** The menu list is tilted this far; entries below its middle shift right by tan(angle) × their offset. */
const MENU_TILT_DEG = 7;
/** The ransom letters' own tilts and drop shadows reach this much past the label's layout width. */
const LETTER_OVERHANG = 0.05;

/** An element's untransformed position inside `root`, summed up the offsetParent chain. */
function offsetWithin(el: HTMLElement, root: HTMLElement): { left: number; top: number } {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { left, top };
}
const ACTIVE_SCALE = 1.18;

/**
 * Desktop simple mode, laid out like a game's pause menu: the section list on a red
 * slash at the left, the chosen screen filling the rest of the window. Nothing scrolls;
 * ↑ ↓ (or W S, or 1-5) pick a section and every change plays a Persona-style wipe.
 */
export function SimpleGameMenu({ onExit }: { onExit: () => void }) {
  const reduce = !!useReducedMotion();
  const [section, setSection] = useState('home');
  // Which way the last change went, so the wipe and the new screen come from that side
  const [direction, setDirection] = useState<1 | -1>(1);
  // Counts section changes: each one replays the wipe (none on first load)
  const [changes, setChanges] = useState(0);
  const index = ITEMS.findIndex((item) => item.id === section);

  const select = useCallback((id: string) => {
    if (id === section) return;
    playNavSound();
    const to = ITEMS.findIndex((item) => item.id === id);
    setDirection(to > index ? 1 : -1);
    setSection(id);
    setChanges((n) => n + 1);
  }, [section, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      // An open screenshot viewer owns the keyboard
      if (document.querySelector('[aria-modal="true"]')) return;
      const at = ITEMS.findIndex((item) => item.id === section);
      let next: number | null = null;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') next = (at + 1) % ITEMS.length;
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') next = (at - 1 + ITEMS.length) % ITEMS.length;
      else if (e.key === 'Escape' || e.key === 'Backspace') next = 0;
      else if (/^[1-9]$/.test(e.key) && Number(e.key) <= ITEMS.length) next = Number(e.key) - 1;
      if (next === null) return;
      e.preventDefault();
      select(ITEMS[next].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [section, select]);

  const stageRef = useRef<HTMLElement>(null);
  const Screen = SCREENS[section];
  const label = ITEMS[index]?.label ?? '';

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0D0D0D] text-white" style={{ ['--menu-w' as string]: 'clamp(300px, 27vw, 440px)' }}>
      {/* Halftone over everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{
        backgroundImage: 'radial-gradient(rgba(217,35,35,0.14) 1.4px, transparent 1.5px)',
        backgroundSize: '10px 10px',
      }} />

      {/* Huge outlined section name drifting behind the stage */}
      <AnimatePresence initial={false}>
        <motion.span
          key={`bg-${section}`}
          aria-hidden="true"
          className="pointer-events-none absolute select-none whitespace-nowrap"
          style={{
            right: '-2vw', bottom: '-6vh',
            fontFamily: ARCHIVO, fontSize: '19vw', lineHeight: 1, textTransform: 'uppercase',
            color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,0.07)',
            rotate: -8,
          }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 240 * direction }}
          animate={{ opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT, delay: 0.15 } }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -240 * direction, transition: { duration: 0.35, ease: EASE_IN } }}
        >
          {label}
        </motion.span>
      </AnimatePresence>

      {/* The red slash the menu sits on */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0"
        style={{ width: 'calc(var(--menu-w) + 60px)', background: '#D92323', clipPath: 'polygon(0 0, 100% 0, calc(100% - 120px) 100%, 0 100%)' }}
        initial={reduce ? false : { x: '-100%' }}
        animate={{ x: 0, transition: { duration: 0.5, ease: EASE_OUT } }}
      >
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(115,36,36,0.9) 2.2px, transparent 2.3px)', backgroundSize: '12px 12px', opacity: 0.7 }} />
        {/* Black edge stripe along the slash */}
        <div className="absolute inset-y-0 right-0" style={{ width: '200px', background: '#0D0D0D', clipPath: 'polygon(calc(100% - 14px) 0, 100% 0, 80px 100%, 66px 100%)' }} />
      </motion.div>

      <div className="relative grid h-full" style={{ gridTemplateColumns: 'var(--menu-w) 1fr', gridTemplateRows: 'auto 1fr auto' }}>
        <TopBar onExit={onExit} onHome={() => select('home')} />

        <Menu section={section} onSelect={select} reduce={reduce} stageRef={stageRef} />

        {/* The stage: the chosen screen, cut in and out on a slant */}
        <main ref={stageRef} className="relative min-h-0 overflow-hidden" style={{ gridColumn: 2, gridRow: 2, padding: '8px clamp(28px, 3vw, 56px) 8px clamp(90px, 7vw, 120px)' }}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={section}
              className="h-full"
              custom={direction}
              variants={reduce ? fadeVariants : stageVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {Screen ? <Screen /> : <HomeScreen reduce={reduce} onStart={() => select('about')} onProjects={() => select('projects')} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <HintBar section={section} />
        <LinkBar />
      </div>

      {/* Transition wipe: red, black and white slashes tear across the whole screen */}
      {!reduce && changes > 0 && <Wipe key={changes} direction={direction} />}
    </div>
  );
}

/* ── Transitions ───────────────────────────────────────────────────────── */

// The new screen is revealed along a slanted edge, sliding and un-skewing into place.
const stageVariants = {
  enter: (dir: 1 | -1) => ({
    opacity: 1,
    x: 90 * dir,
    skewX: -8 * dir,
    clipPath: dir > 0
      ? 'polygon(100% 0%, 120% 0%, 100% 100%, 80% 100%)'
      : 'polygon(-20% 0%, 0% 0%, -20% 100%, -40% 100%)',
  }),
  center: {
    opacity: 1,
    x: 0,
    skewX: 0,
    clipPath: 'polygon(-20% 0%, 120% 0%, 120% 100%, -20% 100%)',
    transition: { duration: 0.5, ease: EASE_OUT, delay: 0.12 },
  },
  exit: (dir: 1 | -1) => ({
    opacity: 0.6,
    x: -110 * dir,
    skewX: 8 * dir,
    clipPath: dir > 0
      ? 'polygon(-20% 0%, 0% 0%, -20% 100%, -40% 100%)'
      : 'polygon(100% 0%, 120% 0%, 100% 100%, 80% 100%)',
    transition: { duration: 0.24, ease: EASE_IN },
  }),
};

const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

const WIPE_BANDS = [
  { color: '#0D0D0D', width: '46vw', delay: 0, edge: '#FFFFFF' },
  { color: '#D92323', width: '34vw', delay: 0.05, edge: '#0D0D0D' },
  { color: '#FFFFFF', width: '6vw', delay: 0.1, edge: undefined },
];

/**
 * Three slanted bands race across the screen while the stage swaps, like Persona's menu
 * cuts. Keyed on the section, so it replays on every change and then gets out of the way.
 */
function Wipe({ direction }: { direction: 1 | -1 }) {
  const [done, setDone] = useState(false);
  if (done) return null;
  const from = direction > 0 ? '-60vw' : '160vw';
  const to = direction > 0 ? '160vw' : '-60vw';
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {WIPE_BANDS.map((band, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{
            top: '-20vh', bottom: '-20vh', left: 0, width: band.width,
            background: band.color, skewX: -18,
            borderRight: band.edge ? `6px solid ${band.edge}` : undefined,
            borderLeft: band.edge ? `6px solid ${band.edge}` : undefined,
          }}
          initial={{ x: from }}
          animate={{ x: to }}
          transition={{ duration: 0.62, delay: band.delay, ease: [0.7, 0, 0.3, 1] }}
          onAnimationComplete={i === WIPE_BANDS.length - 1 ? () => setDone(true) : undefined}
        >
          {/* Halftone on the black band, speed lines on the red one */}
          {i === 0 && <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(217,35,35,0.5) 2px, transparent 2.2px)', backgroundSize: '12px 12px' }} />}
          {i === 1 && <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(13,13,13,0.35) 0 3px, transparent 3px 18px)' }} />}
        </motion.div>
      ))}
    </div>
  );
}

/* ── Menu ──────────────────────────────────────────────────────────────── */

/**
 * Sizes the menu labels as large as they can be while every label, even selected and
 * enlarged, ends MENU_CONTENT_GAP before the stage's content. Labels may run past the red
 * slash onto the black; they never reach the content. Measures untransformed layout boxes,
 * so the entrance slide and selection scale don't throw it off, and re-measures whenever
 * the window resizes or the menu font finishes loading. Writes a CSS variable rather than
 * state, so fitting causes no re-render.
 */
function useFitMenuFont(navRef: React.RefObject<HTMLElement | null>, stageRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const nav = navRef.current;
    const stage = stageRef.current;
    if (!nav || !stage) return;
    const tan = Math.tan((MENU_TILT_DEG * Math.PI) / 180);

    const fit = () => {
      const list = nav.querySelector('ul');
      const items = [...nav.querySelectorAll<HTMLElement>('[data-menu-item]')];
      if (!list || items.length === 0) return;
      const font = parseFloat(getComputedStyle(items[0].querySelector('button')!).fontSize);
      // Everything is measured from the nav's left edge; the content starts after the stage's left padding
      const limit = nav.offsetWidth + parseFloat(getComputedStyle(stage).paddingLeft) - MENU_CONTENT_GAP;
      let best = MENU_FONT_MAX;
      items.forEach((item, i) => {
        const label = item.querySelector<HTMLElement>('[data-menu-label]')!;
        // Fixed part: where the label starts in the nav (padding and number included), the slant
        // step, and the tilt's sideways shift for entries below the middle of the list
        const listTop = offsetWithin(list, nav).top;
        const itemTop = offsetWithin(item, nav).top;
        const below = itemTop - listTop + item.offsetHeight / 2 - list.offsetHeight / 2;
        const fixed = offsetWithin(label, nav).left + i * MENU_STEP_X + Math.max(0, below) * tan;
        // Part that grows with the font: the label itself, at its selected scale, plus its letters' overhang
        const grows = label.offsetWidth * ACTIVE_SCALE * (1 + LETTER_OVERHANG);
        if (grows > 0) best = Math.min(best, (font * (limit - fixed)) / grows);
      });
      const size = Math.max(MENU_FONT_MIN, Math.min(MENU_FONT_MAX, best));
      nav.style.setProperty('--menu-font', `${size.toFixed(1)}px`);
    };

    // The fixed parts barely move with the font, so a second pass lands on the exact size
    const fitTwice = () => { fit(); fit(); };
    const observer = new ResizeObserver(fitTwice);
    observer.observe(nav);
    observer.observe(stage);
    document.fonts?.ready.then(fitTwice);
    return () => observer.disconnect();
  }, [navRef, stageRef]);
}

function Menu({ section, onSelect, reduce, stageRef }: {
  section: string; onSelect: (id: string) => void; reduce: boolean; stageRef: React.RefObject<HTMLElement | null>;
}) {
  const navRef = useRef<HTMLElement>(null);
  useFitMenuFont(navRef, stageRef);

  return (
    <nav
      ref={navRef}
      aria-label="Sections"
      className="relative z-10 flex min-w-0 flex-col justify-center"
      style={{ paddingLeft: 'clamp(28px, 2.6vw, 44px)', paddingRight: '24px' }}
    >
      <ul className="flex flex-col" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 'clamp(10px, 2.2vh, 24px)', transform: `rotate(-${MENU_TILT_DEG}deg)`, transformOrigin: 'left center' }}>
        {ITEMS.map((item, i) => {
          const active = item.id === section;
          return (
            <motion.li
              key={item.id}
              data-menu-item
              initial={reduce ? false : { x: -260, opacity: 0 }}
              animate={{ x: i * MENU_STEP_X, opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: reduce ? 0 : 0.15 + i * 0.06 }}
            >
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className="group relative flex items-center gap-3 whitespace-nowrap text-left outline-none"
                style={{ padding: '0 4px', fontSize: `var(--menu-font, ${MENU_FONT_FALLBACK})` }}
              >
                {/* Same selection slash and ransom lettering as the 3D city's radial menu */}
                <AnimatePresence>{active && <MenuHighlight key="hl" />}</AnimatePresence>
                <span className="relative" style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', color: '#FFFFFF', textShadow: '1px 1px 0 #0D0D0D' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <motion.span
                  data-menu-label
                  className="relative inline-block"
                  animate={{ scale: active ? ACTIVE_SCALE : 1 }}
                  transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 30 }}
                  style={{ transformOrigin: 'left center' }}
                >
                  <span className={`inline-block transition-transform duration-150 ease-out ${active ? '' : 'group-hover:translate-x-2 group-focus-visible:translate-x-2'}`}>
                    <RansomText text={item.label} />
                  </span>
                </motion.span>
                <span className="sr-only">{item.label}</span>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ── Chrome: top bar and control hints ─────────────────────────────────── */

function TopBar({ onExit, onHome }: { onExit: () => void; onHome: () => void }) {
  return (
    <header className="relative z-20 col-span-2 flex items-center justify-between gap-4" style={{ padding: '18px clamp(24px, 2.6vw, 44px) 6px' }}>
      <button
        type="button"
        onClick={onHome}
        aria-label="Home"
        className="outline-none focus-visible:ring-2 focus-visible:ring-white"
        style={{ background: '#0D0D0D', border: '3px solid #FFFFFF', transform: 'skewX(-12deg)', padding: '5px 12px', boxShadow: '4px 4px 0 #732424' }}
      >
        <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '20px', lineHeight: 1, color: '#FFFFFF' }}>
          {name.first[0]}<span style={{ color: '#D92323' }}>{name.last[0]}</span>
        </span>
      </button>

      <div className="flex items-center gap-2">
        <AudioButtons
          className="inline-flex h-9 w-9 items-center justify-center text-white outline-none transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
          style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF', background: '#0D0D0D' }}
          iconSize={17}
        />
        <button
          type="button"
          onClick={onExit}
          title="Switch to the 3D city"
          className="ml-2 inline-flex h-9 items-center px-4 outline-none transition-colors hover:bg-[#D92323] hover:text-white focus-visible:bg-[#D92323] focus-visible:text-white"
          style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF', background: '#FFFFFF', color: '#0D0D0D', boxShadow: '3px 3px 0 #D92323' }}
        >
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            3D mode
          </span>
        </button>
      </div>
    </header>
  );
}

function ChromeLink({ href, label, icon, children }: { href: string; label: string; icon?: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={icon ? label : undefined}
      className={`inline-flex h-9 items-center justify-center text-white outline-none transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black ${icon ? 'w-9' : 'px-3'}`}
      style={{ transform: 'skewX(-12deg)', border: '2px solid #FFFFFF', background: '#0D0D0D' }}
    >
      <span style={{ display: 'inline-block', transform: 'skewX(12deg)', ...(icon ? { width: '17px', height: '17px' } : { fontFamily: BARLOW, fontWeight: 700, fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.14em' }) }}>
        {children}
      </span>
    </a>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd style={{
      display: 'inline-grid', placeItems: 'center', minWidth: '26px', height: '24px', padding: '0 6px',
      background: '#FFFFFF', color: '#0D0D0D', fontFamily: ARCHIVO, fontSize: '12px', lineHeight: 1,
      boxShadow: '2px 2px 0 #D92323', transform: 'skewX(-10deg)',
    }}>
      {children}
    </kbd>
  );
}

/** Resume and profile links at the bottom right, on the same row as the control hints. */
function LinkBar() {
  return (
    <nav aria-label="Links" className="relative z-20 flex items-center justify-end gap-2" style={{ gridColumn: 2, gridRow: 3, padding: '10px clamp(24px, 2.6vw, 44px) 18px 12px' }}>
      <ChromeLink href={links.resume} label="Resume">Resume</ChromeLink>
      <ChromeLink href={links.github} label="GitHub" icon><GithubLogo color="currentColor" /></ChromeLink>
      <ChromeLink href={links.linkedin} label="LinkedIn" icon><LinkedinLogo color="currentColor" /></ChromeLink>
    </nav>
  );
}

/** Control hints along the bottom, like a game's button prompts. */
function HintBar({ section }: { section: string }) {
  const hint = (keys: React.ReactNode, text: string) => (
    <span className="inline-flex items-center gap-2" style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)' }}>
      <span className="inline-flex gap-1">{keys}</span>
      {text}
    </span>
  );
  return (
    <footer className="relative z-20 flex flex-wrap items-center gap-x-5 gap-y-2" style={{ gridColumn: 1, gridRow: 3, padding: '10px 12px 18px clamp(64px, 5vw, 80px)' }} aria-label="Controls">
      {hint(<><Key>↑</Key><Key>↓</Key></>, 'Select')}
      {section === 'projects' && hint(<><Key>←</Key><Key>→</Key></>, 'Browse')}
      {section !== 'home' && hint(<Key>Esc</Key>, 'Home')}
    </footer>
  );
}

/* ── Home ──────────────────────────────────────────────────────────────── */

function HomeScreen({ reduce, onStart, onProjects }: { reduce: boolean; onStart: () => void; onProjects: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <GlitchName reduce={reduce} scale={1.15} />

      <p style={{ fontFamily: BARLOW, fontSize: 'clamp(22px, 2.2vw, 34px)', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF', margin: '36px 0 0' }}>
        {title} <span style={{ color: '#D92323' }}>{'//'}</span> {location}
      </p>
      <p className="max-w-xl" style={{ fontFamily: BARLOW, fontSize: 'clamp(18px, 1.5vw, 23px)', fontWeight: 600, color: 'rgba(255,255,255,0.78)', margin: '8px 0 0' }}>
        {about.headline}
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
        <CallingCardButton tone="crimson" size="lg" onClick={onStart} trailing={<span aria-hidden="true">▶</span>}>
          Start
        </CallingCardButton>
        <CallingCardButton tone="chalk" onClick={onProjects} trailing={<span aria-hidden="true">→</span>}>
          Jump to projects
        </CallingCardButton>
      </div>

      {!reduce && (
        <motion.p
          className="mt-10"
          style={{ fontFamily: MONO, fontSize: '13px', fontWeight: 700, letterSpacing: '0.3em', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          Pick a section from the menu
        </motion.p>
      )}
    </div>
  );
}
