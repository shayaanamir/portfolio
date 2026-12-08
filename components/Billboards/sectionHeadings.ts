/**
 * Banner text for each section, shared by the 3D billboards and the mobile
 * reading sheet so the two always show the same header.
 */
export type SectionHeading = {
  kicker: string;
  title: string;
  stripe: 'hazard' | 'hazard-red';
};

export const SECTION_HEADINGS: Record<string, SectionHeading> = {
  about: { kicker: 'PROFILE', title: 'ABOUT ME', stripe: 'hazard-red' },
  projects: { kicker: 'SELECTED WORK', title: 'PROJECTS', stripe: 'hazard' },
  experience: { kicker: 'CAREER', title: 'EXPERIENCE', stripe: 'hazard' },
  contact: { kicker: 'GET IN TOUCH', title: 'CONTACT', stripe: 'hazard-red' },
};
