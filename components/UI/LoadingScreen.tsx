'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useProgress } from '@react-three/drei';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';

const { name, title, location, about } = PORTFOLIO_DATA;

/**
 * Shown while the 3D city downloads, so the first thing a visitor sees is
 * who this is and what they do, not a blank screen. Once it's `ready` it asks the
 * visitor to enter: that click is what lets the browser play the music after the fly-in.
 * The click / key itself is handled by the page's window listeners.
 */
export function LoadingScreen({ ready = false, onSimple }: { ready?: boolean; onSimple?: () => void }) {
  const reduce = useReducedMotion();
  const { progress } = useProgress();
  const pct = ready ? 100 : Math.round(progress);
  const [touch] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches,
  );

  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col justify-center bg-[#141414] px-6 sm:px-16"
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      role="status"
      aria-live="polite"
    >
      <p style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '14px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>
        {PORTFOLIO_DATA.greeting}
      </p>
      <h1 className="mt-2 flex flex-wrap items-center gap-3" style={{ fontFamily: "'Archivo Black', Impact, sans-serif", textTransform: 'uppercase', lineHeight: 1 }}>
        <span className="text-[44px] sm:text-[72px]" style={{ background: '#FFFFFF', color: '#0D0D0D', padding: '4px 14px', transform: 'rotate(-2deg)' }}>{name.first}</span>
        <span className="text-[44px] sm:text-[72px]" style={{ background: '#D92323', color: '#FFFFFF', padding: '4px 14px', transform: 'rotate(1.5deg)' }}>{name.last}</span>
      </h1>
      <p className="mt-5 text-[24px] sm:text-[32px]" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF' }}>
        {title} <span style={{ color: '#D92323' }}>{'//'}</span> {location}
      </p>
      <p className="mt-2 max-w-xl text-[18px] sm:text-[20px]" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>
        {about.headline}
      </p>

      <div className="mt-10 w-full max-w-md" style={{ minHeight: '88px' }}>
        <AnimatePresence mode="wait" initial={false}>
          {ready ? (
            <motion.div
              key="enter"
              className="flex flex-col items-start gap-3"
              initial={reduce ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            >
              <motion.button
                type="button"
                aria-label="Enter the city"
                className="pointer-events-auto cursor-pointer px-6 py-3 outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{ background: '#D92323', border: '3px solid #FFFFFF', boxShadow: '5px 5px 0 #0D0D0D', skewX: -12 }}
                animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                autoFocus
              >
                <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '22px', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#FFFFFF' }}>
                  {touch ? 'Tap to enter' : 'Click to enter'} ▶
                </span>
              </motion.button>
              <span className="inline-flex items-center gap-2" style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '12px', letterSpacing: '0.18em', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>
                <Volume2 size={14} strokeWidth={2.4} aria-hidden="true" />
                {touch ? 'Sound on' : 'Or press any key · sound on'}
              </span>
            </motion.div>
          ) : (
            <motion.div key="progress" exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="flex justify-between" style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '12px', letterSpacing: '0.18em', color: 'rgba(255,255,255,0.6)' }}>
                <span>LOADING THE CITY</span>
                <span>{pct}%</span>
              </div>
              <div className="mt-2 h-3 w-full" style={{ background: '#2a2a2a', transform: 'skewX(-12deg)', border: '2px solid #FFFFFF' }}>
                <div className="h-full transition-[width] duration-200" style={{ width: `${pct}%`, background: '#D92323' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {onSimple && (
        <button
          type="button"
          data-ui
          onClick={onSimple}
          className="pointer-events-auto mt-8 self-start px-4 py-2 text-white outline-none transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
          style={{ border: '2px solid #FFFFFF', transform: 'skewX(-12deg)' }}
        >
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Skip the city: simple mode →
          </span>
        </button>
      )}
    </motion.div>
  );
}
