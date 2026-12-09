'use client';

import React, { useState } from 'react';
import { SkewBadge } from '../p5/SkewBadge';
import { CallingCardButton } from '../p5/CallingCardButton';
import { GithubLogo } from '../Billboards/icons';
import { PORTFOLIO_DATA, formatPeriod, type Project } from '@/app/data/portfolio';
import { fitTallScreenshot } from '../Billboards/fitScreenshot';
import { ARCHIVO, BARLOW, MONO, bullet, card, cardHeader, chip, halftone, tag } from './mobileStyles';

const { projects, links } = PORTFOLIO_DATA;

const years = projects.map((p) => Number(p.year)).filter(Number.isFinite);
const yearRange = years.length === 0 ? ''
  : Math.min(...years) === Math.max(...years) ? String(years[0])
  : `${Math.min(...years)} — ${Math.max(...years)}`;

/** Swipeable strip of screenshots; tapping one opens it full size in a new tab. */
function Screenshots({ project }: { project: Project }) {
  if (project.screenshots.length === 0) {
    return (
      <div className="relative grid place-items-center" style={{ aspectRatio: '16 / 9', border: '3px solid #FFFFFF', background: '#141414', overflow: 'hidden' }}>
        <div aria-hidden="true" style={halftone('rgba(123,123,123,0.3)', 1)} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(217,35,35,0.12) 0 2px, transparent 2px 6px)' }} />
        <div className="relative flex flex-col items-center gap-2">
          <span style={{ fontFamily: ARCHIVO, fontSize: '30px', fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF', textShadow: '3px 3px 0 #D92323', transform: 'rotate(-3deg)', lineHeight: 1 }}>
            No signal
          </span>
          <span style={{ fontFamily: MONO, fontSize: '10px', fontWeight: 700, letterSpacing: '0.24em', color: '#0D0D0D', background: '#FFFFFF', padding: '2px 8px' }}>
            SCREENSHOTS INCOMING
          </span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ul data-own-swipe className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2" style={{ listStyle: 'none', margin: 0, padding: 0, scrollbarWidth: 'none' }}>
        {project.screenshots.map((shot, i) => (
          <li key={shot.src} className="shrink-0 snap-start" style={{ width: project.screenshots.length > 1 ? '86%' : '100%' }}>
            <a href={shot.src} target="_blank" rel="noopener noreferrer" aria-label={`Open screenshot ${i + 1} full size: ${shot.alt}`} className="relative block" style={{ aspectRatio: '16 / 10', border: '3px solid #FFFFFF', background: '#0D0D0D' }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- remote screenshots, no next/image config for these hosts */}
              <img src={shot.src} alt={shot.alt} loading="lazy" onLoad={fitTallScreenshot} className="absolute inset-0 h-full w-full" style={{ objectFit: 'cover', objectPosition: 'top' }} />
              <span style={{ position: 'absolute', top: '6px', left: '6px', fontFamily: MONO, fontSize: '10px', fontWeight: 700, letterSpacing: '0.16em', color: '#FFFFFF', background: '#D92323', padding: '2px 6px' }}>
                {String(i + 1).padStart(2, '0')} / {String(project.screenshots.length).padStart(2, '0')}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {project.screenshots.length > 1 && (
        <p style={{ fontFamily: MONO, fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.55)', margin: '4px 0 0' }}>
          SWIPE FOR MORE · TAP TO ENLARGE
        </p>
      )}
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  const number = String(index + 1).padStart(2, '0');
  const detailsId = `m-project-${project.id}`;

  return (
    <article style={card(index)}>
      <div aria-hidden="true" style={halftone()} />
      {/* Angled red corner */}
      <div aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, width: '40px', height: '40px', background: '#D92323', clipPath: 'polygon(100% 0, 100% 100%, 0 0)', zIndex: 1 }} />

      <div style={cardHeader}>
        <span style={{ fontFamily: ARCHIVO, fontSize: '17px', letterSpacing: '0.1em', color: '#FFFFFF' }}>{number}</span>
        <span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.8)' }}>{project.year}</span>
      </div>

      <div className="relative flex flex-col gap-3" style={{ padding: '14px 14px 16px' }}>
        <div>
          <h4 className="flex flex-wrap items-center gap-1.5" style={{ margin: '0 0 8px' }}>
            <span style={chip('chalk')}>{project.title}</span>
            {project.titleAccent && <span style={chip('crimson')}>{project.titleAccent}</span>}
          </h4>
          <p style={{ fontFamily: BARLOW, fontSize: '16px', fontWeight: 700, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D92323', margin: 0 }}>
            {project.subtitle}
          </p>
        </div>

        <ul className="flex flex-wrap gap-1.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {project.tech.map((t, i) => <li key={t} style={tag(i)}>{t}</li>)}
        </ul>

        <p style={{ fontFamily: BARLOW, fontSize: '18px', lineHeight: 1.3, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          {project.brief}
        </p>

        {open && (
          <div id={detailsId} className="flex flex-col gap-4" style={{ paddingTop: '4px' }}>
            <p style={{ fontFamily: MONO, fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
              {formatPeriod(project.start, project.end)}
            </p>
            <Screenshots project={project} />
            <ul className="flex flex-col gap-2.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {project.details.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span aria-hidden="true" style={bullet} />
                  <span style={{ fontFamily: BARLOW, fontSize: '17px', lineHeight: 1.3, color: 'rgba(255,255,255,0.92)' }}>{point}</span>
                </li>
              ))}
            </ul>
            {(project.demo || project.link) && (
              <div className="flex flex-wrap gap-4">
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
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="self-start outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            transform: 'skewX(-12deg)', border: '2px solid #0D0D0D',
            background: open ? '#0D0D0D' : '#FFFFFF', color: open ? '#FFFFFF' : '#0D0D0D',
            outline: open ? '2px solid #FFFFFF' : undefined,
            boxShadow: '4px 4px 0 #0D0D0D', padding: '8px 16px', marginTop: '2px',
          }}
        >
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {open ? '↑ Show less' : '↗ View project'}
          </span>
        </button>
      </div>
    </article>
  );
}

/** The Projects billboard re-laid out for a phone: stacked cards that expand in place. */
export function MobileProjects() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        {yearRange && <SkewBadge tone="ink" style={{ padding: '3px 12px' }}>{yearRange}</SkewBadge>}
      </div>

      <ol className="flex flex-col gap-6" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {projects.map((project, i) => (
          <li key={project.id}>
            <ProjectCard project={project} index={i} />
          </li>
        ))}
      </ol>

      <div>
        <CallingCardButton tone="chalk" href={links.github} trailing={<span aria-hidden="true">→</span>}>
          See all projects
        </CallingCardButton>
      </div>
    </div>
  );
}
