'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CallingCardButton } from '../p5/CallingCardButton';
import { Bullet, TiltCard, rustStrip, techTag, titleChip } from '../p5/cardParts';
import { GithubLogo } from './icons';
import { ScreenshotLightbox } from './ScreenshotLightbox';
import { fitTallScreenshot } from './fitScreenshot';
import { ARCHIVO, BARLOW, MONO, halftone } from '../Mobile/mobileStyles';
import { PORTFOLIO_DATA, formatPeriod, type Project } from '@/app/data/portfolio';

const { projects } = PORTFOLIO_DATA;

const years = projects.map((p) => Number(p.year)).filter(Number.isFinite);
/** "2025 — 2026", or one year if they're all the same. */
export const projectYearRange = years.length === 0 ? ''
  : Math.min(...years) === Math.max(...years) ? String(years[0])
  : `${Math.min(...years)} — ${Math.max(...years)}`;

/** One project in view at a time, with this much of the next one peeking in from the side. */
const PEEK = 130;
const STRIP_GAP = 28;

interface ProjectCarouselProps {
  /**
   * Multiplies every size. 1 for the simple-mode stage; larger for the 3D billboard,
   * which is laid out big and then shrunk by the scene.
   */
  scale?: number;
  /** Whether ← → (and A / D) should browse right now, e.g. only while the camera is at this billboard. */
  keysActive?: () => boolean;
  /** Shows an Expand button on each card; called with the project's index when it's pressed. */
  onExpand?: (index: number) => void;
}

/**
 * The Projects carousel, shared by the 3D billboard and simple mode: one wide card at a
 * time (screenshot beside the details), the next one peeking in, with arrows, dots, ← →
 * and sideways trackpad swipes. At the first or last project an arrow key is left alone,
 * so a page that also uses ← → (the 3D radial menu) can move on to another section.
 */
export function ProjectCarousel({ scale: s = 1, keysActive, onExpand }: ProjectCarouselProps) {
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const lastIndex = projects.length - 1;
  const goTo = useCallback((i: number) => setCurrent(Math.min(lastIndex, Math.max(0, i))), [lastIndex]);

  // Read in the key handler without re-subscribing on every change
  const currentRef = useRef(current);
  const keysActiveRef = useRef(keysActive);
  useLayoutEffect(() => {
    currentRef.current = current;
    keysActiveRef.current = keysActive;
  });

  useEffect(() => {
    // Capture phase, so a page-level ← → handler only sees the key when the carousel didn't use it
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (keysActiveRef.current && !keysActiveRef.current()) return;
      // An open screenshot viewer owns the keyboard
      if (document.querySelector('[aria-modal="true"]')) return;
      const dir = e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' ? 1
        : e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' ? -1 : 0;
      if (!dir) return;
      const next = currentRef.current + dir;
      if (next < 0 || next > lastIndex) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setCurrent(next);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lastIndex]);

  // A sideways trackpad swipe moves one card; a short cooldown keeps one swipe to one card
  const wheelLock = useRef(0);
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    const now = performance.now();
    if (now < wheelLock.current) return;
    wheelLock.current = now + 600;
    goTo(currentRef.current + (e.deltaX > 0 ? 1 : -1));
  };

  // Each step moves one card width (the strip's width minus the peek) plus the gap. The last
  // card lines up with the right edge instead, so no empty space shows after it. Slid with
  // margin-left rather than a transform: 2D transforms misbehave inside Firefox's CSS3D scene.
  const peek = PEEK * s;
  const gap = STRIP_GAP * s;
  const atLast = current === lastIndex && lastIndex > 0;
  const offset = `calc(${-current} * (100% - ${peek}px) - ${current * gap}px${atLast ? ` + ${peek}px` : ''})`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Controls: position readout and dots on the left, arrows on the right */}
      <div className="flex shrink-0 items-center" style={{ gap: `${24 * s}px` }}>
        <span aria-live="polite" style={{ fontFamily: ARCHIVO, fontSize: `${22 * s}px`, letterSpacing: '0.06em', color: '#FFFFFF' }}>
          {String(current + 1).padStart(2, '0')}
          <span style={{ color: 'rgba(255,255,255,0.45)' }}> / {String(projects.length).padStart(2, '0')}</span>
        </span>
        <div className="flex flex-1 items-center" style={{ gap: `${8 * s}px` }} role="group" aria-label="Jump to project">
          {projects.map((project, i) => (
            <button
              key={project.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show project ${i + 1}: ${project.title}${project.titleAccent ?? ''}`}
              aria-current={i === current ? 'true' : undefined}
              className="outline-none transition-[background,width] duration-200 hover:bg-white focus-visible:ring-2 focus-visible:ring-white"
              style={{
                height: `${12 * s}px`,
                width: `${(i === current ? 56 : 24) * s}px`,
                transform: 'skewX(-20deg)',
                background: i === current ? '#D92323' : 'rgba(255,255,255,0.3)',
                border: i === current ? `${2 * s}px solid #FFFFFF` : 'none',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
        <div className="flex items-center" style={{ gap: `${12 * s}px` }}>
          <ArrowButton s={s} direction="prev" disabled={current === 0} onClick={() => goTo(current - 1)} />
          <ArrowButton s={s} direction="next" disabled={current === lastIndex} onClick={() => goTo(current + 1)} />
        </div>
      </div>

      {/* The strip. The outer box clips the slide; its padding leaves room for the tilt and shadows. */}
      <div
        className="min-h-0 flex-1 overflow-hidden"
        style={{ margin: `${8 * s}px ${-12 * s}px 0`, padding: `${16 * s}px ${12 * s}px` }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        onWheel={onWheel}
      >
        <ol
          className="flex h-full"
          style={{
            listStyle: 'none', padding: 0, margin: 0, gap,
            // Fixed width: otherwise the negative margin widens the strip, and the cards (sized in % of it) with it
            width: '100%',
            marginLeft: offset,
            transition: reduce ? 'none' : 'margin-left 0.55s cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          {projects.map((project, i) => (
            <li
              key={project.id}
              className="flex h-full shrink-0"
              style={{ width: `calc(100% - ${peek}px)` }}
              aria-label={`Project ${i + 1} of ${projects.length}`}
              aria-hidden={i !== current}
              // A card peeking in from the side: clicking it brings it forward
              onClickCapture={(e) => {
                if (i === current) return;
                e.preventDefault();
                e.stopPropagation();
                goTo(i);
              }}
            >
              <ProjectCard project={project} index={i} current={i === current} s={s} onExpand={onExpand && (() => onExpand(i))} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function ArrowButton({ direction, disabled, onClick, s }: { direction: 'prev' | 'next'; disabled: boolean; onClick: () => void; s: number }) {
  const next = direction === 'next';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={next ? 'Next project' : 'Previous project'}
      className="grid place-items-center outline-none transition-[background,color,box-shadow,opacity] duration-150 enabled:cursor-pointer enabled:hover:bg-white enabled:hover:text-[#D92323] focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default"
      style={{
        width: `${56 * s}px`, height: `${48 * s}px`,
        transform: 'skewX(-12deg)',
        border: `${3 * s}px solid #FFFFFF`,
        background: next ? '#D92323' : '#0D0D0D',
        color: '#FFFFFF',
        boxShadow: disabled ? 'none' : `${4 * s}px ${4 * s}px 0 #732424`,
        opacity: disabled ? 0.3 : 1,
      }}
    >
      <span aria-hidden="true" style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: `${24 * s}px`, lineHeight: 1 }}>
        {next ? '→' : '←'}
      </span>
    </button>
  );
}

function ProjectCard({ project, index, current, s, onExpand }: {
  project: Project; index: number; current: boolean; s: number; onExpand?: () => void;
}) {
  const number = String(index + 1).padStart(2, '0');
  const buttonSize = s >= 1.3 ? 'lg' : 'md';

  return (
    <TiltCard
      s={s}
      tilt={index % 2 === 0 ? -0.4 : 0.4}
      className="flex flex-1 flex-col"
      style={{ opacity: current ? 1 : 0.45, cursor: current ? undefined : 'pointer', transition: 'transform 0.2s, box-shadow 0.2s, opacity 0.3s' }}
    >
      {/* Angled red corner */}
      <div aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, width: `${56 * s}px`, height: `${56 * s}px`, background: '#D92323', clipPath: 'polygon(100% 0, 100% 100%, 0 0)', zIndex: 1 }} />

      <div style={rustStrip(s)}>
        <span style={{ fontFamily: ARCHIVO, fontSize: `${22 * s}px`, letterSpacing: '0.1em', color: '#FFFFFF' }}>{number}</span>
        <span style={{ fontFamily: MONO, fontSize: `${12 * s}px`, fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.85)' }}>
          {formatPeriod(project.start, project.end)}
        </span>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            tabIndex={current ? undefined : -1}
            aria-label={`Expand ${project.title}${project.titleAccent ?? ''}`}
            className="outline-none transition-colors duration-150 hover:bg-[#D92323] hover:text-white focus-visible:bg-[#D92323] focus-visible:text-white"
            style={{
              // Clear of the red corner
              marginLeft: 'auto', marginRight: `${44 * s}px`,
              transform: 'skewX(-12deg)', background: '#FFFFFF', color: '#0D0D0D',
              border: `${2 * s}px solid #FFFFFF`, boxShadow: `${3 * s}px ${3 * s}px 0 #0D0D0D`,
              padding: `${4 * s}px ${12 * s}px`, cursor: 'pointer',
            }}
          >
            <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: `${13 * s}px`, letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1 }}>
              ⤢ Expand
            </span>
          </button>
        )}
      </div>

      <div className="relative grid min-h-0 flex-1 grid-cols-12" style={{ gap: `${28 * s}px`, padding: `${20 * s}px ${22 * s}px ${22 * s}px` }} inert={!current}>
        <div className="col-span-5 min-h-0">
          <ProjectMedia project={project} s={s} />
        </div>

        <div className="p5-scroll col-span-7 flex min-h-0 flex-col overflow-y-auto" style={{ gap: `${12 * s}px`, paddingRight: `${8 * s}px` }}>
          <div>
            <h3 className="flex flex-wrap items-center" style={{ gap: `${8 * s}px`, margin: `0 0 ${8 * s}px` }}>
              <span style={titleChip('chalk', `${30 * s}px`, s)}>{project.title}</span>
              {project.titleAccent && <span style={titleChip('crimson', `${30 * s}px`, s)}>{project.titleAccent}</span>}
            </h3>
            <p style={{ fontFamily: BARLOW, fontSize: `${18 * s}px`, fontWeight: 700, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D92323', margin: 0 }}>
              {project.subtitle}
            </p>
          </div>

          <ul className="flex flex-wrap" style={{ gap: `${8 * s}px`, listStyle: 'none', margin: 0, padding: 0 }}>
            {project.tech.map((t, i) => <li key={t} style={techTag(i, s)}>{t}</li>)}
          </ul>

          <p style={{ fontFamily: BARLOW, fontSize: `${19 * s}px`, lineHeight: 1.3, color: '#FFFFFF', margin: 0 }}>
            {project.brief}
          </p>

          <ul className="flex flex-col" style={{ gap: `${6 * s}px`, listStyle: 'none', margin: 0, padding: 0 }}>
            {project.details.map((point) => (
              <li key={point} className="flex items-start" style={{ gap: `${12 * s}px` }}>
                <Bullet s={s} />
                <span style={{ fontFamily: BARLOW, fontSize: `${16 * s}px`, lineHeight: 1.35, color: 'rgba(255,255,255,0.82)' }}>{point}</span>
              </li>
            ))}
          </ul>

          {(project.demo || project.link) && (
            <div className="mt-auto flex flex-wrap" style={{ gap: `${20 * s}px`, paddingTop: `${8 * s}px` }}>
              {project.demo && (
                <CallingCardButton tone="crimson" size={buttonSize} href={project.demo} icon={<span aria-hidden="true">↗</span>}>
                  Live demo
                </CallingCardButton>
              )}
              {project.link && (
                <CallingCardButton
                  tone={project.demo ? 'chalk' : 'crimson'}
                  size={buttonSize}
                  href={project.link}
                  icon={<span style={{ display: 'inline-block', width: '0.9em', height: '0.9em' }}><GithubLogo color="currentColor" /></span>}
                >
                  GitHub
                </CallingCardButton>
              )}
            </div>
          )}
        </div>
      </div>
    </TiltCard>
  );
}

/** Main screenshot with a thumbnail strip; any of them opens the zoomable lightbox. */
function ProjectMedia({ project, s }: { project: Project; s: number }) {
  const [shown, setShown] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const shots = project.screenshots;
  const frame = `${3 * s}px solid #FFFFFF`;

  if (shots.length === 0) {
    return (
      <div className="relative grid place-items-center" style={{ aspectRatio: '16 / 10', border: frame, background: '#141414', overflow: 'hidden' }}>
        <div aria-hidden="true" style={halftone('rgba(123,123,123,0.3)', 1)} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(217,35,35,0.12) 0 2px, transparent 2px 6px)' }} />
        <div className="relative flex flex-col items-center" style={{ gap: `${12 * s}px` }}>
          <span style={{ fontFamily: ARCHIVO, fontSize: `${36 * s}px`, fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF', textShadow: `${4 * s}px ${4 * s}px 0 #D92323`, transform: 'rotate(-3deg)', lineHeight: 1 }}>
            No signal
          </span>
          <span style={{ fontFamily: MONO, fontSize: `${11 * s}px`, fontWeight: 700, letterSpacing: '0.24em', color: '#0D0D0D', background: '#FFFFFF', padding: `${3 * s}px ${10 * s}px` }}>
            SCREENSHOTS INCOMING
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ gap: `${12 * s}px` }}>
      <button
        type="button"
        onClick={() => setLightbox(shown)}
        aria-label={`Enlarge screenshot: ${shots[shown].alt}`}
        className="group relative block w-full outline-none focus-visible:ring-4 focus-visible:ring-[#D92323]"
        style={{ aspectRatio: '16 / 10', border: frame, background: '#0D0D0D', cursor: 'zoom-in', padding: 0, overflow: 'hidden' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- remote screenshots, no next/image config for these hosts */}
        <img key={shots[shown].src} src={shots[shown].src} alt={shots[shown].alt} loading="lazy" onLoad={fitTallScreenshot} className="absolute inset-0 h-full w-full" style={{ objectFit: 'cover', objectPosition: 'top' }} />
        <span style={{ position: 'absolute', top: `${8 * s}px`, left: `${8 * s}px`, fontFamily: MONO, fontSize: `${11 * s}px`, fontWeight: 700, letterSpacing: '0.16em', color: '#FFFFFF', background: '#D92323', padding: `${2 * s}px ${7 * s}px` }}>
          {String(shown + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
        </span>
        <span className="opacity-0 transition-opacity group-hover:opacity-100" style={{ position: 'absolute', right: `${8 * s}px`, bottom: `${8 * s}px`, fontFamily: ARCHIVO, fontSize: `${13 * s}px`, textTransform: 'uppercase', color: '#0D0D0D', background: '#FFFFFF', padding: `${4 * s}px ${10 * s}px` }}>
          ⤢ Enlarge
        </span>
      </button>
      {shots.length > 1 && (
        <ul className="grid" style={{ gap: `${8 * s}px`, gridTemplateColumns: `repeat(${shots.length}, 1fr)`, listStyle: 'none', margin: 0, padding: 0 }}>
          {shots.map((shot, i) => (
            <li key={shot.src}>
              <button
                type="button"
                onClick={() => setShown(i)}
                aria-label={`Show screenshot ${i + 1}: ${shot.alt}`}
                aria-pressed={i === shown}
                className="relative block w-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{ aspectRatio: '16 / 10', padding: 0, overflow: 'hidden', border: `${3 * s}px solid ${i === shown ? '#D92323' : 'rgba(255,255,255,0.4)'}`, background: '#0D0D0D', opacity: i === shown ? 1 : 0.65 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- remote screenshots */}
                <img src={shot.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full" style={{ objectFit: 'cover', objectPosition: 'top' }} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {lightbox !== null && (
        <ScreenshotLightbox
          screenshots={shots}
          startIndex={lightbox}
          title={[project.title, project.titleAccent].filter(Boolean).join('')}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
