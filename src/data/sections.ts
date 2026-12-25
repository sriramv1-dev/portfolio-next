/** The sections of the page, in order. Each id is also the hash in the URL. */
export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

/** Starts with a slash so the links also work from the 404 page. */
export const sectionHref = (id: SectionId) => `/#${id}`;
