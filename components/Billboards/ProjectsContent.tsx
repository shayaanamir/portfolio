import React, { useCallback, useState } from 'react';
import { SlantBanner } from '../p5/SlantBanner';
import { SECTION_HEADINGS } from './sectionHeadings';
import { SkewBadge } from '../p5/SkewBadge';
import { CallingCardButton } from '../p5/CallingCardButton';
import { PORTFOLIO_DATA } from '@/app/data/portfolio';
import { ProjectCarousel, projectYearRange } from './ProjectCarousel';
import { ProjectModal } from './ProjectModal';
import { cameraTravel } from '../Canvas/cameraTravel';
import './billboard_glitch.css';

const { links, projects } = PORTFOLIO_DATA;

/** ← → browse projects only while the camera is parked at this billboard. */
const atProjects = () => cameraTravel.arrivedAt === 'projects';

/**
 * The Projects billboard: the same one-at-a-time carousel as simple mode, drawn larger
 * because the 3D scene shrinks the whole billboard down to fit its frame.
 */
export function ProjectsContent() {
  const [openProject, setOpenProject] = useState<number | null>(null);
  const closeProject = useCallback(() => setOpenProject(null), []);

  return (
    <div style={{
      position: 'relative',
      width: '100%', height: '100%', background: '#0D0D0D',
      overflow: 'hidden', boxSizing: 'border-box',
    }}>
      <div style={{ padding: '32px 40px 36px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
        <SlantBanner
          {...SECTION_HEADINGS.projects}
          titleSize="48px"
          meta={
            <>
              {projectYearRange && <SkewBadge tone="ink">{projectYearRange}</SkewBadge>}
              <CallingCardButton tone="chalk" href={links.github} trailing={<span>→</span>}>
                See all projects
              </CallingCardButton>
            </>
          }
        />

        <div style={{ marginTop: '28px', flex: 1, minHeight: 0 }}>
          <ProjectCarousel scale={1.35} keysActive={atProjects} onExpand={setOpenProject} />
        </div>
      </div>

      {/* Covers the whole billboard */}
      {openProject !== null && (
        <ProjectModal
          key={projects[openProject].id}
          project={projects[openProject]}
          number={String(openProject + 1).padStart(2, '0')}
          onClose={closeProject}
        />
      )}
    </div>
  );
}
