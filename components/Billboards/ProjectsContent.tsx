import React, { useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { SkewBadge } from '../p5/SkewBadge';
import { CallingCardButton } from '../p5/CallingCardButton';
import { PORTFOLIO_DATA, type ProjectStatus } from '@/app/data/portfolio';
import { ProjectModal } from './ProjectModal';
import './billboard_glitch.css';

const { projects: projectData, links } = PORTFOLIO_DATA;

const projects = projectData.map((p, i) => ({
  number: String(i + 1).padStart(2, '0'),
  title: p.title,
  titleB: p.titleAccent,
  subtitle: p.subtitle,
  brief: p.brief,
  tags: p.tech.map((t) => t.toUpperCase()),
  status: p.status,
  year: p.year,
}));

// Four cards across: tighten type and spacing so each card still fits the billboard height
const compact = projects.length > 3;
const titleSize = compact ? '30px' : '38px';

const years = projectData.map((p) => Number(p.year)).filter(Number.isFinite);
const yearRange = years.length === 0 ? ''
  : Math.min(...years) === Math.max(...years) ? String(years[0])
  : `${Math.min(...years)} — ${Math.max(...years)}`;

const statusStyle: Record<ProjectStatus, { bg: string; color: string }> = {
  'LIVE': { bg: '#D92323', color: '#FFFFFF' },
  'COMPLETED': { bg: '#D92323', color: '#FFFFFF' },
  'IN PROGRESS': { bg: '#FFFFFF', color: '#0D0D0D' },
  'CASE STUDY': { bg: '#7B7B7B', color: '#0D0D0D' },
};

interface ProjectCardProps {
  project: typeof projects[0];
  tilt?: string;
  onOpen: () => void;
}

function ProjectCard({ project, tilt = '-1deg', onOpen }: ProjectCardProps) {
  const [hovered, setHovered] = useState(false);
  const s = statusStyle[project.status];

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', display: 'flex', flexDirection: 'column', height: '100%',
        border: '4px solid #FFFFFF', background: '#0D0D0D',
        boxShadow: hovered ? '0px 0px 0px #0D0D0D' : '6px 6px 0px #0D0D0D',
        transform: hovered ? 'rotate(0deg) translate(-2px, -2px)' : `rotate(${tilt})`,
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'default',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Halftone */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(123,123,123,0.35) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px', opacity: 0.45,
      }} aria-hidden="true" />

      {/* Angled red corner */}
      <div style={{
        position: 'absolute', right: 0, top: 0, width: '64px', height: '64px',
        background: '#D92323', clipPath: 'polygon(100% 0, 100% 100%, 0 0)',
      }} aria-hidden="true" />

      {/* Header bar */}
      <div style={{
        position: 'relative', display: 'flex', alignItems: 'center', gap: '14px',
        borderBottom: '3px solid #FFFFFF', background: '#732424',
        padding: '10px 22px',
      }}>
        <span style={{ fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '24px', letterSpacing: '0.1em', color: '#FFFFFF' }}>
          {project.number}
        </span>
        <span style={{ fontFamily: "'Roboto Mono', ui-monospace, monospace", fontSize: '18px', fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.8)' }}>
          {project.year}
        </span>
        <span style={{
          marginLeft: 'auto', marginRight: '44px',
          transform: 'skewX(-12deg)',
          background: s.bg, color: s.color,
          padding: '3px 12px',
          fontFamily: "'Barlow Condensed', Oswald, sans-serif",
          fontSize: '18px', fontWeight: 800, textTransform: 'uppercase', fontStyle: 'italic',
        }}>
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)' }}>{project.status}</span>
        </span>
      </div>

      {/* Body */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', gap: compact ? '12px' : '16px', padding: compact ? '18px 20px 20px' : '22px 24px 26px' }}>
        <div>
          <h3 style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', margin: '0 0 12px' }}>
            <span style={{ background: '#FFFFFF', color: '#0D0D0D', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: titleSize, textTransform: 'uppercase', lineHeight: 1, padding: '4px 10px', boxShadow: '3px 3px 0px #0D0D0D' }}>
              {project.title}
            </span>
            {project.titleB && (
              <span style={{ background: '#D92323', color: '#FFFFFF', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: titleSize, textTransform: 'uppercase', lineHeight: 1, padding: '4px 10px', transform: 'rotate(-1deg)', boxShadow: '3px 3px 0px #0D0D0D' }}>
                {project.titleB}
              </span>
            )}
          </h3>
          <p style={{ fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: compact ? '19px' : '22px', fontWeight: 700, textTransform: 'uppercase', fontStyle: 'italic', letterSpacing: compact ? '0.06em' : '0.1em', color: '#D92323', margin: 0 }}>
            {project.subtitle}
          </p>
        </div>

        <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', listStyle: 'none', margin: 0, padding: 0 }}>
          {project.tags.map((tag, i) => (
            <li key={tag} style={{
              padding: '4px 10px',
              fontFamily: "'Roboto Mono', ui-monospace, monospace",
              fontSize: compact ? '14px' : '16px', fontWeight: 700, letterSpacing: '0.08em',
              background: i % 2 === 0 ? '#FFFFFF' : 'transparent',
              color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
              border: i % 2 === 0 ? 'none' : '2px solid #7B7B7B',
              transform: i % 3 === 0 ? 'rotate(-2deg)' : 'rotate(1deg)',
            }}>
              {tag}
            </li>
          ))}
        </ul>

        <p style={{ fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: compact ? '22px' : '26px', lineHeight: compact ? 1.25 : 1.3, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          {project.brief}
        </p>

        <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
          <CallingCardButton tone="chalk" onClick={onOpen} icon={<span>↗</span>}>
            View project
          </CallingCardButton>
        </div>
      </div>
    </article>
  );
}

export function ProjectsContent() {
  const [openProject, setOpenProject] = useState<number | null>(null);
  const closeProject = React.useCallback(() => setOpenProject(null), []);

  return (
    <div style={{
      position: 'relative',
      width: '100%', height: '100%', background: '#0D0D0D',
      overflow: 'hidden', boxSizing: 'border-box',
    }}>
      <div style={{ padding: '32px 40px 44px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
        <SlantBanner
          kicker="SELECTED WORK"
          title="PROJECTS"
          stripe="hazard"
          titleSize="48px"
          meta={
            <>
              {yearRange && <SkewBadge tone="ink">{yearRange}</SkewBadge>}
              <CallingCardButton tone="chalk" href={links.github} trailing={<span>→</span>}>
                See all projects
              </CallingCardButton>
            </>
          }
        />

        <div style={{ marginTop: '44px', flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${Math.min(Math.max(projects.length, 1), 4)}, 1fr)`, gap: compact ? '22px' : '28px' }}>
          {projects.map((project, i) => (
            <ProjectCard
              key={project.number}
              project={project}
              tilt={i % 2 === 0 ? '-1deg' : '1deg'}
              onOpen={() => setOpenProject(i)}
            />
          ))}
        </div>
      </div>

      {openProject !== null && (
        <ProjectModal
          key={projectData[openProject].id}
          project={projectData[openProject]}
          number={projects[openProject].number}
          onClose={closeProject}
        />
      )}
    </div>
  );
}
