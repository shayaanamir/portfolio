'use client';

import React from 'react';
import { GithubLogo, LinkedinLogo, MailLogo } from '../Billboards/icons';
import { PORTFOLIO_DATA, type ContactChannel } from '@/app/data/portfolio';
import { ARCHIVO, MONO, halftone } from './mobileStyles';

const logos: Record<ContactChannel['kind'], React.ComponentType<{ color: string }>> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  email: MailLogo,
};

/** What each link points at, so a visitor can see it before tapping (e.g. the email address). */
function handleFor(channel: ContactChannel): string {
  if (channel.kind === 'email') return channel.href.replace(/^mailto:/, '');
  return channel.href.replace(/^https?:\/\/(www\.)?/, '');
}

/** The Contact billboard re-laid out for a phone: one large tappable tile per channel. */
export function MobileContact() {
  return (
    <ul className="flex flex-col gap-5" style={{ listStyle: 'none', margin: 0, padding: '4px 0 0' }}>
      {PORTFOLIO_DATA.contact.map((channel, i) => {
        const Logo = logos[channel.kind];
        const external = channel.kind !== 'email';
        return (
          <li key={channel.kind}>
            <a
              href={channel.href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="group relative flex items-center gap-4 overflow-hidden outline-none transition-colors active:bg-[#D92323] focus-visible:bg-[#D92323]"
              style={{
                border: '4px solid #FFFFFF', background: '#0D0D0D',
                boxShadow: '6px 6px 0 #732424', padding: '16px',
                transform: `rotate(${i % 2 === 0 ? -1 : 1}deg)`,
                textDecoration: 'none',
              }}
            >
              <span aria-hidden="true" style={halftone()} />
              <span className="relative shrink-0" style={{ width: '48px', height: '48px' }}>
                <Logo color="#FFFFFF" />
              </span>
              <span className="relative flex min-w-0 flex-col gap-1.5">
                <span className="self-start" style={{
                  fontFamily: ARCHIVO, fontSize: '22px', textTransform: 'uppercase', lineHeight: 1, letterSpacing: '0.06em',
                  color: '#FFFFFF', background: '#D92323', padding: '4px 10px', transform: 'skewX(-10deg)',
                }}>
                  {channel.label}
                </span>
                <span className="truncate" style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>
                  {handleFor(channel)}
                </span>
              </span>
              <span aria-hidden="true" className="relative ml-auto shrink-0" style={{ fontFamily: ARCHIVO, fontSize: '20px', color: '#FFFFFF' }}>
                {external ? '↗' : '→'}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
