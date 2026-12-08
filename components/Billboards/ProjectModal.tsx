import React, { useState } from 'react';
import { CallingCardButton } from '../p5/CallingCardButton';
import { formatPeriod, type Project, type ProjectStatus, type Screenshot } from '@/app/data/portfolio';
import { GithubLogo } from './icons';
import { ScreenshotLightbox } from './ScreenshotLightbox';
import { useEscapeToClose } from './useEscapeToClose';
import './billboard_glitch.css';

const ARCHIVO = "'Archivo Black', Impact, sans-serif";
const BARLOW = "'Barlow Condensed', Oswald, sans-serif";
const MONO = "'Roboto Mono', ui-monospace, monospace";

const statusStyle: Record<ProjectStatus, { bg: string; color: string }> = {
  'LIVE': { bg: '#FFFFFF', color: '#D92323' },
  'COMPLETED': { bg: '#FFFFFF', color: '#0D0D0D' },
  'IN PROGRESS': { bg: '#0D0D0D', color: '#FFFFFF' },
  'CASE STUDY': { bg: '#7B7B7B', color: '#0D0D0D' },
};

const halftone = (color: string): React.CSSProperties => ({
  position: 'absolute', inset: 0, pointerEvents: 'none',
  backgroundImage: `radial-gradient(${color} 1.6px, transparent 1.7px)`,
  backgroundSize: '9px 9px',
});

/** Square P5 icon button used for close and gallery arrows. */
function SquareButton({ label, onClick, children, size = 52 }: {
  label: string; onClick: () => void; children: React.ReactNode; size?: number;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: `${size}px`, height: `${size}px`, flexShrink: 0,
        border: '3px solid #FFFFFF',
        background: hovered ? '#FFFFFF' : '#0D0D0D',
        color: hovered ? '#0D0D0D' : '#FFFFFF',
        fontFamily: ARCHIVO, fontSize: `${Math.round(size * 0.5)}px`, lineHeight: 1,
        cursor: 'pointer', padding: 0,
        transition: 'background 0.15s, color 0.15s',
      }}
    >
      {children}
    </button>
  );
}

/** Shown when a project has no screenshots yet. */
function NoSignal() {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px',
      background: '#141414', overflow: 'hidden',
    }}>
      <div style={halftone('rgba(123,123,123,0.3)')} aria-hidden="true" />
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'repeating-linear-gradient(0deg, rgba(217,35,35,0.12) 0 2px, transparent 2px 6px)',
      }} aria-hidden="true" />
      <span style={{
        position: 'relative',
        fontFamily: ARCHIVO, fontSize: '64px', fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1,
        color: '#FFFFFF', textShadow: '5px 5px 0px #D92323',
        transform: 'rotate(-3deg)',
      }}>
        No signal
      </span>
      <span style={{
        position: 'relative',
        fontFamily: MONO, fontSize: '16px', fontWeight: 700, letterSpacing: '0.28em',
        color: '#0D0D0D', background: '#FFFFFF', padding: '4px 12px',
      }}>
        SCREENSHOTS INCOMING
      </span>
    </div>
  );
}

function Gallery({ screenshots, title }: { screenshots: Screenshot[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [frameHovered, setFrameHovered] = useState(false);
  const closeViewer = React.useCallback(() => setViewerOpen(false), []);
  const count = screenshots.length;
  const current = screenshots[index];
  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minHeight: 0, height: '100%' }}>
      {/* Main frame */}
      <div style={{
        position: 'relative', flex: 1, minHeight: 0,
        border: '4px solid #FFFFFF', background: '#0D0D0D',
        boxShadow: '6px 6px 0px #732424',
        overflow: 'hidden',
      }}>
        {current ? (
          <button
            type="button"
            aria-label={`Enlarge screenshot: ${current.alt}`}
            onClick={() => setViewerOpen(true)}
            onMouseEnter={() => setFrameHovered(true)}
            onMouseLeave={() => setFrameHovered(false)}
            style={{ position: 'absolute', inset: 0, padding: 0, border: 'none', background: 'transparent', cursor: 'zoom-in' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- plain img: next/image adds wrappers that fight the CSS3D layer */}
            <img
              src={current.src}
              alt={current.alt}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
            />
            {/* Enlarge chip */}
            <span style={{
              position: 'absolute', left: '12px', bottom: '12px',
              display: 'flex', alignItems: 'center', gap: '8px',
              fontFamily: MONO, fontSize: '15px', fontWeight: 700, letterSpacing: '0.16em',
              background: frameHovered ? '#D92323' : '#0D0D0D', color: '#FFFFFF',
              border: '2px solid #FFFFFF', padding: '6px 12px',
              transform: 'skewX(-10deg)',
              transition: 'background 0.15s',
            }}>
              <span style={{ fontSize: '20px', lineHeight: 1 }} aria-hidden="true">⤢</span> CLICK TO ENLARGE
            </span>
          </button>
        ) : (
          <NoSignal />
        )}

        {/* Frame label */}
        <span style={{
          position: 'absolute', top: '12px', left: '12px',
          fontFamily: MONO, fontSize: '15px', fontWeight: 700, letterSpacing: '0.18em',
          color: '#FFFFFF', background: '#D92323', padding: '3px 10px',
        }}>
          {count ? `SCREENSHOT ${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}` : 'SCREENSHOT // --'}
        </span>

        {count > 1 && (
          <div style={{ position: 'absolute', right: '12px', bottom: '12px', display: 'flex', gap: '8px' }}>
            <SquareButton label="Previous screenshot" onClick={() => step(-1)} size={46}>←</SquareButton>
            <SquareButton label="Next screenshot" onClick={() => step(1)} size={46}>→</SquareButton>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <ul style={{ display: 'flex', gap: '10px', listStyle: 'none', margin: 0, padding: 0, height: '78px', flexShrink: 0 }}>
          {screenshots.map((shot, i) => (
            <li key={shot.src} style={{ height: '100%', aspectRatio: '16 / 10' }}>
              <button
                type="button"
                aria-label={`Show screenshot ${i + 1}`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                style={{
                  width: '100%', height: '100%', padding: 0, cursor: 'pointer',
                  border: `3px solid ${i === index ? '#D92323' : '#FFFFFF'}`,
                  background: '#0D0D0D',
                  opacity: i === index ? 1 : 0.6,
                  transition: 'opacity 0.15s',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- see main frame */}
                <img src={shot.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewerOpen && (
        <ScreenshotLightbox screenshots={screenshots} startIndex={index} title={title} onClose={closeViewer} />
      )}
    </div>
  );
}

/**
 * Project detail card, shown over the Projects billboard. Rendered inside the billboard
 * (not a portal) so it stays in the CSS3D scene with the rest of the content.
 */
export function ProjectModal({ project, number, onClose }: { project: Project; number: string; onClose: () => void }) {
  useEscapeToClose(onClose);
  const status = statusStyle[project.status];

  return (
    <div
      onClick={onClose}
      style={{
        position: 'absolute', inset: 0, zIndex: 20,
        padding: '34px 40px 40px', boxSizing: 'border-box',
        background: 'rgba(13,13,13,0.85)',
      }}
    >
      <div style={halftone('rgba(217,35,35,0.35)')} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="project-modal-in"
        style={{
          position: 'relative', height: '100%', boxSizing: 'border-box',
          display: 'flex', flexDirection: 'column',
          border: '5px solid #FFFFFF', background: '#0D0D0D',
          boxShadow: '10px 10px 0px #D92323',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '18px', flexShrink: 0,
          background: '#D92323', borderBottom: '4px solid #FFFFFF',
          padding: '14px 20px',
        }}>
          <span style={{
            fontFamily: ARCHIVO, fontSize: '30px', letterSpacing: '0.08em', lineHeight: 1,
            color: '#FFFFFF', background: '#0D0D0D', padding: '6px 12px',
          }}>
            {number}
          </span>
          <h3 id="project-modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <span style={{
              background: '#FFFFFF', color: '#0D0D0D', fontFamily: ARCHIVO, fontSize: '44px',
              textTransform: 'uppercase', lineHeight: 1, padding: '4px 12px', boxShadow: '4px 4px 0px #0D0D0D',
            }}>
              {project.title}
            </span>
            {project.titleAccent && (
              <span style={{
                background: '#0D0D0D', color: '#FFFFFF', fontFamily: ARCHIVO, fontSize: '44px',
                textTransform: 'uppercase', lineHeight: 1, padding: '4px 12px', transform: 'rotate(-1.5deg)',
                boxShadow: '4px 4px 0px #732424',
              }}>
                {project.titleAccent}
              </span>
            )}
          </h3>
          <span style={{
            transform: 'skewX(-12deg)', background: status.bg, color: status.color,
            border: '2px solid #0D0D0D', padding: '3px 14px',
            fontFamily: BARLOW, fontSize: '22px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase',
          }}>
            <span style={{ display: 'inline-block', transform: 'skewX(12deg)' }}>{project.status}</span>
          </span>
          <span style={{
            marginLeft: 'auto',
            fontFamily: BARLOW, fontSize: '24px', fontWeight: 800, fontStyle: 'italic',
            letterSpacing: '0.08em', color: '#FFFFFF',
          }}>
            {formatPeriod(project.start, project.end)}
          </span>
          <SquareButton label="Close" onClick={onClose}>✕</SquareButton>
        </div>

        {/* Body */}
        <div style={{
          position: 'relative', flex: 1, minHeight: 0,
          display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px',
          padding: '24px 26px 26px',
        }}>
          <div style={halftone('rgba(123,123,123,0.3)')} aria-hidden="true" />

          <div style={{ position: 'relative', minHeight: 0 }}>
            <Gallery screenshots={project.screenshots} title={`${project.title}${project.titleAccent ?? ''}`} />
          </div>

          <div style={{ position: 'relative', minHeight: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <p style={{
              fontFamily: BARLOW, fontSize: '28px', fontWeight: 800, fontStyle: 'italic',
              textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1.1,
              color: '#D92323', margin: 0,
            }}>
              {project.subtitle}
            </p>

            <ul style={{
              flex: 1, minHeight: 0, overflowY: 'auto',
              display: 'flex', flexDirection: 'column', gap: '12px',
              listStyle: 'none', margin: 0, padding: '0 6px 0 0',
              scrollbarWidth: 'thin', scrollbarColor: '#D92323 #0D0D0D',
            }}>
              {project.details.map((point) => (
                <li key={point} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <span style={{
                    marginTop: '9px', width: '12px', height: '12px', flexShrink: 0,
                    background: '#D92323', transform: 'skewX(-12deg)', display: 'inline-block',
                  }} aria-hidden="true" />
                  <span style={{ fontFamily: BARLOW, fontSize: '22px', lineHeight: 1.28, color: 'rgba(255,255,255,0.92)' }}>
                    {point}
                  </span>
                </li>
              ))}
            </ul>

            <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', listStyle: 'none', margin: 0, padding: 0, flexShrink: 0 }}>
              {project.tech.map((tag, i) => (
                <li key={tag} style={{
                  padding: '4px 10px',
                  fontFamily: MONO, fontSize: '15px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                  background: i % 2 === 0 ? '#FFFFFF' : 'transparent',
                  color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
                  border: i % 2 === 0 ? 'none' : '2px solid #7B7B7B',
                  transform: i % 3 === 0 ? 'rotate(-2deg)' : 'rotate(1deg)',
                }}>
                  {tag}
                </li>
              ))}
            </ul>

            {project.link && (
              <div style={{ flexShrink: 0, paddingTop: '4px' }}>
                <CallingCardButton
                  tone="crimson"
                  href={project.link}
                  icon={<span style={{ display: 'inline-block', width: '30px', height: '30px' }}><GithubLogo color="currentColor" /></span>}
                >
                  View on GitHub
                </CallingCardButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
