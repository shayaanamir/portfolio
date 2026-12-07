import React, { useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { SkewBadge } from '../p5/SkewBadge';
import { CallingCardButton } from '../p5/CallingCardButton';
import './billboard_glitch.css';

const skills = [
  { label: 'WebGL', note: 'Realtime rendering', icon: '⬡' },
  { label: 'Three.js', note: 'Scenes & tooling', icon: '△' },
  { label: 'React / Next.js', note: 'App architecture', icon: '</>' },
  { label: 'GLSL Shaders', note: 'Custom materials', icon: '∿' },
  { label: 'Motion Design', note: 'Framer Motion, GSAP', icon: '✦' },
  { label: 'Creative Direction', note: 'Concept to launch', icon: '◎' },
];

export function AboutContent() {
  const [hoveredSkill, setHoveredSkill] = useState<number | null>(null);

  return (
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
              <SkewBadge tone="chalk">CREATIVE DEVELOPER</SkewBadge>
              <SkewBadge tone="ink">TOKYO / REMOTE</SkewBadge>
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
                SHAYAAN AMIR // INTRODUCTION
              </p>
              <p style={{
                fontFamily: "'Barlow Condensed', Oswald, sans-serif",
                fontSize: '46px', fontWeight: 800, fontStyle: 'italic',
                textTransform: 'uppercase', lineHeight: 1.05,
                color: '#0D0D0D', margin: '0 0 16px',
              }}>
                I build interactive 3D experiences for the browser.
              </p>
              <p style={{
                fontFamily: "'Barlow Condensed', Oswald, sans-serif",
                fontSize: '28px', lineHeight: 1.3, color: 'rgba(13,13,13,0.85)',
                margin: 0,
              }}>
                Specializing in{' '}
                <span style={{ background: '#0D0D0D', color: '#FFFFFF', padding: '1px 8px' }}>Three.js</span>,{' '}
                <span style={{ background: '#D92323', color: '#FFFFFF', padding: '1px 8px' }}>shaders</span>, interactive WebGL and
                React architecture. Turning storyboards into realtime work that holds 60 FPS on a mid-range laptop.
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
                <li
                  key={skill.label}
                  onMouseEnter={() => setHoveredSkill(i)}
                  onMouseLeave={() => setHoveredSkill(null)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    border: '3px solid #FFFFFF',
                    background: isHovered ? '#D92323' : '#0D0D0D',
                    padding: '10px 14px',
                    boxShadow: '3px 3px 0px #0D0D0D',
                    transform: isHovered ? 'skewX(0deg)' : skew,
                    transition: 'transform 0.2s, background 0.2s',
                    cursor: 'default',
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
                  <span style={{ transform: i % 2 === 0 ? 'skewX(6deg)' : 'skewX(-6deg)' }}>
                    <span style={{ display: 'block', fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: '28px', fontWeight: 700, textTransform: 'uppercase', fontStyle: 'italic', color: '#FFFFFF', lineHeight: 1.05 }}>
                      {skill.label}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* CTA */}
        <div style={{ marginTop: '28px' }}>
          <CallingCardButton tone="crimson" size="lg" href="#resume" icon={<span style={{ fontSize: '30px' }}>↓</span>}>
            Resume (PDF)
          </CallingCardButton>
        </div>
      </div>
    </div>
  );
}