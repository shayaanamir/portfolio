'use client';

import React from 'react';
import { SkewBadge } from '../p5/SkewBadge';
import { CallingCardButton } from '../p5/CallingCardButton';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';

const { name, title, location, about, skills, links } = PORTFOLIO_DATA;

const ARCHIVO = "'Archivo Black', Impact, sans-serif";
const BARLOW = "'Barlow Condensed', Oswald, sans-serif";
const MONO = "'Roboto Mono', ui-monospace, monospace";

const highlightTones = {
  ink: { background: '#0D0D0D', color: '#FFFFFF' },
  crimson: { background: '#D92323', color: '#FFFFFF' },
};

/**
 * The About billboard re-laid out for a phone: one column, readable type sizes,
 * and every skill shown inline instead of behind a tap.
 */
export function MobileAbout() {
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap gap-2">
        <SkewBadge tone="chalk" style={{ padding: '3px 12px' }}>{title}</SkewBadge>
        <SkewBadge tone="ink" style={{ padding: '3px 12px' }}>{location}</SkewBadge>
      </div>

      {/* Bio statement */}
      <section style={{ border: '3px solid #0D0D0D', background: '#FFFFFF', boxShadow: '5px 5px 0 #D92323' }}>
        <div style={{ padding: '16px 16px 18px' }}>
          <p style={{ fontFamily: MONO, fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', color: '#D92323', margin: '0 0 10px', textTransform: 'uppercase' }}>
            {`${name.first} ${name.last} // Introduction`}
          </p>
          <p style={{ fontFamily: BARLOW, fontSize: '28px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1.02, color: '#0D0D0D', margin: '0 0 12px' }}>
            {about.headline}
          </p>
          <p style={{ fontFamily: BARLOW, fontSize: '19px', lineHeight: 1.35, color: 'rgba(13,13,13,0.88)', margin: 0 }}>
            {about.bio.map((segment, i) =>
              typeof segment === 'string' ? (
                <React.Fragment key={i}>{segment}</React.Fragment>
              ) : (
                <span key={i} style={{ ...highlightTones[segment.tone], padding: '0 6px', fontWeight: 700 }}>{segment.highlight}</span>
              ),
            )}
          </p>
        </div>
      </section>

      {/* Skills */}
      <section aria-labelledby="m-skills-heading">
        <h3 id="m-skills-heading" style={{ fontFamily: ARCHIVO, fontSize: '20px', fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#FFFFFF', margin: '0 0 14px' }}>
          Skills
        </h3>
        <ul className="flex flex-col gap-5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {skills.map((skill) => (
            <li key={skill.label}>
              <div className="flex items-center gap-3" style={{ marginBottom: '8px' }}>
                <span aria-hidden="true" style={{
                  display: 'grid', placeItems: 'center', width: '30px', height: '30px', flexShrink: 0,
                  border: '2px solid #FFFFFF', color: '#D92323', fontSize: '14px', transform: 'skewX(-8deg)',
                }}>
                  {skill.icon}
                </span>
                <span style={{ fontFamily: BARLOW, fontSize: '21px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', color: '#FFFFFF', lineHeight: 1 }}>
                  {skill.label}
                </span>
                <span aria-hidden="true" className="flex-1" style={{ height: '2px', background: 'rgba(255,255,255,0.18)' }} />
              </div>
              <ul className="flex flex-wrap gap-1.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {skill.items.map((item, i) => (
                  <li key={item} style={{
                    padding: '3px 9px',
                    fontFamily: BARLOW, fontSize: '16px', fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.2,
                    background: i % 2 === 0 ? '#FFFFFF' : 'transparent',
                    color: i % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
                    border: i % 2 === 0 ? '2px solid #FFFFFF' : '2px solid #7B7B7B',
                  }}>
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <div>
        <CallingCardButton tone="crimson" href={links.resume} icon={<span aria-hidden="true">↓</span>}>
          Resume (PDF)
        </CallingCardButton>
      </div>
    </div>
  );
}
