'use client';

import React, { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { SlantBanner } from '@/components/p5/SlantBanner';
import { SkewBadge } from '@/components/p5/SkewBadge';
import { CallingCardButton } from '@/components/p5/CallingCardButton';
import { SECTION_HEADINGS } from '@/components/Billboards/sectionHeadings';
import { GithubLogo, LinkedinLogo, MailLogo } from '@/components/Billboards/icons';
import { ProjectCarousel, projectYearRange } from '@/components/Billboards/ProjectCarousel';
import { ProjectModal } from '@/components/Billboards/ProjectModal';
import { Bullet, TiltCard, rustStrip, titleChip } from '@/components/p5/cardParts';
import { ARCHIVO, BARLOW, MONO, halftone } from '@/components/Mobile/mobileStyles';
import { PORTFOLIO_DATA, formatPeriod, type ContactChannel } from '@/app/data/portfolio';

/**
 * Desktop screens for simple mode's game menu. Each one fills the stage exactly:
 * banner on top, body below. The page never scrolls; if a short window runs out of
 * room, only that screen's body scrolls.
 */

const { name, title, location, about, skills, projects, experience, links } = PORTFOLIO_DATA;

const BANNER_TITLE = 'clamp(28px, min(2.8vw, 4.6vh), 44px)';

const highlightTones = {
  ink: { background: '#0D0D0D', color: '#FFFFFF' },
  crimson: { background: '#D92323', color: '#FFFFFF' },
};

/** Banner on top, body filling the rest. The body scrolls only if the window is too short. */
function Screen({ banner, children, bodyClassName = '' }: { banner: React.ReactNode; children: React.ReactNode; bodyClassName?: string }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">{banner}</div>
      <div className={`p5-scroll -mx-3 min-h-0 flex-1 overflow-y-auto px-3 pb-1.5 pt-3 ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
}

/* ── ABOUT ─────────────────────────────────────────────────────────────── */

export function DesktopAbout() {
  return (
    <Screen
      banner={
        <SlantBanner
          {...SECTION_HEADINGS.about}
          titleSize={BANNER_TITLE}
          meta={
            <>
              <SkewBadge tone="chalk">{title.toUpperCase()}</SkewBadge>
              <SkewBadge tone="ink">{location.toUpperCase()}</SkewBadge>
            </>
          }
        />
      }
    >
      <div className="flex flex-col gap-5">
        {/* The bio as a wide speech panel: headline on the left, the rest beside it */}
        <div className="relative shrink-0">
          <div className="grid grid-cols-12 items-center gap-6" style={{ border: '4px solid #0D0D0D', background: '#FFFFFF', boxShadow: '8px 8px 0 #D92323', transform: 'rotate(-0.5deg)', padding: '14px 22px 16px' }}>
            <div className="col-span-5">
              <p style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#D92323', margin: '0 0 10px' }}>
                {`${name.first} ${name.last} // Introduction`}
              </p>
              <p style={{ fontFamily: BARLOW, fontSize: 'clamp(24px, 2.1vw, 36px)', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1.02, color: '#0D0D0D', margin: 0 }}>
                {about.headline}
              </p>
            </div>
            <p className="col-span-7" style={{ fontFamily: BARLOW, fontSize: 'clamp(17px, 1.35vw, 21px)', lineHeight: 1.35, color: 'rgba(13,13,13,0.86)', margin: 0, paddingLeft: '20px', borderLeft: '4px solid #D92323' }}>
              {about.bio.map((segment, i) =>
                typeof segment === 'string' ? (
                  <React.Fragment key={i}>{segment}</React.Fragment>
                ) : (
                  <span key={i} style={{ ...highlightTones[segment.tone], padding: '1px 7px', fontWeight: 700 }}>{segment.highlight}</span>
                ),
              )}
            </p>
          </div>
          <span aria-hidden="true" style={{
            position: 'absolute', bottom: '-16px', left: '60px', width: 0, height: 0,
            borderLeft: '16px solid transparent', borderTop: '16px solid #0D0D0D',
          }} />
        </div>

        {/* Skills: every group open at once */}
        <section aria-labelledby="d-skills-heading">
          <h3 id="d-skills-heading" className="flex items-center gap-4" style={{ fontFamily: ARCHIVO, fontSize: '18px', fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#FFFFFF', margin: '0 0 10px' }}>
            Skills
            <span aria-hidden="true" className="flex-1" style={{ height: '4px', background: 'repeating-linear-gradient(-45deg, #D92323 0 8px, transparent 8px 14px)' }} />
          </h3>
          <ul className="grid grid-cols-3 gap-3.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {skills.map((skill, i) => (
              <li key={skill.label} className="flex">
                <TiltCard tilt={i % 2 === 0 ? -0.7 : 0.7} shadow="#0D0D0D" className="flex-1" style={{ borderWidth: '3px' }}>
                  <div style={{ ...rustStrip(), padding: '5px 12px', background: i % 3 === 1 ? '#D92323' : '#732424' }}>
                    <span aria-hidden="true" style={{
                      display: 'grid', placeItems: 'center', width: '26px', height: '26px', flexShrink: 0,
                      border: '2px solid #FFFFFF', background: '#0D0D0D', color: '#D92323', fontSize: '12px',
                    }}>
                      {skill.icon}
                    </span>
                    <span style={{ fontFamily: BARLOW, fontSize: '18px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1, color: '#FFFFFF' }}>
                      {skill.label}
                    </span>
                    <span aria-hidden="true" style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: '11px', fontWeight: 700, padding: '1px 6px', background: '#FFFFFF', color: '#0D0D0D' }}>
                      {String(skill.items.length).padStart(2, '0')}
                    </span>
                  </div>
                  <ul className="relative flex flex-wrap gap-1.5" style={{ listStyle: 'none', margin: 0, padding: '7px 10px 9px' }}>
                    {skill.items.map((item, j) => (
                      <li key={item} style={{
                        padding: '1px 7px',
                        fontFamily: BARLOW, fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.2,
                        background: j % 2 === 0 ? '#FFFFFF' : 'transparent',
                        color: j % 2 === 0 ? '#0D0D0D' : '#FFFFFF',
                        border: j % 2 === 0 ? '2px solid #FFFFFF' : '2px solid #7B7B7B',
                      }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Screen>
  );
}

/* ── PROJECTS ──────────────────────────────────────────────────────────── */

export function DesktopProjects() {
  const [openProject, setOpenProject] = useState<number | null>(null);
  const closeProject = useCallback(() => setOpenProject(null), []);

  return (
    <Screen
      bodyClassName="flex flex-col !overflow-hidden"
      banner={
        <SlantBanner
          {...SECTION_HEADINGS.projects}
          titleSize={BANNER_TITLE}
          meta={
            <>
              {projectYearRange && <SkewBadge tone="ink">{projectYearRange}</SkewBadge>}
              <CallingCardButton tone="chalk" href={links.github} trailing={<span aria-hidden="true">→</span>}>
                All on GitHub
              </CallingCardButton>
            </>
          }
        />
      }
    >
      <ProjectCarousel onExpand={setOpenProject} />

      {/* Full screen, above the menu: the stage's transforms would otherwise trap it */}
      {openProject !== null && createPortal(
        <div className="fixed inset-0 z-[60]">
          <ProjectModal
            key={projects[openProject].id}
            project={projects[openProject]}
            number={String(openProject + 1).padStart(2, '0')}
            onClose={closeProject}
          />
        </div>,
        document.body,
      )}
    </Screen>
  );
}

/* ── EXPERIENCE ────────────────────────────────────────────────────────── */

export function DesktopExperience() {
  return (
    <Screen
      banner={
        <SlantBanner
          {...SECTION_HEADINGS.experience}
          titleSize={BANNER_TITLE}
          meta={
            <>
              <SkewBadge tone="chalk">{title.toUpperCase()}</SkewBadge>
              <SkewBadge tone="ink">{experience.length} {experience.length === 1 ? 'ROLE' : 'ROLES'}</SkewBadge>
            </>
          }
        />
      }
    >
      {/* Timeline: dates on a red spine at the left, role cards to the right */}
      <ol className="relative flex flex-col gap-10 pt-2" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <span aria-hidden="true" className="absolute bottom-0 top-0" style={{ left: '214px', width: '6px', background: 'repeating-linear-gradient(-45deg, #D92323 0 8px, #0D0D0D 8px 14px)', borderLeft: '2px solid #FFFFFF', borderRight: '2px solid #FFFFFF' }} />
        {experience.map((entry, i) => (
          <li key={`${entry.org}-${entry.start}`} className="relative grid items-start gap-12" style={{ gridTemplateColumns: '190px 1fr' }}>
            <div className="flex flex-col items-end gap-2 pt-3 text-right">
              <span style={{ fontFamily: ARCHIVO, fontSize: '54px', lineHeight: 0.9, color: 'transparent', WebkitTextStroke: '2px #FFFFFF' }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span style={{ fontFamily: BARLOW, fontSize: '19px', fontWeight: 800, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#FFFFFF', lineHeight: 1.1 }}>
                {formatPeriod(entry.start, entry.end)}
              </span>
              {!entry.end && <SkewBadge tone="crimson" style={{ padding: '2px 12px' }}>Current</SkewBadge>}
            </div>
            {/* Node on the spine */}
            <span aria-hidden="true" className="absolute" style={{ left: '207px', top: '22px', width: '20px', height: '20px', background: '#FFFFFF', border: '4px solid #D92323', transform: 'rotate(45deg)' }} />

            <TiltCard tilt={i % 2 === 0 ? -0.5 : 0.5}>
              <div className="relative flex flex-col gap-5" style={{ padding: '24px 28px 28px' }}>
                <div>
                  <h3 className="flex flex-wrap items-center gap-2" style={{ margin: 0 }}>
                    <span style={titleChip('chalk', 'clamp(24px, 2.1vw, 30px)')}>{entry.role}</span>
                    <span style={titleChip('crimson', 'clamp(24px, 2.1vw, 30px)')}>{entry.org}</span>
                  </h3>
                  {entry.location && (
                    <p style={{ fontFamily: BARLOW, fontSize: '17px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.6)', margin: '10px 0 0' }}>
                      {entry.location}
                    </p>
                  )}
                </div>
                <ul className="grid grid-cols-2 gap-x-8 gap-y-4" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {entry.points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <Bullet />
                      <span style={{ fontFamily: BARLOW, fontSize: '19px', lineHeight: 1.32, color: 'rgba(255,255,255,0.9)' }}>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </TiltCard>
          </li>
        ))}
      </ol>
    </Screen>
  );
}

/* ── CONTACT ───────────────────────────────────────────────────────────── */

const contactLogos: Record<ContactChannel['kind'], React.ComponentType<{ color: string }>> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  email: MailLogo,
};

function handleFor(channel: ContactChannel): string {
  if (channel.kind === 'email') return channel.href.replace(/^mailto:/, '');
  return channel.href.replace(/^https?:\/\/(www\.)?/, '');
}

export function DesktopContact() {
  return (
    <Screen banner={<SlantBanner {...SECTION_HEADINGS.contact} titleSize={BANNER_TITLE} />} bodyClassName="flex flex-col">
      <ul className="grid min-h-[220px] flex-1 grid-cols-3 gap-8 pt-2" style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: '380px' }}>
        {PORTFOLIO_DATA.contact.map((channel, i) => (
          <li key={channel.kind} className="flex">
            <ContactTile channel={channel} index={i} />
          </li>
        ))}
      </ul>
      <EmailStrip />
    </Screen>
  );
}

function ContactTile({ channel, index }: { channel: ContactChannel; index: number }) {
  const [hovered, setHovered] = useState(false);
  const Logo = contactLogos[channel.kind];
  const external = channel.kind !== 'email';
  return (
    <a
      href={channel.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-1 flex-col items-center justify-center gap-5 overflow-hidden outline-none focus-visible:ring-4 focus-visible:ring-white"
      style={{
        padding: '28px 20px',
        border: '5px solid #FFFFFF',
        background: hovered ? '#D92323' : '#0D0D0D',
        boxShadow: hovered ? '0 0 0 #0D0D0D' : '8px 8px 0 #732424',
        transform: hovered ? 'rotate(0deg) translateY(-4px)' : `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
        transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
        textDecoration: 'none',
      }}
    >
      <span aria-hidden="true" style={halftone()} />
      <span className="relative" style={{ width: 'clamp(64px, 6vw, 96px)', aspectRatio: '1' }}>
        <Logo color="#FFFFFF" />
      </span>
      <span className="relative" style={{
        fontFamily: ARCHIVO, fontSize: 'clamp(22px, 2vw, 30px)', textTransform: 'uppercase', lineHeight: 1, letterSpacing: '0.08em',
        color: hovered ? '#0D0D0D' : '#FFFFFF', background: hovered ? '#FFFFFF' : '#D92323',
        padding: '6px 14px', transform: 'skewX(-10deg)', transition: 'color 0.2s, background 0.2s',
      }}>
        {channel.label}
      </span>
      <span className="relative max-w-full truncate" style={{ fontFamily: MONO, fontSize: '13px', fontWeight: 700, color: hovered ? '#FFFFFF' : 'rgba(255,255,255,0.7)' }}>
        {handleFor(channel)} {external ? '↗' : '→'}
      </span>
    </a>
  );
}

/** The email address written out, with a one-click copy. */
function EmailStrip() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address is on screen to select by hand
    }
  };
  return (
    <div className="mt-10 flex shrink-0 items-stretch" style={{ border: '4px solid #FFFFFF', boxShadow: '6px 6px 0 #D92323' }}>
      <span className="flex items-center" style={{ background: '#D92323', padding: '0 22px', borderRight: '4px solid #FFFFFF', fontFamily: ARCHIVO, fontSize: '20px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#FFFFFF' }}>
        Drop a line
      </span>
      <span className="flex flex-1 select-all items-center" style={{ padding: '16px 22px', fontFamily: MONO, fontSize: '20px', fontWeight: 700, color: '#FFFFFF', background: '#0D0D0D' }}>
        {links.email}
      </span>
      <button
        type="button"
        onClick={copy}
        className="outline-none transition-colors hover:bg-[#D92323] hover:text-white focus-visible:bg-[#D92323] focus-visible:text-white"
        style={{ borderLeft: '4px solid #FFFFFF', background: copied ? '#D92323' : '#FFFFFF', color: copied ? '#FFFFFF' : '#0D0D0D', padding: '0 24px', fontFamily: ARCHIVO, fontSize: '16px', textTransform: 'uppercase', letterSpacing: '0.06em', minWidth: '130px' }}
      >
        <span aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</span>
      </button>
    </div>
  );
}
