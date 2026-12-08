'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SlantBanner } from '../p5/SlantBanner';
import { SECTION_HEADINGS } from '../Billboards/sectionHeadings';

const ARCHIVO = "'Archivo Black', Impact, sans-serif";

type NavItem = { id: string; label: string };

interface MobileSectionSheetProps {
  section: string;
  prev?: NavItem;
  next?: NavItem;
  onClose: () => void;
  onNavigate: (id: string) => void;
  children: React.ReactNode;
}

const FULL = 'inset(0px 0px 0px 0px)';
const keepFramerOnMainThread = () => {};

/**
 * clip-paths built from the billboard's on-screen box: `box` crops the sheet to the
 * billboard (where it grows from), `point` collapses it to the billboard's centre
 * (where it shrinks to, so it closes completely instead of stopping at a rectangle).
 */
function billboardClips(section: string): { box: string; point: string } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const el = document.querySelector(`.billboard-${section}`);
  const r = el?.getBoundingClientRect() ?? { top: vh * 0.45, bottom: vh * 0.55, left: vw * 0.3, right: vw * 0.7 };
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  const top = clamp(r.top, vh);
  const bottom = clamp(r.bottom, vh);
  const left = clamp(r.left, vw);
  const right = clamp(r.right, vw);
  const cy = (top + bottom) / 2;
  const cx = (left + right) / 2;
  return {
    box: `inset(${top}px ${vw - right}px ${vh - bottom}px ${left}px)`,
    point: `inset(${cy}px ${vw - cx}px ${vh - cy}px ${cx}px)`,
  };
}

/**
 * Full-screen reading view for a billboard on phones. It grows out of the
 * billboard's on-screen rectangle, so it reads as the billboard coming closer.
 */
export function MobileSectionSheet({ section, prev, next, onClose, onNavigate, children }: MobileSectionSheetProps) {
  const heading = SECTION_HEADINGS[section];
  const reduce = useReducedMotion();
  // Measured once on open: grow from the billboard, collapse back into its centre on close.
  const [clips] = useState(() => billboardClips(section));
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Focus the close button on open, and give focus back to whatever had it on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  // New section: start reading from the top.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [section]);

  // Escape closes the sheet only; capture phase so the menu doesn't also close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const onTouchStart = (e: React.TouchEvent) => {
    // Swipes inside a horizontal scroller (e.g. a screenshot strip) belong to that scroller
    if ((e.target as Element).closest('[data-own-swipe]')) {
      touchStart.current = null;
      return;
    }
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // A clearly horizontal swipe moves between sections; anything else is a scroll.
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (dx < 0 && next) onNavigate(next.id);
    if (dx > 0 && prev) onNavigate(prev.id);
  };

  return (
    <motion.div
      data-ui
      role="dialog"
      aria-modal="true"
      aria-label={heading?.title ?? section}
      className="pointer-events-auto fixed inset-0 z-50 flex flex-col"
      style={{ background: '#0D0D0D' }}
      initial={reduce ? { opacity: 0 } : { clipPath: clips.box }}
      animate={reduce ? { opacity: 1 } : { clipPath: FULL, transition: { duration: 0.42, ease: [0.23, 1, 0.32, 1] } }}
      exit={reduce ? { opacity: 0 } : { clipPath: clips.point, transition: { duration: 0.36, ease: [0.65, 0, 0.35, 1] } }}
      // An onUpdate handler makes Framer animate clip-path frame by frame instead of
      // as a browser Web Animation. The Web Animation version leaves the inline style
      // at "fully open", so the sheet flashed back for one frame before unmounting.
      onUpdate={keepFramerOnMainThread}
      transition={{ duration: 0.15 }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Halftone texture behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{
        backgroundImage: 'radial-gradient(rgba(217,35,35,0.18) 1.4px, transparent 1.5px)',
        backgroundSize: '10px 10px',
      }} />

      {/* Header: the same banner the billboard shows, full width, with the close button sitting on it */}
      <header className="relative shrink-0 px-3 pt-4">
        {/* Block wrapper: the banner's bottom margin collapses out of it, so its
            height is exactly the red bar and the button centres on the bar. */}
        <div className="relative">
          {heading && <SlantBanner {...heading} titleSize="26px" />}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close and return to the city"
            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center outline-none focus-visible:bg-white focus-visible:text-black"
            style={{ border: '3px solid #FFFFFF', background: '#0D0D0D', color: '#FFFFFF', boxShadow: '3px 3px 0 #0D0D0D', fontFamily: ARCHIVO, fontSize: '18px', lineHeight: 1 }}
          >
            ✕
          </button>
        </div>
      </header>

      {/* Content */}
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-4">
        {children}
      </div>

      {/* Section tabs */}
      <nav aria-label="Sections" className="relative flex shrink-0 items-stretch gap-2 px-3 py-3" style={{ borderTop: '3px solid #FFFFFF', background: '#141414' }}>
        <SectionTab item={prev} direction="prev" onNavigate={onNavigate} />
        <SectionTab item={next} direction="next" onNavigate={onNavigate} />
      </nav>
    </motion.div>
  );
}

function SectionTab({ item, direction, onNavigate }: { item?: NavItem; direction: 'prev' | 'next'; onNavigate: (id: string) => void }) {
  if (!item) return <span className="flex-1" aria-hidden="true" />;
  const isNext = direction === 'next';
  return (
    <button
      type="button"
      onClick={() => onNavigate(item.id)}
      className={`flex flex-1 items-center gap-2 px-3 py-2 outline-none focus-visible:bg-white focus-visible:text-black ${isNext ? 'justify-end text-right' : 'justify-start text-left'}`}
      style={{
        transform: 'skewX(-10deg)',
        border: '2px solid #FFFFFF',
        background: isNext ? '#D92323' : '#0D0D0D',
        color: '#FFFFFF',
        fontFamily: ARCHIVO, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.06em',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', transform: 'skewX(10deg)' }}>
        {!isNext && <span aria-hidden="true">←</span>}
        <span>{item.label}</span>
        {isNext && <span aria-hidden="true">→</span>}
      </span>
    </button>
  );
}
