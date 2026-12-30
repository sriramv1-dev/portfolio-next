/** The sections of the page, in order. Each id is also the hash in the URL. */
export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'videos', label: 'Videos' },
] as const;

/** On phones Journey includes what About shows, so the phone links leave About out. */
export const PHONE_SECTIONS = SECTIONS.filter((section) => section.id !== 'about');

/** On web Journey takes the place of About. */
export const WEB_SECTIONS = PHONE_SECTIONS;

export type SectionId = (typeof SECTIONS)[number]['id'];

/** Starts with a slash so the links also work from the 404 page. */
export const sectionHref = (id: SectionId) => `/#${id}`;
