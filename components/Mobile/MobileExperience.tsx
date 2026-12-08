'use client';

import React from 'react';
import { SkewBadge } from '../p5/SkewBadge';
import { PORTFOLIO_DATA, formatPeriod } from '@/app/data/portfolio';
import { ARCHIVO, BARLOW, bullet, card, cardHeader, chip, halftone } from './mobileStyles';

const { title, experience } = PORTFOLIO_DATA;

/** The Experience billboard re-laid out for a phone: one role card per row. */
export function MobileExperience() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <SkewBadge tone="chalk" style={{ padding: '3px 12px' }}>{title}</SkewBadge>
        <SkewBadge tone="ink" style={{ padding: '3px 12px' }}>
          {experience.length} {experience.length === 1 ? 'role' : 'roles'}
        </SkewBadge>
      </div>

      <ol className="flex flex-col gap-6" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {experience.map((entry, i) => (
          <li key={`${entry.org}-${entry.start}`}>
            <article style={card(i)}>
              <div aria-hidden="true" style={halftone('rgba(123,123,123,0.35)', 0.4)} />

              <div className="flex-wrap" style={cardHeader}>
                <span style={{ fontFamily: ARCHIVO, fontSize: '17px', letterSpacing: '0.1em', color: '#FFFFFF' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {!entry.end && (
                  <span style={{ transform: 'skewX(-12deg)', background: '#D92323', border: '2px solid #FFFFFF', padding: '1px 8px' }}>
                    <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: ARCHIVO, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#FFFFFF' }}>
                      Current
                    </span>
                  </span>
                )}
                <span style={{ marginLeft: 'auto', fontFamily: BARLOW, fontSize: '16px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#FFFFFF' }}>
                  {formatPeriod(entry.start, entry.end)}
                </span>
              </div>

              <div className="relative flex flex-col gap-4" style={{ padding: '14px 14px 18px' }}>
                <h4 className="flex flex-wrap items-center gap-1.5" style={{ margin: 0 }}>
                  <span style={chip('chalk', '19px')}>{entry.role}</span>
                  <span style={chip('crimson', '19px')}>{entry.org}</span>
                </h4>
                {entry.location && (
                  <p style={{ fontFamily: BARLOW, fontSize: '15px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.6)', margin: '-4px 0 0' }}>
                    {entry.location}
                  </p>
                )}
                <ul className="flex flex-col gap-3" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {entry.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span aria-hidden="true" style={bullet} />
                      <span style={{ fontFamily: BARLOW, fontSize: '17px', lineHeight: 1.3, color: 'rgba(255,255,255,0.92)' }}>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
