import React, { useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { SkewBadge } from '../p5/SkewBadge';
import './billboard_glitch.css';

const roles = [
  {
    number: '01', role: 'LEAD FRONTEND', org: 'ENGINEER',
    period: '2023 — PRESENT', current: true,
    points: [
      'Shipped 6+ WebGL experiences holding 60 FPS on mid-tier hardware',
      'Built the shared React Three Fiber component library used by 4 product teams',
      'Cut first paint on the flagship 3D configurator from 4.8s to 1.6s',
    ],
  },
  {
    number: '02', role: 'CREATIVE', org: 'DEVELOPER',
    period: '2021 — 2023', current: false,
    points: [
      'Two Awwwards Site of the Day wins and one FWA for an interactive launch',
      'Led 11 campaign builds from concept board through release',
      'Introduced shader-based transitions now standard across the studio',
    ],
  },
  {
    number: '03', role: 'UI / UX &', org: 'WEB INTERN',
    period: '2020 — 2021', current: false,
    points: [
      'Rebuilt the design system in Figma, then again in code',
      'First projects in Three.js — the start of the 3D work',
    ],
  },
];

interface RoleCardProps {
  entry: typeof roles[0];
  tilt?: string;
}

function RoleCard({ entry, tilt = '-1deg' }: RoleCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', display: 'flex', flexDirection: 'column', height: '100%',
        boxSizing: 'border-box',
        border: '4px solid #FFFFFF', background: '#0D0D0D',
        boxShadow: hovered ? '0px 0px 0px #0D0D0D' : '6px 6px 0px #0D0D0D',
        transform: hovered ? 'rotate(0deg)' : `rotate(${tilt})`,
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
    >
      {/* Halftone */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(123,123,123,0.35) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px', opacity: 0.4,
      }} aria-hidden="true" />

      {/* Header bar */}
      <div style={{
        position: 'relative', display: 'flex', alignItems: 'center', gap: '12px',
        borderBottom: '3px solid #FFFFFF', background: '#732424', padding: '10px 22px',
      }}>
        <span style={{ fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '24px', letterSpacing: '0.1em', color: '#FFFFFF' }}>
          {entry.number}
        </span>
        {entry.current && (
          <span style={{
            transform: 'skewX(-12deg)',
            background: '#D92323', border: '2px solid #FFFFFF',
            padding: '2px 12px',
            fontFamily: "'Archivo Black', Impact, sans-serif",
            fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.1em',
            color: '#FFFFFF',
          }}>
            <span style={{ display: 'inline-block', transform: 'skewX(12deg)' }}>CURRENT</span>
          </span>
        )}
        <span style={{ marginLeft: 'auto', fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: '24px', fontWeight: 800, textTransform: 'uppercase', fontStyle: 'italic', letterSpacing: '0.08em', color: '#FFFFFF' }}>
          {entry.period}
        </span>
      </div>

      {/* Body */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', padding: '22px 24px' }}>
        <h3 style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', margin: 0 }}>
          <span style={{ background: '#FFFFFF', color: '#0D0D0D', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '32px', textTransform: 'uppercase', lineHeight: 1, padding: '4px 10px', boxShadow: '3px 3px 0px #0D0D0D' }}>
            {entry.role}
          </span>
          <span style={{ background: '#D92323', color: '#FFFFFF', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '32px', textTransform: 'uppercase', lineHeight: 1, padding: '4px 10px', transform: 'rotate(-1deg)', boxShadow: '3px 3px 0px #0D0D0D' }}>
            {entry.org}
          </span>
        </h3>

        <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', listStyle: 'none', margin: 0, padding: 0 }}>
          {entry.points.map((point) => (
            <li key={point} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <span style={{
                marginTop: '10px', width: '14px', height: '14px', flexShrink: 0,
                background: '#D92323', transform: 'skewX(-12deg)', display: 'inline-block',
              }} aria-hidden="true" />
              <span style={{ fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: '25px', lineHeight: 1.25, color: 'rgba(255,255,255,0.9)' }}>
                {point}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function ExperienceContent() {
  return (
    <div style={{
      width: '100%', height: '100%', background: '#0D0D0D',
      overflow: 'hidden', boxSizing: 'border-box',
    }}>
      <div style={{ padding: '32px 40px 44px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
        <SlantBanner
          kicker="CAREER"
          title="EXPERIENCE"
          stripe="hazard"
          titleSize="48px"
          meta={
            <>
              <SkewBadge tone="chalk">CREATIVE DEV</SkewBadge>
              <SkewBadge tone="ink">3 ROLES</SkewBadge>
            </>
          }
        />

        <ol style={{
          marginTop: '48px', flex: 1, minHeight: 0,
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '28px',
          listStyle: 'none', padding: 0, marginBottom: 0,
        }}>
          {roles.map((entry, i) => (
            <li key={entry.number} style={{ minHeight: 0 }}>
              <RoleCard entry={entry} tilt={i % 2 === 0 ? '-1deg' : '1deg'} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
