/** The sections of the page, in order. Each id is also the hash in the URL. */
export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'videos', label: 'Videos' },
] as const;

/** On phones Journey includes what About shows, so the phone menu leaves About out. */
export const PHONE_SECTIONS = SECTIONS.filter((section) => section.id !== 'about');

export type SectionId = (typeof SECTIONS)[number]['id'];

/** Starts with a slash so the links also work from the 404 page. */
export const sectionHref = (id: SectionId) => `/#${id}`;
