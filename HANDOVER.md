# Portfolio-Next: architecture and handover

**Project:** portfolio-next (Next.js 16 + React 19)
**Developer:** Sriram Voonna
**Last updated:** December 24, 2026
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
- **Use `useResponsive` to choose which component renders, and media queries for layout and spacing.** Some older stylesheets break at 768, 1024 or 1200px instead of the values above.
- **The desktop sidebar is 72px wide.** Page content leaves room for it with left padding. `.container` does this with `padding-left: 72px` and `box-sizing: border-box`.
- **When you add a page,** add it to `NavLinks.tsx`, `MobileMenu.tsx` and `sitemap.ts`. The two navigation files each have their own list.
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
| Pages | `src/app/`, with page-specific components beside each page |
| Shared features | `src/features/` (navigation, home, about, projects, skills) |
| Mobile menu state | `Navbar` owns it and passes it down as props |
| Theme state | `ThemeContext.tsx`, with no Redux |
| UI library | None |

```
src/
├── app/
│   ├── companies/        CompaniesTimeline (desktop, tablet), CompaniesTimelineMobile
│   ├── contact/          contact links and EmailJS form
│   ├── projects/         ProjectsClient: engineering cards, then a video stack that opens into a gallery
│   ├── skills/           shows SkillsView
│   ├── page.tsx          Home: hero, then the about sections
│   ├── layout.tsx        fonts, metadata, JSON-LD, theme script, navigation
│   ├── opengraph-image.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── features/
│   ├── about/            SummarySection, EducationSection, CertificationsSection
│   ├── home/             Hero
│   ├── navigation/       Navbar, NavLinks, MobileMenu
│   ├── projects/         EngineeringProjectCard, ProjectCard (videos)
│   └── skills/           SkillsView (controls), SkillsTree, SkillsOrbit, orbitGeometry, searchSkills, skillIcons
├── components/           ThemeSwitcherWeb, -Tablet and -Mobile, MyLogo,
│                         PageTransition, Footer (empty), Navbar.scss
├── context/              ThemeContext
├── hooks/                useResponsive, useThemeSwitcher
├── data/                 portfolio.ts (jobs), profile.ts (headline, summary, education, certifications), projects.ts, skills.ts
├── lib/                  theme.ts, contrast.ts (used by the color test)
├── styles/               globals.css
├── test/                 test helpers
└── types/                NavRoute and other shared types
```

---

## Styling

| Decision | Choice |
|---|---|
| New components | CSS Modules, camelCase names |
| Older components | Sass, moved to CSS Modules when they are next reworked |
| Colors | HSL variables in `globals.css`, one set per theme |
| Fonts | `next/font`: Playwrite DK Uloopet for display text, Noto Sans for body text |
| `animate.css` | Still needed: `.container` uses its `fadeIn` animation |

Most colors are built from `--_hue`, which the color slider changes. `src/styles/textContrast.test.ts` checks that the main text colors reach 4.5:1 in both themes at every hue. Muted text uses `hsl(var(--txt) / 0.65)`, which is close to the lightest that passes.

---

## Theme

- `themeInitScript` in `lib/theme.ts` runs before first paint. It applies the saved theme and hue, or the system theme if nothing is saved.
- `ThemeContext` follows the same rule and keeps the attribute up to date.
- `useThemeSwitcher` is shared by all three switchers. The hue is saved as `portfolio.hue`.

---

## Keyboard access

- **Mobile menu:** focus moves to the close button on opening and stays inside the menu. Escape closes it, and closing returns focus to the menu button.
- **Skills tabs:** the arrow keys, Home and End switch between Tree and Orbit. Escape clears the search.
- **Skills orbit:** the figure and every skill are buttons. Enter or Space on the figure pauses and resumes.
- **Video stack:** the title is a button stretched over the whole stack. Opening it moves focus to "Back to Overview", and going back returns it to the stack.

---

## Responsiveness

`useResponsive` uses `useSyncExternalStore` and `matchMedia`. It returns false for every size on the server, so the navigation links are missing from the server HTML and appear once JavaScript runs.

---

## Skills page

`SkillsView` holds the search text, the selected skill and the open tab, and passes them to both views. All data is in `data/skills.ts`: the categories, how skills nest, and which jobs used them. A skill marked `isGroup` is a heading in the Tree and is left out of the Orbit.

- **Tree** is the default view, and the only one on phones, where each large category swipes sideways. It has two columns from 1200px. Its lines are CSS pseudo-elements, and a search thickens the ones that lead to a match.
- **Orbit** (768px and up) turns once every 120 seconds around `MyLogo`. It waits while a skill is hovered or has keyboard focus, and while the search has text. It starts paused for visitors who prefer reduced motion.
- Each frame moves the SVG elements directly, without a React render. The loop stops when the tab is closed.
- `orbitGeometry.ts` has no DOM access. Its tests check that the lines to the category names never cross each other or the figure. `FADE_DEGREES` must stay at 10 or less, or they cross near the bottom.
- Phones are handled in CSS, so nothing jumps when the page loads.

### Category colors

Each category has a light and a dark color in `globals.css`, `--cat-<id>--light` and `--cat-<id>--dark`. They do not follow the hue slider, so the categories stay distinct. `textContrast.test.ts` checks them on the page background at every hue.

---

## Home page

- The hero comes first, then `SummarySection`, `EducationSection` and `CertificationsSection` from `features/about`. Their text is in `data/profile.ts`.
- The sections set only their own content styles. Home sets their width and spacing in `home.scss`, so another page can reuse them with its own layout.
- `HomeSections` shows the three sections as cards. The desktop and tablet layouts fit one screen at the sizes below, and the page scrolls on shorter screens.
- **Desktop (1440x900 and 1280x720):** name beside the logo, then the three cards in one row.
- **Tablet (768x1024):** name on the left and logo on the right, then Summary at full width, then Education and Certifications side by side.
- **Mobile:** the logo beside the name, then the cards as an accordion. Every card starts open and closes on its own, so the page scrolls.
- `home.scss` undoes the fixed height that `.container` sets.

---

## Companies page

- Jobs come from `experienceData` in `data/portfolio.ts`. A job with no `to` date is shown as current.
- **Desktop and tablet:** `CompaniesTimeline`, with the company on the left and the work on the right. Tablet narrows the left column.
- **Mobile:** `CompaniesTimelineMobile`, the same three columns at a smaller size.

---

## Projects page

- Text comes from `projectsData` in `data/projects.ts`. Each `engineering` entry has a problem, role, stack, design decision, repo link and live link.
- Engineering cards show all their text without a click: two columns on desktop, one on tablet and mobile.
- The Nostalgia Cricket Card live link goes to `/card-builder` because its Players page could not load data on December 24, 2026. Point it at the home page once Supabase is restored.

---

## SEO

Each page has its own metadata. The Companies page's browser title is "About". The sitemap, robots file, share image and JSON-LD Person data are in place. The headline used across them is `HEADLINE` in `data/profile.ts`.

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

- Navigation links are missing from the server HTML (see Responsiveness).
- `.container` pages stay hidden for 1 second, then fade in.
- The contact form has no spam protection.

## Future ideas

- Custom domain `sriramvoonna.dev`
- API for portfolio data, with React Query
- Resume builder that generates a PDF
- Footer design
- Separate UI toolkit, once a second app needs the same components
