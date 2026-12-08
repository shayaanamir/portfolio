import React, { useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { SECTION_HEADINGS } from './sectionHeadings';
import { GithubLogo, LinkedinLogo, MailLogo } from './icons';
import { PORTFOLIO_DATA, type ContactChannel } from '@/app/data/portfolio';
import './billboard_glitch.css';

const logos: Record<ContactChannel['kind'], React.ComponentType<{ color: string }>> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  email: MailLogo,
};

const channels = PORTFOLIO_DATA.contact.map((c) => ({
  label: c.label.toUpperCase(),
  href: c.href,
  Logo: logos[c.kind],
  external: c.kind !== 'email',
}));

function LogoTile({ channel, index }: { channel: typeof channels[0]; index: number }) {
  const [hovered, setHovered] = useState(false);
  const { Logo } = channel;
  const tilt = index % 2 === 0 ? '-1.5deg' : '1.5deg';

  return (
    <li style={{ flex: 1, minHeight: 0, display: 'flex' }}>
      <a
        href={channel.href}
        target={channel.external ? '_blank' : undefined}
        rel="noopener noreferrer"
        aria-label={channel.label}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'relative', flex: 1,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px',
          border: '6px solid #FFFFFF',
          background: hovered ? '#D92323' : '#0D0D0D',
          boxShadow: hovered ? '0px 0px 0px #0D0D0D' : '8px 8px 0px #732424',
          transform: hovered ? 'rotate(0deg) translateY(-4px)' : `rotate(${tilt})`,
          transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
          textDecoration: 'none',
          cursor: 'pointer',
          overflow: 'hidden',
        }}
      >
        {/* Halftone */}
        <span style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'radial-gradient(rgba(123,123,123,0.35) 1.6px, transparent 1.7px)',
          backgroundSize: '9px 9px', opacity: 0.45,
        }} aria-hidden="true" />

        <span style={{ position: 'relative', width: '160px', height: '160px' }}>
          <Logo color="#FFFFFF" />
        </span>

        <span style={{
          position: 'relative',
          fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '44px',
          textTransform: 'uppercase', lineHeight: 1, letterSpacing: '0.08em',
          color: hovered ? '#0D0D0D' : '#FFFFFF',
          background: hovered ? '#FFFFFF' : '#D92323',
          padding: '6px 16px',
          transform: 'skewX(-10deg)',
          transition: 'color 0.2s, background 0.2s',
        }}>
          {channel.label}
        </span>
      </a>
    </li>
  );
}

export function ContactContent() {
  return (
    <div style={{ width: '100%', height: '100%', background: '#0D0D0D', overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ height: '100%', boxSizing: 'border-box', padding: '32px 40px 48px', display: 'flex', flexDirection: 'column' }}>
        <SlantBanner
          {...SECTION_HEADINGS.contact}
          titleSize="48px"
        />
        <ul style={{
          flex: 1, minHeight: 0, marginTop: '44px', marginBottom: 0,
          display: 'flex', flexDirection: 'column', gap: '32px',
          listStyle: 'none', padding: 0,
        }}>
          {channels.map((channel, i) => (
            <LogoTile key={channel.label} channel={channel} index={i} />
          ))}
        </ul>
      </div>
    </div>
  );
}
