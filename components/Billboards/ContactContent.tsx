import React, { useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { PORTFOLIO_DATA, type ContactChannel } from '@/app/data/portfolio';
import './billboard_glitch.css';

const GithubLogo = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill={color} aria-hidden="true">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

const LinkedinLogo = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill={color} aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const MailLogo = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
    <rect x="2" y="4.5" width="20" height="15" />
    <path d="M2.5 5.5 12 13l9.5-7.5" />
  </svg>
);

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
          kicker="GET IN TOUCH"
          title="CONTACT"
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
