'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { SlantBanner } from '@/components/p5/SlantBanner';
import { SkewBadge } from '@/components/p5/SkewBadge';
import { CallingCardButton } from '@/components/p5/CallingCardButton';
import { SECTION_HEADINGS } from '@/components/Billboards/sectionHeadings';
import { GithubLogo, LinkedinLogo, MailLogo } from '@/components/Billboards/icons';
import { ScreenshotLightbox } from '@/components/Billboards/ScreenshotLightbox';
import { ARCHIVO, BARLOW, MONO, halftone } from '@/components/Mobile/mobileStyles';
import { PORTFOLIO_DATA, formatPeriod, type ContactChannel, type Project } from '@/app/data/portfolio';

/**
 * Desktop screens for simple mode's game menu. Each one fills the stage exactly:
 * banner on top, body below. The page never scrolls; if a short window runs out of
 * room, only that screen's body scrolls.
 */

const { name, title, location, about, skills, projects, experience, links } = PORTFOLIO_DATA;

const BANNER_TITLE = 'clamp(28px, min(2.8vw, 4.6vh), 44px)';

const highlightTones = {
  ink: { background: '#0D0D0D', color: '#FFFFFF' },
  crimson: { background: '#D92323', color: '#FFFFFF' },
};

const titleChip = (tone: 'chalk' | 'crimson', size: string): React.CSSProperties => ({
  display: 'inline-block',
  background: tone === 'chalk' ? '#FFFFFF' : '#D92323',
  color: tone === 'chalk' ? '#0D0D0D' : '#FFFFFF',
  fontFamily: ARCHIVO, fontSize: size, textTransform: 'uppercase', lineHeight: 1,
  padding: '5px 12px', boxShadow: '4px 4px 0 #0D0D0D',
  transform: tone === 'crimson' ? 'rotate(-1deg)' : undefined,
});

const techTag = (i: number): React.CSSProperties => ({
  padding: '3px 9px',
  fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
  background: i % 2 === 0 ? '#FFFFFF' : 'transparent',
  color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
  border: i % 2 === 0 ? '2px solid #FFFFFF' : '2px solid #7B7B7B',
  transform: i % 3 === 0 ? 'rotate(-1.5deg)' : 'rotate(1deg)',
});

const rustStrip: React.CSSProperties = {
  position: 'relative', display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0,
  borderBottom: '3px solid #FFFFFF', background: '#732424', padding: '9px 18px',
};

function Bullet() {
  return (
    <span aria-hidden="true" style={{
      marginTop: '8px', width: '11px', height: '11px', flexShrink: 0,
      background: '#D92323', transform: 'skewX(-12deg)', display: 'inline-block',
    }} />
  );
}

/** Banner on top, body filling the rest. The body scrolls only if the window is too short. */
function Screen({ banner, children, bodyClassName = '' }: { banner: React.ReactNode; children: React.ReactNode; bodyClassName?: string }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">{banner}</div>
      <div className={`p5-scroll -mx-3 min-h-0 flex-1 overflow-y-auto px-3 pb-1.5 pt-3 ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
}

/** A card that sits slightly tilted and straightens + lifts on hover, like the billboard cards. */
function TiltCard({ tilt, shadow = '#732424', className = '', style, children }: {
  tilt: number; shadow?: string; className?: string; style?: React.CSSProperties; children: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={className}
      style={{
        position: 'relative', overflow: 'hidden',
        border: '4px solid #FFFFFF', background: '#0D0D0D',
        boxShadow: hovered ? `10px 10px 0 ${shadow}` : `6px 6px 0 ${shadow}`,
        transform: hovered ? 'rotate(0deg) translate(-3px, -3px)' : `rotate(${tilt}deg)`,
        transition: 'transform 0.2s, box-shadow 0.2s',
        ...style,
      }}
    >
      <div aria-hidden="true" style={halftone('rgba(123,123,123,0.35)', 0.4)} />
      {children}
    </article>
  );
}

/* ── ABOUT ─────────────────────────────────────────────────────────────── */

export function DesktopAbout() {
  return (
    <Screen
      banner={
        <SlantBanner
          {...SECTION_HEADINGS.about}
          titleSize={BANNER_TITLE}
          meta={
            <>
              <SkewBadge tone="chalk">{title.toUpperCase()}</SkewBadge>
              <SkewBadge tone="ink">{location.toUpperCase()}</SkewBadge>
            </>
          }
        />
      }
    >
      <div className="flex flex-col gap-5">
        {/* The bio as a wide speech panel: headline on the left, the rest beside it */}
        <div className="relative shrink-0">
          <div className="grid grid-cols-12 items-center gap-6" style={{ border: '4px solid #0D0D0D', background: '#FFFFFF', boxShadow: '8px 8px 0 #D92323', transform: 'rotate(-0.5deg)', padding: '14px 22px 16px' }}>
            <div className="col-span-5">
              <p style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#D92323', margin: '0 0 10px' }}>
                {`${name.first} ${name.last} // Introduction`}
              </p>
              <p style={{ fontFamily: BARLOW, fontSize: 'clamp(24px, 2.1vw, 36px)', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1.02, color: '#0D0D0D', margin: 0 }}>
                {about.headline}
              </p>
            </div>
            <p className="col-span-7" style={{ fontFamily: BARLOW, fontSize: 'clamp(17px, 1.35vw, 21px)', lineHeight: 1.35, color: 'rgba(13,13,13,0.86)', margin: 0, paddingLeft: '20px', borderLeft: '4px solid #D92323' }}>
              {about.bio.map((segment, i) =>
                typeof segment === 'string' ? (
                  <React.Fragment key={i}>{segment}</React.Fragment>
                ) : (
                  <span key={i} style={{ ...highlightTones[segment.tone], padding: '1px 7px', fontWeight: 700 }}>{segment.highlight}</span>
                ),
              )}
            </p>
          </div>
          <span aria-hidden="true" style={{
            position: 'absolute', bottom: '-16px', left: '60px', width: 0, height: 0,
            borderLeft: '16px solid transparent', borderTop: '16px solid #0D0D0D',
          }} />
        </div>

        {/* Skills: every group open at once */}
        <section aria-labelledby="d-skills-heading">
          <h3 id="d-skills-heading" className="flex items-center gap-4" style={{ fontFamily: ARCHIVO, fontSize: '18px', fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#FFFFFF', margin: '0 0 10px' }}>
            Skills
            <span aria-hidden="true" className="flex-1" style={{ height: '4px', background: 'repeating-linear-gradient(-45deg, #D92323 0 8px, transparent 8px 14px)' }} />
          </h3>
          <ul className="grid grid-cols-3 gap-3.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {skills.map((skill, i) => (
              <li key={skill.label} className="flex">
                <TiltCard tilt={i % 2 === 0 ? -0.7 : 0.7} shadow="#0D0D0D" className="flex-1" style={{ borderWidth: '3px' }}>
                  <div style={{ ...rustStrip, padding: '5px 12px', background: i % 3 === 1 ? '#D92323' : '#732424' }}>
                    <span aria-hidden="true" style={{
                      display: 'grid', placeItems: 'center', width: '26px', height: '26px', flexShrink: 0,
                      border: '2px solid #FFFFFF', background: '#0D0D0D', color: '#D92323', fontSize: '12px',
                    }}>
                      {skill.icon}
                    </span>
                    <span style={{ fontFamily: BARLOW, fontSize: '18px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1, color: '#FFFFFF' }}>
                      {skill.label}
                    </span>
                    <span aria-hidden="true" style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: '11px', fontWeight: 700, padding: '1px 6px', background: '#FFFFFF', color: '#0D0D0D' }}>
                      {String(skill.items.length).padStart(2, '0')}
                    </span>
                  </div>
                  <ul className="relative flex flex-wrap gap-1.5" style={{ listStyle: 'none', margin: 0, padding: '7px 10px 9px' }}>
                    {skill.items.map((item, j) => (
                      <li key={item} style={{
                        padding: '1px 7px',
                        fontFamily: BARLOW, fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.2,
                        background: j % 2 === 0 ? '#FFFFFF' : 'transparent',
                        color: j % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
                        border: j % 2 === 0 ? '2px solid #FFFFFF' : '2px solid #7B7B7B',
                      }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Screen>
  );
}

/* ── PROJECTS ──────────────────────────────────────────────────────────── */

const years = projects.map((p) => Number(p.year)).filter(Number.isFinite);
const yearRange = years.length === 0 ? ''
  : Math.min(...years) === Math.max(...years) ? String(years[0])
  : `${Math.min(...years)} — ${Math.max(...years)}`;

/** One project in view at a time, with this much of the next one peeking in from the right. */
const PEEK = 130;
const STRIP_GAP = 28;

export function DesktopProjects() {
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const lastIndex = projects.length - 1;
  const goTo = useCallback((i: number) => setCurrent(Math.min(lastIndex, Math.max(0, i))), [lastIndex]);
  const move = useCallback((dir: -1 | 1) => setCurrent((c) => Math.min(lastIndex, Math.max(0, c + dir))), [lastIndex]);

  // ← → browse projects from anywhere on the screen (an open screenshot viewer keeps its own keys)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); move(-1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  // A sideways trackpad swipe moves one card; a short cooldown keeps one swipe to one card
  const wheelLock = useRef(0);
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    const now = performance.now();
    if (now < wheelLock.current) return;
    wheelLock.current = now + 600;
    move(e.deltaX > 0 ? 1 : -1);
  };

  // Each step moves one card width (the track's width minus the peek) plus the gap.
  // The last card lines up with the right edge instead, so no empty space shows after it.
  const atLast = current === lastIndex && lastIndex > 0;
  const offset = `calc(${-current} * (100% - ${PEEK}px) - ${current * STRIP_GAP}px${atLast ? ` + ${PEEK}px` : ''})`;

  return (
    <Screen
      bodyClassName="flex flex-col !overflow-hidden"
      banner={
        <SlantBanner
          {...SECTION_HEADINGS.projects}
          titleSize={BANNER_TITLE}
          meta={
            <>
              {yearRange && <SkewBadge tone="ink">{yearRange}</SkewBadge>}
              <CallingCardButton tone="chalk" href={links.github} trailing={<span aria-hidden="true">→</span>}>
                All on GitHub
              </CallingCardButton>
            </>
          }
        />
      }
    >
      {/* Controls: position readout and dots on the left, arrows on the right */}
      <div className="flex shrink-0 items-center gap-6">
        <span aria-live="polite" style={{ fontFamily: ARCHIVO, fontSize: '22px', letterSpacing: '0.06em', color: '#FFFFFF' }}>
          {String(current + 1).padStart(2, '0')}
          <span style={{ color: 'rgba(255,255,255,0.45)' }}> / {String(projects.length).padStart(2, '0')}</span>
        </span>
        <div className="flex flex-1 items-center gap-2" role="group" aria-label="Jump to project">
          {projects.map((project, i) => (
            <button
              key={project.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show project ${i + 1}: ${project.title}${project.titleAccent ?? ''}`}
              aria-current={i === current ? 'true' : undefined}
              className="h-3 outline-none transition-[background,width] duration-200 hover:bg-white focus-visible:ring-2 focus-visible:ring-white"
              style={{
                width: i === current ? '56px' : '24px',
                transform: 'skewX(-20deg)',
                background: i === current ? '#D92323' : 'rgba(255,255,255,0.3)',
                border: i === current ? '2px solid #FFFFFF' : 'none',
              }}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <ArrowButton direction="prev" disabled={current === 0} onClick={() => move(-1)} />
          <ArrowButton direction="next" disabled={current === lastIndex} onClick={() => move(1)} />
        </div>
      </div>

      {/* The strip. The outer box clips the slide; its padding leaves room for the tilt and shadows. */}
      <div
        className="-mx-3 mt-2 min-h-0 flex-1 overflow-hidden px-3 pb-4 pt-4"
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        onWheel={onWheel}
      >
        <ol
          className="flex h-full"
          style={{
            listStyle: 'none', padding: 0, margin: 0, gap: STRIP_GAP,
            transform: `translateX(${offset})`,
            transition: reduce ? 'none' : 'transform 0.55s cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          {projects.map((project, i) => (
            <li
              key={project.id}
              className="flex h-full shrink-0"
              style={{ width: `calc(100% - ${PEEK}px)` }}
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
              <ProjectCard project={project} index={i} current={i === current} />
            </li>
          ))}
        </ol>
      </div>
    </Screen>
  );
}

function ArrowButton({ direction, disabled, onClick }: { direction: 'prev' | 'next'; disabled: boolean; onClick: () => void }) {
  const next = direction === 'next';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={next ? 'Next project' : 'Previous project'}
      className="grid h-12 w-14 place-items-center outline-none transition-[background,color,box-shadow,opacity] duration-150 enabled:hover:bg-white enabled:hover:text-[#D92323] focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default"
      style={{
        transform: 'skewX(-12deg)',
        border: '3px solid #FFFFFF',
        background: next ? '#D92323' : '#0D0D0D',
        color: '#FFFFFF',
        boxShadow: disabled ? 'none' : '4px 4px 0 #732424',
        opacity: disabled ? 0.3 : 1,
      }}
    >
      <span aria-hidden="true" style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '24px', lineHeight: 1 }}>
        {next ? '→' : '←'}
      </span>
    </button>
  );
}

function ProjectCard({ project, index, current }: { project: Project; index: number; current: boolean }) {
  const number = String(index + 1).padStart(2, '0');

  return (
    <TiltCard
      tilt={index % 2 === 0 ? -0.4 : 0.4}
      className="flex flex-1 flex-col"
      style={{ opacity: current ? 1 : 0.45, cursor: current ? undefined : 'pointer', transition: 'transform 0.2s, box-shadow 0.2s, opacity 0.3s' }}
    >
      {/* Angled red corner */}
      <div aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, width: '56px', height: '56px', background: '#D92323', clipPath: 'polygon(100% 0, 100% 100%, 0 0)', zIndex: 1 }} />

      <div style={rustStrip}>
        <span style={{ fontFamily: ARCHIVO, fontSize: '22px', letterSpacing: '0.1em', color: '#FFFFFF' }}>{number}</span>
        <span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.85)' }}>
          {formatPeriod(project.start, project.end)}
        </span>
      </div>

      <div className="relative grid min-h-0 flex-1 grid-cols-12 gap-7" style={{ padding: '20px 22px 22px' }} inert={!current}>
        <div className="col-span-5 min-h-0">
          <ProjectMedia project={project} />
        </div>

        <div className="p5-scroll col-span-7 flex min-h-0 flex-col gap-3 overflow-y-auto pr-2">
          <div>
            <h3 className="flex flex-wrap items-center gap-2" style={{ margin: '0 0 8px' }}>
              <span style={titleChip('chalk', 'clamp(24px, 2.1vw, 32px)')}>{project.title}</span>
              {project.titleAccent && <span style={titleChip('crimson', 'clamp(24px, 2.1vw, 32px)')}>{project.titleAccent}</span>}
            </h3>
            <p style={{ fontFamily: BARLOW, fontSize: '18px', fontWeight: 700, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D92323', margin: 0 }}>
              {project.subtitle}
            </p>
          </div>

          <ul className="flex flex-wrap gap-2" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {project.tech.map((t, i) => <li key={t} style={techTag(i)}>{t}</li>)}
          </ul>

          <p style={{ fontFamily: BARLOW, fontSize: '19px', lineHeight: 1.3, color: '#FFFFFF', margin: 0 }}>
            {project.brief}
          </p>

          <ul className="flex flex-col gap-1.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {project.details.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <Bullet />
                <span style={{ fontFamily: BARLOW, fontSize: '16px', lineHeight: 1.35, color: 'rgba(255,255,255,0.82)' }}>{point}</span>
              </li>
            ))}
          </ul>

          {(project.demo || project.link) && (
            <div className="mt-auto flex flex-wrap gap-5 pt-2">
              {project.demo && (
                <CallingCardButton tone="crimson" href={project.demo} icon={<span aria-hidden="true">↗</span>}>
                  Live demo
                </CallingCardButton>
              )}
              {project.link && (
                <CallingCardButton
                  tone={project.demo ? 'chalk' : 'crimson'}
                  href={project.link}
                  icon={<span style={{ display: 'inline-block', width: '20px', height: '20px' }}><GithubLogo color="currentColor" /></span>}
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
function ProjectMedia({ project }: { project: Project }) {
  const [shown, setShown] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const shots = project.screenshots;

  if (shots.length === 0) {
    return (
      <div className="relative grid place-items-center" style={{ aspectRatio: '16 / 10', border: '3px solid #FFFFFF', background: '#141414', overflow: 'hidden' }}>
        <div aria-hidden="true" style={halftone('rgba(123,123,123,0.3)', 1)} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(217,35,35,0.12) 0 2px, transparent 2px 6px)' }} />
        <div className="relative flex flex-col items-center gap-3">
          <span style={{ fontFamily: ARCHIVO, fontSize: 'clamp(28px, 2.6vw, 40px)', fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF', textShadow: '4px 4px 0 #D92323', transform: 'rotate(-3deg)', lineHeight: 1 }}>
            No signal
          </span>
          <span style={{ fontFamily: MONO, fontSize: '11px', fontWeight: 700, letterSpacing: '0.24em', color: '#0D0D0D', background: '#FFFFFF', padding: '3px 10px' }}>
            SCREENSHOTS INCOMING
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setLightbox(shown)}
        aria-label={`Enlarge screenshot: ${shots[shown].alt}`}
        className="group relative block w-full outline-none focus-visible:ring-4 focus-visible:ring-[#D92323]"
        style={{ aspectRatio: '16 / 10', border: '3px solid #FFFFFF', background: '#0D0D0D', cursor: 'zoom-in', padding: 0, overflow: 'hidden' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- remote screenshots, no next/image config for these hosts */}
        <img src={shots[shown].src} alt={shots[shown].alt} loading="lazy" className="absolute inset-0 h-full w-full transition-transform duration-300 group-hover:scale-[1.03]" style={{ objectFit: 'cover', objectPosition: 'top' }} />
        <span style={{ position: 'absolute', top: '8px', left: '8px', fontFamily: MONO, fontSize: '11px', fontWeight: 700, letterSpacing: '0.16em', color: '#FFFFFF', background: '#D92323', padding: '2px 7px' }}>
          {String(shown + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
        </span>
        <span className="opacity-0 transition-opacity group-hover:opacity-100" style={{ position: 'absolute', right: '8px', bottom: '8px', fontFamily: ARCHIVO, fontSize: '13px', textTransform: 'uppercase', color: '#0D0D0D', background: '#FFFFFF', padding: '4px 10px' }}>
          ⤢ Enlarge
        </span>
      </button>
      {shots.length > 1 && (
        <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${shots.length}, 1fr)`, listStyle: 'none', margin: 0, padding: 0 }}>
          {shots.map((shot, i) => (
            <li key={shot.src}>
              <button
                type="button"
                onClick={() => setShown(i)}
                aria-label={`Show screenshot ${i + 1}: ${shot.alt}`}
                aria-pressed={i === shown}
                className="relative block w-full outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{ aspectRatio: '16 / 10', padding: 0, overflow: 'hidden', border: `3px solid ${i === shown ? '#D92323' : 'rgba(255,255,255,0.4)'}`, background: '#0D0D0D', opacity: i === shown ? 1 : 0.65 }}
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

/* ── EXPERIENCE ────────────────────────────────────────────────────────── */

export function DesktopExperience() {
  return (
    <Screen
      banner={
        <SlantBanner
          {...SECTION_HEADINGS.experience}
          titleSize={BANNER_TITLE}
          meta={
            <>
              <SkewBadge tone="chalk">{title.toUpperCase()}</SkewBadge>
              <SkewBadge tone="ink">{experience.length} {experience.length === 1 ? 'ROLE' : 'ROLES'}</SkewBadge>
            </>
          }
        />
      }
    >
      {/* Timeline: dates on a red spine at the left, role cards to the right */}
      <ol className="relative flex flex-col gap-10 pt-2" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <span aria-hidden="true" className="absolute bottom-0 top-0" style={{ left: '214px', width: '6px', background: 'repeating-linear-gradient(-45deg, #D92323 0 8px, #0D0D0D 8px 14px)', borderLeft: '2px solid #FFFFFF', borderRight: '2px solid #FFFFFF' }} />
        {experience.map((entry, i) => (
          <li key={`${entry.org}-${entry.start}`} className="relative grid items-start gap-12" style={{ gridTemplateColumns: '190px 1fr' }}>
            <div className="flex flex-col items-end gap-2 pt-3 text-right">
              <span style={{ fontFamily: ARCHIVO, fontSize: '54px', lineHeight: 0.9, color: 'transparent', WebkitTextStroke: '2px #FFFFFF' }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span style={{ fontFamily: BARLOW, fontSize: '19px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#FFFFFF', lineHeight: 1.1 }}>
                {formatPeriod(entry.start, entry.end)}
              </span>
              {!entry.end && <SkewBadge tone="crimson" style={{ padding: '2px 12px' }}>Current</SkewBadge>}
            </div>
            {/* Node on the spine */}
            <span aria-hidden="true" className="absolute" style={{ left: '207px', top: '22px', width: '20px', height: '20px', background: '#FFFFFF', border: '4px solid #D92323', transform: 'rotate(45deg)' }} />

            <TiltCard tilt={i % 2 === 0 ? -0.5 : 0.5}>
              <div className="relative flex flex-col gap-5" style={{ padding: '24px 28px 28px' }}>
                <div>
                  <h3 className="flex flex-wrap items-center gap-2" style={{ margin: 0 }}>
                    <span style={titleChip('chalk', 'clamp(24px, 2.1vw, 30px)')}>{entry.role}</span>
                    <span style={titleChip('crimson', 'clamp(24px, 2.1vw, 30px)')}>{entry.org}</span>
                  </h3>
                  {entry.location && (
                    <p style={{ fontFamily: BARLOW, fontSize: '17px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.6)', margin: '10px 0 0' }}>
                      {entry.location}
                    </p>
                  )}
                </div>
                <ul className="grid grid-cols-2 gap-x-8 gap-y-4" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {entry.points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <Bullet />
                      <span style={{ fontFamily: BARLOW, fontSize: '19px', lineHeight: 1.32, color: 'rgba(255,255,255,0.9)' }}>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </TiltCard>
          </li>
        ))}
      </ol>
    </Screen>
  );
}

/* ── CONTACT ───────────────────────────────────────────────────────────── */

const contactLogos: Record<ContactChannel['kind'], React.ComponentType<{ color: string }>> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  email: MailLogo,
};

function handleFor(channel: ContactChannel): string {
  if (channel.kind === 'email') return channel.href.replace(/^mailto:/, '');
  return channel.href.replace(/^https?:\/\/(www\.)?/, '');
}

export function DesktopContact() {
  return (
    <Screen banner={<SlantBanner {...SECTION_HEADINGS.contact} titleSize={BANNER_TITLE} />} bodyClassName="flex flex-col">
      <ul className="grid min-h-[220px] flex-1 grid-cols-3 gap-8 pt-2" style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: '380px' }}>
        {PORTFOLIO_DATA.contact.map((channel, i) => (
          <li key={channel.kind} className="flex">
            <ContactTile channel={channel} index={i} />
          </li>
        ))}
      </ul>
      <EmailStrip />
    </Screen>
  );
}

function ContactTile({ channel, index }: { channel: ContactChannel; index: number }) {
  const [hovered, setHovered] = useState(false);
  const Logo = contactLogos[channel.kind];
  const external = channel.kind !== 'email';
  return (
    <a
      href={channel.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-1 flex-col items-center justify-center gap-5 overflow-hidden outline-none focus-visible:ring-4 focus-visible:ring-white"
      style={{
        padding: '28px 20px',
        border: '5px solid #FFFFFF',
        background: hovered ? '#D92323' : '#0D0D0D',
        boxShadow: hovered ? '0 0 0 #0D0D0D' : '8px 8px 0 #732424',
        transform: hovered ? 'rotate(0deg) translateY(-4px)' : `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
        transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
        textDecoration: 'none',
      }}
    >
      <span aria-hidden="true" style={halftone()} />
      <span className="relative" style={{ width: 'clamp(64px, 6vw, 96px)', aspectRatio: '1' }}>
        <Logo color="#FFFFFF" />
      </span>
      <span className="relative" style={{
        fontFamily: ARCHIVO, fontSize: 'clamp(22px, 2vw, 30px)', textTransform: 'uppercase', lineHeight: 1, letterSpacing: '0.08em',
        color: hovered ? '#0D0D0D' : '#FFFFFF', background: hovered ? '#FFFFFF' : '#D92323',
        padding: '6px 14px', transform: 'skewX(-10deg)', transition: 'color 0.2s, background 0.2s',
      }}>
        {channel.label}
      </span>
      <span className="relative max-w-full truncate" style={{ fontFamily: MONO, fontSize: '13px', fontWeight: 700, color: hovered ? '#FFFFFF' : 'rgba(255,255,255,0.7)' }}>
        {handleFor(channel)} {external ? '↗' : '→'}
      </span>
    </a>
  );
}

/** The email address written out, with a one-click copy. */
function EmailStrip() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address is on screen to select by hand
    }
  };
  return (
    <div className="mt-10 flex shrink-0 items-stretch" style={{ border: '4px solid #FFFFFF', boxShadow: '6px 6px 0 #D92323' }}>
      <span className="flex items-center" style={{ background: '#D92323', padding: '0 22px', borderRight: '4px solid #FFFFFF', fontFamily: ARCHIVO, fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#FFFFFF' }}>
        Drop a line
      </span>
      <span className="flex flex-1 select-all items-center" style={{ padding: '16px 22px', fontFamily: MONO, fontSize: '20px', fontWeight: 700, color: '#FFFFFF', background: '#0D0D0D' }}>
        {links.email}
      </span>
      <button
        type="button"
        onClick={copy}
        className="outline-none transition-colors hover:bg-[#D92323] hover:text-white focus-visible:bg-[#D92323] focus-visible:text-white"
        style={{ borderLeft: '4px solid #FFFFFF', background: copied ? '#D92323' : '#FFFFFF', color: copied ? '#FFFFFF' : '#0D0D0D', padding: '0 24px', fontFamily: ARCHIVO, fontSize: '16px', textTransform: 'uppercase', letterSpacing: '0.06em', minWidth: '130px' }}
      >
        <span aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</span>
      </button>
    </div>
  );
}
