/** The sections of the page, in order. Each id is also the hash in the URL. */
export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'videos', label: 'Videos' },
] as const;

/** Journey includes what About shows on phones, and takes its place from 768px, so no link leads to About. */
export const LINKED_SECTIONS = SECTIONS.filter((section) => section.id !== 'about');

export type SectionId = (typeof SECTIONS)[number]['id'];

/** Starts with a slash so the links also work from the 404 page. */
export const sectionHref = (id: SectionId) => `/#${id}`;
