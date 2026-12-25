# Portfolio-Next: architecture and handover

**Project:** portfolio-next (Next.js 16 + React 19)
**Developer:** Sriram Voonna
**Last updated:** December 25, 2026
**GitHub:** https://github.com/sriramv1-dev/portfolio-next
**Live URL:** https://sriram-voonna-portfolio.vercel.app

Setup and scripts are in [README.md](README.md).

---

## Rules: never break these

- **The theme's localStorage key has a typo:** `portfilio.theme`, not portfolio. Do not fix it, because that would drop visitors' saved choice.
- **Keep the file name `ct.module.css`.** It was renamed to clear a stale Next.js cache.
- **Theme is applied with** `document.documentElement.setAttribute('color-scheme', 'dark' | 'light')`.
- **Use `--accent-text` for text and `--accent` for shapes.** `--accent` is too light to read as text in the light theme. See Styling.
- **Breakpoints:** mobile ≤767px, tablet 768–1279px, desktop ≥1280px.
- **Some older stylesheets** break at 768, 1024 or 1200px instead of the values above.
- **Prefer media queries to `useResponsive` for layout,** so the server HTML is right and nothing jumps on load.
- **The top bar is `position: fixed`, not `sticky`.** With `scroll-padding-top` set, focusing a control in a sticky bar scrolls the page.
- **Never listen for wheel or touch events to move between sections.** CSS scroll snap does it.
- **When you add a section,** add it to `data/sections.ts` and render it in `app/page.tsx` in the same order, inside `Section`. Both menus read that list.
- **When you add a skill to `data/skills.ts`,** add its icon to `features/skills/skillIcons.ts`. A test fails if one is missing.

---

## Git workflow

| Decision | Choice |
|---|---|
| Branches | Feature branches off `main`, named `fix/...`, `feat/...` or `chore/...` |
| Commits | `feat:`, `fix:`, `refactor:`, `style:`, `chore:`, `docs:` |
| Changes to `main` | Pull request, then squash merge |
| CI | `.github/workflows/ci.yml` runs lint, type check, tests and build on every PR |
| Deploy | Vercel deploys `main` after each merge |
| Tracking | GitHub Issues and the [project board](https://github.com/users/sriramv1-dev/projects/1/views/1) |

---

## Component architecture

| Decision | Choice |
|---|---|
| Page | One page, `src/app/page.tsx`, made of five sections |
| Shared features | `src/features/` (navigation, home, about, experience, skills, projects, contact) |
| Mobile menu state | `Navbar` owns it and passes it down as props |
| Theme state | `ThemeContext.tsx`, with no Redux |
| UI library | None |

```
src/
├── app/
│   ├── page.tsx          the five sections in order
│   ├── layout.tsx        fonts, metadata, JSON-LD, theme script, top bar
│   ├── opengraph-image.tsx
│   ├── robots.ts
│   └── sitemap.ts        the root only
├── features/
│   ├── about/            SummarySection, EducationSection, CertificationsSection
│   ├── contact/          ContactSection: links, EmailJS form, footer
│   ├── experience/       ExperienceSection, ct.module.css
│   ├── home/             HomeSection, Hero, home.scss
│   ├── navigation/       Navbar, MobileMenu, useActiveSection
│   ├── projects/         ProjectsSection, EngineeringProjectCard, ProjectCard (its layout), VideoCard
│   └── skills/           SkillsView (controls), SkillsTree, SkillsOrbit, orbitGeometry, searchSkills, skillIcons
├── components/           Section, TabList, ThemeSwitcher, MyLogo, Footer
├── context/              ThemeContext
├── hooks/                useOnScreen, useResponsive, useThemeSwitcher
├── data/                 sections.ts, portfolio.ts (jobs), profile.ts (headline, summary, education, certifications), projects.ts, skills.ts
├── lib/                  youtube.ts (video list), theme.ts, contrast.ts (used by the color test)
├── styles/               globals.css
├── test/                 test helpers
└── types/                shared types
```

---

## Styling

| Decision | Choice |
|---|---|
| New components | CSS Modules, camelCase names |
| Older components | Sass, moved to CSS Modules when they are next reworked |
| Colors | HSL variables in `globals.css`, one set per theme |
| Fonts | `next/font`: Playwrite DK Uloopet for display text, Noto Sans for body text |

Most colors are built from `--_hue`, which the color slider changes. `src/styles/textContrast.test.ts` checks that the main text colors reach 4.5:1 in both themes at every hue. Muted text uses `hsl(var(--txt) / 0.65)`, which is close to the lightest that passes.

---

## Theme

- `themeInitScript` in `lib/theme.ts` runs before first paint. It applies the saved theme and hue, or the system theme if nothing is saved.
- `ThemeContext` follows the same rule and keeps the attribute up to date.
- `ThemeSwitcher` is the only switcher, and its logic is in `useThemeSwitcher`. The hue is saved as `portfolio.hue`.

---

## Keyboard access

- **Mobile menu:** focus moves to the close button on opening and stays inside the menu. Escape closes it, and closing returns focus to the menu button.
- **Tabs** (companies, Skills views, Projects tabs)**:** the arrow keys, Home and End move between them. All use `TabList`. Escape clears the Skills search.
- **Skills orbit:** the figure and every skill are buttons. Enter or Space on the figure pauses and resumes.
- **Engineering cards:** Details is a button that opens and closes the rest of the card.

---

## One scrolling page

- The sections are Home, Experience, Skills, Projects and Contact. `/companies`, `/skills`, `/projects` and `/contact` redirect permanently to them (`next.config.ts`).
- `Section` gives every section after Home the same heading, width (`--content-width`) and spacing. The only `h1` is the name on Home.
- **Snapping** is in `globals.css`: `mandatory` from 768px and `proximity` on phones. Smooth scrolling is off for reduced motion.
- **Height:** from 768px each section is at least the window height below the bar (`--bar-height`). The page is the only thing that scrolls. A section taller than the window grows, so nothing is cut off.
- **Menu links** are plain `/#id` links, so the browser handles the URL, Back and Forward. `useActiveSection` highlights the section 40% of the way down the window. Scrolling by hand moves the highlight but does not change the URL.
- Layout is in media queries. `useResponsive` returns false for every size on the server, so keep it for behavior.

---

## Skills section

`SkillsView` holds the search text, the selected skill and the open tab, and passes them to both views. All data is in `data/skills.ts`: the categories, how skills nest, and which jobs used them. A skill marked `isGroup` is a heading in the Tree and is left out of the Orbit.

- **Tree** is the default view, and the only one on phones, where each large category swipes sideways. It has two columns from 1200px. On tablets and short screens the small categories sit beside their names, so the tree fits 820x1100. Its lines are CSS pseudo-elements, and a search thickens the ones that lead to a match.
- **Orbit** (768px and up) turns once every 120 seconds around `MyLogo`. It waits while a skill is hovered or has keyboard focus, and while the search has text. It starts paused for visitors who prefer reduced motion.
- Each frame moves the SVG elements directly, without a React render. The loop runs only while the Orbit is on screen (`useOnScreen`).
- `orbitGeometry.ts` has no DOM access. Its tests check that the lines to the category names never cross each other or the figure. `FADE_DEGREES` must stay at 10 or less, or they cross near the bottom.
- Phones are handled in CSS, so nothing jumps when the page loads.

### Category colors

Each category has a light and a dark color in `globals.css`, `--cat-<id>--light` and `--cat-<id>--dark`. They do not follow the hue slider, so the categories stay distinct. `textContrast.test.ts` checks them on the page background at every hue.

---

## Home section

- The hero comes first, then `SummarySection`, `EducationSection` and `CertificationsSection` from `features/about`. Their text is in `data/profile.ts`.
- The sections set only their own content styles. Home sets their width and spacing in `home.scss`, so another page can reuse them with its own layout.
- `HomeSections` shows the three sections as cards. The desktop and tablet layouts fit one screen at the sizes below, and the section grows on shorter screens.
- **Desktop (1440x900 and 1280x720):** name beside the logo, then the three cards in one row.
- **Tablet (768x1024):** name on the left and logo on the right, then Summary at full width, then Education and Certifications side by side.
- **Mobile:** the logo beside the name, then the cards as an accordion. Every card starts open and closes on its own, so the page scrolls.

---

## Experience section

- Jobs come from `experienceData` in `data/portfolio.ts`. A job with no `to` date is shown as current.
- **Desktop and tablet:** a list of companies, with one job's details beside it.
- **Mobile:** the three latest jobs in full, then a Show all button for the rest. CSS does the hiding, so the server HTML holds every job at every size.

---

## Projects section

- Text comes from `projectsData` in `data/projects.ts`. Each `engineering` entry has a problem, role, stack, design decision, repo link and live link.
- **Videos** come from one or more YouTube playlists, shown as one list, through `lib/youtube.ts`, which only runs on the server. It needs `YOUTUBE_API_KEY` and `YOUTUBE_PLAYLIST_ID`, in Vercel too. Never give the key a `NEXT_PUBLIC_` name.
- The video list is cached for an hour. If any playlist fails to refresh, the last list that loaded stays. The list in `data/projects.ts` shows when nothing has loaded, a variable is missing or the playlists have no usable videos.
- A YouTube title ends at its first hashtag. Video cards show two lines of title and two of description, and all have the same height. The title link covers the whole card.
- The Portfolio card has no image. It shows the character from Home through `<use href="#character">`, so it follows the theme and accent color.
- Two tabs, Engineering and Videos. Engineering cards are short, and Details opens the rest.
- The Nostalgia Cricket Card live link goes to `/card-builder` because its Players page could not load data on December 24, 2026. Point it at the home page once Supabase is restored.

---

## SEO

The metadata in `layout.tsx` covers the whole site, and the sitemap lists only the root. The sitemap, robots file, share image and JSON-LD Person data are in place. The headline used across them is `HEADLINE` in `data/profile.ts`.

---

## Tests

Vitest with React Testing Library, in `*.test.ts(x)` files beside the code they cover. jsdom has no `matchMedia` or `IntersectionObserver`, so tests that need them stub them.

---

## Open tickets

As listed on GitHub on December 23, 2026.

| # | Title | Breakpoint |
|---|---|---|
| 1 | SV logo color not changing on theme switch | Mobile |
| 2 | Hero image too small | Mobile |
| 3 | Replace hero image with better one | Mobile |
| 5 | Find right placement for color slider | Mobile |
| 6 | Companies cards should have accent color border | Mobile |
| 8 | Home page image too small and intro text misaligned | Tablet |
| 9 | Companies page top content cutoff | Tablet |
| 12 | Ideas and tools text needs spacing | Tablet |
| 15 | Skills page redesign | Tablet |
| 16 | Add AI to skills section (AI Integration is in the code, so check and close) | Tablet |
| 18 | Home page content right-aligned, should be centered | Mobile |
| 19 | Skills D3 chart overflows window on load | Web |
| 20 | Creative start point indicator for Skills box | Web |
| 21 | Change color palette | Web |
| 22 | Add AI to skills section (AI Integration is in the code, so check and close) | Web |
| 30 | SkillsBig redesign (merged in PR 31, so check and close) | Web |

## Known gaps

- The Contact Me button uses the browser's default link color.
- The contact form has no spam protection.

## Future ideas

- Custom domain `sriramvoonna.dev`
- API for portfolio data, with React Query
- Resume builder that generates a PDF
- Separate UI toolkit, once a second app needs the same components
