import React, { useEffect, useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { SkewBadge } from '../p5/SkewBadge';
import { CallingCardButton } from '../p5/CallingCardButton';
import { PORTFOLIO_DATA, type SkillGroup } from '@/app/data/portfolio';
import './billboard_glitch.css';

const { name, title, location, about, skills, links } = PORTFOLIO_DATA;

const highlightTones = {
  ink: { background: '#0D0D0D', color: '#FFFFFF' },
  crimson: { background: '#D92323', color: '#FFFFFF' },
};

/**
 * Skill group card, shown over the About billboard. It lives inside the billboard
 * (not a portal) so it stays in the CSS3D scene with the rest of the content.
 */
function SkillModal({ skill, onClose }: { skill: SkillGroup; onClose: () => void }) {
  const [closeHovered, setCloseHovered] = useState(false);

  // Escape closes the card only. Capture phase, so the page's own Escape handler
  // (close menu, camera back home) never sees it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'absolute', inset: 0, zIndex: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 36px', boxSizing: 'border-box',
        background: 'rgba(13,13,13,0.82)',
      }}
    >
      {/* Halftone over the dimmed page */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(217,35,35,0.35) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px',
      }} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="skill-modal-in"
        style={{
          position: 'relative', width: '100%',
          border: '5px solid #FFFFFF', background: '#0D0D0D',
          boxShadow: '10px 10px 0px #D92323',
          transform: 'rotate(-1.5deg)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '16px',
          background: '#D92323', borderBottom: '4px solid #FFFFFF',
          padding: '16px 20px',
        }}>
          <span style={{
            display: 'grid', placeItems: 'center',
            width: '60px', height: '60px', flexShrink: 0,
            border: '3px solid #FFFFFF', background: '#0D0D0D',
            color: '#D92323', fontSize: '28px',
          }} aria-hidden="true">
            {skill.icon}
          </span>
          <div style={{ minWidth: 0 }}>
            <p style={{
              fontFamily: "'Roboto Mono', ui-monospace, monospace",
              fontSize: '15px', fontWeight: 700, letterSpacing: '0.24em',
              color: '#0D0D0D', margin: '0 0 4px',
            }}>
              SKILL SET // {String(skill.items.length).padStart(2, '0')}
            </p>
            <h3 id="skill-modal-title" style={{
              fontFamily: "'Archivo Black', Impact, sans-serif",
              fontSize: '38px', textTransform: 'uppercase', fontStyle: 'italic',
              lineHeight: 1, color: '#FFFFFF', margin: 0,
            }}>
              {skill.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            onMouseEnter={() => setCloseHovered(true)}
            onMouseLeave={() => setCloseHovered(false)}
            style={{
              marginLeft: 'auto', alignSelf: 'flex-start', flexShrink: 0,
              width: '52px', height: '52px',
              border: '3px solid #FFFFFF',
              background: closeHovered ? '#FFFFFF' : '#0D0D0D',
              color: closeHovered ? '#0D0D0D' : '#FFFFFF',
              fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '28px', lineHeight: 1,
              cursor: 'pointer',
              transition: 'background 0.15s, color 0.15s',
            }}
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <ul style={{
          display: 'flex', flexWrap: 'wrap', gap: '14px',
          listStyle: 'none', margin: 0, padding: '28px 24px 32px',
        }}>
          {skill.items.map((item, i) => (
            <li key={item} style={{
              padding: '8px 16px',
              fontFamily: "'Barlow Condensed', Oswald, sans-serif",
              fontSize: '28px', fontWeight: 800, fontStyle: 'italic',
              textTransform: 'uppercase', lineHeight: 1,
              background: i % 2 === 0 ? '#FFFFFF' : '#0D0D0D',
              color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
              border: i % 2 === 0 ? '3px solid #FFFFFF' : '3px solid #D92323',
              boxShadow: '4px 4px 0px #732424',
              transform: i % 3 === 0 ? 'rotate(-2deg)' : i % 3 === 1 ? 'rotate(1.5deg)' : 'rotate(-0.5deg)',
            }}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AboutContent() {
  const [hoveredSkill, setHoveredSkill] = useState<number | null>(null);
  const [openSkill, setOpenSkill] = useState<number | null>(null);
  const closeSkill = React.useCallback(() => setOpenSkill(null), []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
    <div style={{
      width: '100%', height: '100%', background: '#0D0D0D',
      overflowY: 'auto', boxSizing: 'border-box',
      scrollbarWidth: 'thin', scrollbarColor: '#D92323 #0D0D0D',
    }}>
      <div style={{ padding: '28px 36px 32px', minHeight: '100%', boxSizing: 'border-box' }}>
        <SlantBanner
          kicker="PROFILE"
          title="ABOUT ME"
          titleSize="48px"
          meta={
            <>
              <SkewBadge tone="chalk">{title.toUpperCase()}</SkewBadge>
              <SkewBadge tone="ink">{location.toUpperCase()}</SkewBadge>
            </>
          }
        />

        {/* Bio statement */}
        <div style={{ marginTop: '36px', position: 'relative' }}>
          <div style={{
            border: '4px solid #0D0D0D', background: '#FFFFFF',
            boxShadow: '6px 6px 0px #0D0D0D',
          }}>
            <div style={{ padding: '24px 28px 28px' }}>
              <p style={{
                fontFamily: "'Roboto Mono', ui-monospace, monospace",
                fontSize: '16px', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.24em',
                color: '#D92323', margin: '0 0 14px',
              }}>
                {`${name.first} ${name.last} // INTRODUCTION`.toUpperCase()}
              </p>
              <p style={{
                fontFamily: "'Barlow Condensed', Oswald, sans-serif",
                fontSize: '46px', fontWeight: 800, fontStyle: 'italic',
                textTransform: 'uppercase', lineHeight: 1.05,
                color: '#0D0D0D', margin: '0 0 16px',
              }}>
                {about.headline}
              </p>
              <p style={{
                fontFamily: "'Barlow Condensed', Oswald, sans-serif",
                fontSize: '28px', lineHeight: 1.3, color: 'rgba(13,13,13,0.85)',
                margin: 0,
              }}>
                {about.bio.map((segment, i) =>
                  typeof segment === 'string' ? (
                    <React.Fragment key={i}>{segment}</React.Fragment>
                  ) : (
                    <span key={i} style={{ ...highlightTones[segment.tone], padding: '1px 8px' }}>{segment.highlight}</span>
                  ),
                )}
              </p>
            </div>
          </div>
          <span style={{
            position: 'absolute', bottom: '-14px', left: '64px',
            width: 0, height: 0,
            borderLeft: '14px solid transparent',
            borderRight: '0px solid transparent',
            borderTop: '14px solid #0D0D0D',
          }} aria-hidden="true" />
        </div>

        {/* Skills */}
        <section aria-labelledby="skills-heading" style={{ marginTop: '34px' }}>
          <h2 id="skills-heading" style={{
            fontFamily: "'Archivo Black', Impact, sans-serif",
            fontSize: '30px', textTransform: 'uppercase',
            fontStyle: 'italic', letterSpacing: '0.14em',
            color: '#FFFFFF', margin: '0 0 18px',
          }}>
            Skills
          </h2>
          <ul style={{
            display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px', listStyle: 'none', margin: 0, padding: 0,
          }}>
            {skills.map((skill, i) => {
              const isHovered = hoveredSkill === i;
              const skew = i % 2 === 0 ? 'skewX(-6deg)' : 'skewX(6deg)';
              return (
                <li key={skill.label} style={{ display: 'flex' }}>
                <button
                  type="button"
                  onClick={() => setOpenSkill(i)}
                  onMouseEnter={() => setHoveredSkill(i)}
                  onMouseLeave={() => setHoveredSkill(null)}
                  aria-haspopup="dialog"
                  style={{
                    flex: 1, textAlign: 'left',
                    display: 'flex', alignItems: 'center', gap: '14px',
                    border: '3px solid #FFFFFF',
                    background: isHovered ? '#D92323' : '#0D0D0D',
                    padding: '10px 14px',
                    boxShadow: '3px 3px 0px #0D0D0D',
                    transform: isHovered ? 'skewX(0deg)' : skew,
                    transition: 'transform 0.2s, background 0.2s',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{
                    display: 'grid', placeItems: 'center',
                    width: '52px', height: '52px', flexShrink: 0,
                    border: '2px solid #FFFFFF',
                    background: '#0D0D0D',
                    color: isHovered ? '#FFFFFF' : '#D92323',
                    fontSize: '24px',
                    transform: i % 2 === 0 ? 'skewX(6deg)' : 'skewX(-6deg)',
                  }}>
                    {skill.icon}
                  </span>
                  <span style={{ flex: 1, transform: i % 2 === 0 ? 'skewX(6deg)' : 'skewX(-6deg)' }}>
                    <span style={{ display: 'block', fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: '28px', fontWeight: 700, textTransform: 'uppercase', fontStyle: 'italic', color: '#FFFFFF', lineHeight: 1.05 }}>
                      {skill.label}
                    </span>
                  </span>
                  {/* Item count chip: hints there is more behind the tile */}
                  <span style={{
                    flexShrink: 0,
                    fontFamily: "'Roboto Mono', ui-monospace, monospace",
                    fontSize: '16px', fontWeight: 700,
                    padding: '2px 8px',
                    background: isHovered ? '#0D0D0D' : '#FFFFFF',
                    color: isHovered ? '#FFFFFF' : '#0D0D0D',
                    transform: i % 2 === 0 ? 'skewX(6deg)' : 'skewX(-6deg)',
                  }} aria-hidden="true">
                    +{skill.items.length}
                  </span>
                </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* CTA */}
        <div style={{ marginTop: '28px' }}>
          <CallingCardButton tone="crimson" size="lg" href={links.resume} icon={<span style={{ fontSize: '30px' }}>↓</span>}>
            Resume (PDF)
          </CallingCardButton>
        </div>
      </div>
    </div>
      {openSkill !== null && <SkillModal skill={skills[openSkill]} onClose={closeSkill} />}
    </div>
  );
}