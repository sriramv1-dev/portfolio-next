# Portfolio-Next: architecture and handover

**Project:** portfolio-next (Next.js 16 + React 19)
**Developer:** Sriram Voonna
**Last updated:** December 31, 2026
**GitHub:** https://github.com/sriramv1-dev/portfolio-next
**Live URL:** https://sriram-voonna-portfolio.vercel.app

Setup and scripts are in [README.md](README.md).

---

## Rules: never break these

- **The theme's localStorage key has a typo:** `portfilio.theme`, not portfolio. Do not fix it, because that would drop visitors' saved choice.
- **Theme is applied with** `document.documentElement.setAttribute('color-scheme', 'dark' | 'light')`.
- **Use `--accent-text` for text and `--accent` for shapes.** `--accent` is too light to read as text in the light theme. See Styling.
- **Breakpoints:** mobile ≤767px, tablet 768–1279px, desktop ≥1280px.
- **A few stylesheets** also break at 960, 1024 or 1200px.
- **Prefer media queries to `useMediaQuery` for layout,** so the server HTML is right and nothing jumps on load.
- **The top bar is `position: fixed`, not `sticky`.** With `scroll-padding-top` set, focusing a control in a sticky bar scrolls the page.
- **Never listen for wheel or touch events to move between sections.** CSS scroll snap does it.
- **When you add a section,** add it to `data/sections.ts` and render it in `app/page.tsx` in the same order, inside `Section`. Both sets of links in the top bar read that list. Give it an icon in `Navbar.tsx` for phones.
- **When you add a skill to `data/skills.ts`,** add its icon to `features/skills/skillIcons.ts`. A test fails if one is missing.
- **When you add a job to `data/portfolio.ts`,** give it a `shortName` and use the same name as its key in `skillsByCompany`. A test fails if a key has no job.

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
| Page | One page, `src/app/page.tsx`, made of four sections and a short education section last. From 768px Journey takes the place of About |
| Shared features | `src/features/` (navigation, about, journey, skills, projects, videos, contact) |
| Theme state | `ThemeContext.tsx`, with no Redux |
| UI library | None |

```
src/
├── app/
│   ├── page.tsx          the sections in order, then the bottom bar
│   ├── layout.tsx        fonts, metadata, JSON-LD, theme script, top bar
│   ├── opengraph-image.tsx
│   ├── robots.ts
│   └── sitemap.ts        the root only
├── features/
│   ├── about/            AboutSection (phones), AboutFigure (the hidden drawing), Facts (education and certifications), EducationSection (the end of the page)
│   ├── journey/          JourneySection, SkillSearch (in the top bar), JourneyContext, journey.ts (what each view shows)
│   │                     Phones: PhoneJourney, LightTube, FlyingCoder, CompanyRow, SkillBranches, useFlight, keepInView
│   │                     Tablets and web: WebJourney, WebStory, Wheel, WheelRings, wheelGeometry
│   │                     Kept, not shown: TreeJourney, with CareerPath, WalkingLogo, JobStory, GardenTree, StatusLight
│   ├── navigation/       Navbar, useOldLinks
│   ├── contact/          ContactBar (the bottom bar), ConnectActions (its four buttons)
│   ├── projects/         ProjectsSection, EngineeringProjectCard, ProjectCard (its layout)
│   ├── videos/           VideosSection, VideoCard, useShelf (the arrows)
│   └── skills/           SkillsOrbit (kept, not shown), orbitGeometry, ringSkills (shared with the wheel), skillIcons, categoryStyle, SkillsTree (kept, not shown), searchSkills
├── components/           Section, Steps (dream it, build it, modernize it), TabList, ThemeSwitcher, MyLogo
├── context/              ThemeContext
├── hooks/                useActiveSection, useCurrentYear, useOnScreen, useMediaQuery, useScreen (phone or wide), useThemeSwitcher
├── data/                 sections.ts, portfolio.ts (jobs), profile.ts (headline, steps, contact links, education, certifications), projects.ts, skills.ts
├── lib/                  youtube.ts (video list), theme.ts, contrast.ts (used by the color test)
├── styles/               globals.css
└── test/                 test helpers
```

---

## Styling

| Decision | Choice |
|---|---|
| Components | CSS Modules, camelCase names. `MyLogo.css` is the one global stylesheet beside `globals.css` |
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

- **Section links on phones:** three icon links in the top bar, each named by its `aria-label`.
- **Journey:** play, every company and every skill are buttons. Escape clears the search while Journey is in view, but not from the top bar.
- **Skill search:** it is in the top bar, before the theme buttons. Escape clears it, and Enter puts a phone's keyboard away.
- **Journey on phones:** play and every company are buttons. A company has `aria-expanded`, and a closed row is `inert`.
- **Wheel:** Tab reaches every company, then one skill, then the pause button. The arrow keys, Home and End move between skills. Focusing a company shows it, and Enter picks it. Enter on a skill searches it. Escape clears the search or the pick.
- **Bottom bar:** its buttons come last in the Tab order, after Videos.
- **Videos:** every card is a link, and the shelf scrolls to the one with focus. The arrow buttons use `aria-disabled` at each end, so they keep the focus.
- **Engineering cards:** Details is a button that opens and closes the rest of the card.

---

## One scrolling page

- The sections are About, Journey, Projects and Videos. `/companies` and `/skills` redirect permanently to Journey, `/projects` to Projects and `/contact` to About (`next.config.ts`). The server never sees a hash, so in the browser `useOldLinks` sends `/#home` and `/#contact` to About, and `/#experience` and `/#skills` to Journey. On phones all of them reach the same screen, at the top of the page. From 768px it also sends `/#about`, `/#home` and `/#contact` to Journey, because there is no About, and the SV logo links there. No menu links to About (`LINKED_SECTIONS`).
- `Section` gives every section after About the same heading style, width (`--content-width`) and spacing. The only `h1` is the name, in About on phones and in Journey from 768px. `continuesOnPhones` drops the heading and the snap point on phones, and sends the section's link to the top of the page.
- **Snapping** is in `globals.css`: `mandatory` from 768px and `proximity` on phones. Smooth scrolling is off for reduced motion.
- **Height:** from 768px each section is at least the height between the two bars (`--bar-height` and `--connect-height`). The page is the only thing that scrolls. A section taller than the window grows, so nothing is cut off.
- **Menu links** are plain `/#id` links, so the browser handles the URL, Back and Forward. `useActiveSection` highlights the section 40% of the way down the window. Scrolling by hand moves the highlight but does not change the URL.
- Layout is in media queries. `useMediaQuery` returns false on the server, so keep it for behavior.
- **Two layouts:** Journey has one for phones and one from 768px. The server HTML holds both and CSS shows one, so nothing jumps. After loading, `useScreen` drops the other. Keep its width in step with the media queries.
- **`fillsScreen`** on `Section` drops the heading and padding from 768px, where Journey is a whole screen with the `h1`. It uses `dvh`, so it follows a tablet browser's bars.

---

## Journey section on phones

About and Journey are one screen up to 767px: the name, headline and steps from `AboutSection`, then `PhoneJourney`. Journey is highlighted while About is in view.

- **State:** `JourneyContext` has the search, play and `stopJobId`, the company he stopped at. A search doesn't change it, and `flyTo` keeps the search. `PhoneJourney` knows if his row is closed.
- **Play** is above the tube, in the space the last step in `steps.module.css` leaves on its left (76px). Move both together.
- **The flight** (`useFlight`): an open row closes (0.2s), he flies (0.75s) and the new row opens. Choosing another company on the way changes course. The styles get the times from `PhoneJourney`.
- **His place** comes from the row number alone. Closed rows are all `--row` high, and only his own row opens, so nothing is measured. Don't let a closed row change height.
- **`--row`** shares out the height the bars and the intro leave. All seven rows fit closed at 390x844. If you add a job or text above the list, change the 7 or the 392px.
- **He is the drawing from About,** shown through `<use href="#character">`. About keeps it in the page on phones, hidden with no size. Don't use `display: none` there.
- **The 0s and 1s** are written by CSS, so they are never read as text, and show only while he flies.
- **`keepInView`** scrolls only after the visitor does something. It uses the final size of the row and html's scroll padding, so the bottom bar never covers the last branch.
- **Branches** show every skill and mark the ones used at that company, without fading the others. They leave out group names such as Models, like the orbit. A company with no linked skills shows its role only.
- **Job bullets** are in the server HTML but not on the phone screen.
- **Reduced motion:** no flight, portal, streaks, bob or growth. Rows open at once.

## Journey section on tablets and web

From 768px, Journey is the first screen: the wheel, my name and title, the three steps along the wheel, and the story of a company. `AboutSection` stays in the page with nothing but the drawing, hidden, because the wheel and the Portfolio card show it through `<use href="#character">`. Don't use `display: none` there.

- **Two arrangements,** in `webJourney.module.css`. **Side by side** is for 1280px and wider, and for 1100x704 and larger: the wheel on the left, the steps at its upper right, and the name and story on the right. **One under the other** is for everything else: the name, the steps over the wheel, the wheel and the story.
- **The wheel's size** comes from the height the two bars leave (`dvh`), less `--around`, which is everything else in the column. Change `--around` if the longest story or the text above the wheel changes. It is never under 600px, because its names would be under 11px, so smaller windows scroll. 834x1110 fits one screen and 1024x690 scrolls.
- **The steps** (`components/Steps.tsx`) follow the circle with `shape-outside`: an invisible float has the shape of the wheel plus 13px, so the browser starts each line where the circle leaves room. The circle includes the category names, because they turn past every step. Both arrangements are in the page and CSS shows one. They don't turn. On phones they are stairs under the headline.
- **The story** (`WebStory`) is a column, or a row with the bullets on the right where it has 700px (a container query).
- **Touch:** a tap on a company or skill does what a click does. A tap on empty space goes back to Humana. Taps on the turning skills and the story don't count as empty. The hint says "Tap a company" where nothing can hover. Hover styles are inside `@media (hover: hover)`, or they would stay after a tap. A company is a 54px target or larger. A skill's target is as long as its band but only about 16px wide, because its neighbors are that close.
- **What it shows:** `WebJourney` decides, and only one thing is lit at a time. A search comes first, then the company or skill under the pointer, the one with keyboard focus, and at rest the last company opened (`stopJobId`), which is Humana at first. A skill shows the same as a search for it. The search, the last company and play are in `JourneyContext`, like everywhere else.
- **Companies without skills** (TCS, Tampa1 and ManTech) show their story and leave the wheel as it is. `litJobId` is the last company opened that has skills. `aria-pressed` marks the last one opened, lit or not.
- **Search:** `summarize(view, true)` differs from the other layout in three ways. A group name stands for the skills in it, because the wheel has no groups. A whole category name matches everything in the category. No match says "No matching skill yet". The result shows where the story does. Up to 1279px it also shows below the search box while that has the focus, because a tablet's keyboard can cover the story.
- **Places** are in `wheelGeometry.ts`, in units, with no DOM access. The wires are the orbit's lines (`curledLine`) at `FIGURE_SCALE`. Tests check that they never cross.
- **Two sizes:** names must be 11px or larger. In a window up to 834px high or 1299px wide, `COMPACT` makes everything inside the names 10% smaller, so that larger names fit. The query is in `wheelGeometry.ts` and `wheel.module.css`, and `--inner` matches `inner`. Change them together.
- **Sizes checked** in light or dark: 1280x720 (names 11.3px), 1440x900, 1920x1080, 834x1110, 1180x750 and 1024x690 (11px), with every story. Skill names over about 16 letters have little room, so check a new one highlighted.
- **Turning:** once in three minutes (`SECONDS_PER_TURN` in `WheelRings.tsx`), the way SkillsOrbit does it: each frame moves the SVG elements directly, without a React render. Only the skills, bands, brackets and category names turn, and the skill logos are turned back to stay upright. Don't go slower than three minutes, because Chrome places letters only at certain fractions of a pixel, so slower names stick and jump. It waits during hover, keyboard focus and a search, and off screen, and resumes from the same angle. With reduced motion nothing turns, so there is no pause button.
- **Chips:** every skill logo sits in the same round chip on one circle, 16px at 1440x900 and 11px at 1280x720, the largest that fits there. Lit, the logo and its 1px ring are at full strength and the name is bold. Unlit, the logo is at 45% and the ring at 25%. Tests check that chips touch nothing. Measure a new company logo, because a wide one reaches further out.
- **Unlit names** are at 0.65, and 0.69 on a brightened band, the lowest that pass AA.
- **Names** on the left half and category names in the lower part are turned round, so none reads upside down.
- **The stories** share one grid cell, so it is always as high as the longest and nothing moves between them.
- **`isWhiteInDark`** in `data/portfolio.ts` turns a logo white in the dark theme. Only Teladoc has it. Goldman Sachs is a solid square because its file has no transparency.
- **The skills and wires** render in the browser only, like the orbit, to keep them out of the download.

## The tree (kept, not shown)

Tablets had this before the wheel: the career path, the open job's story and the skill tree. `TreeJourney` holds it, and `treeJourney.test.tsx` puts it in the wheel's place to test it. `JourneyProvider` in `layout.tsx` holds what it shows, so the top bar can search it too. There is one view at a time: the default, a job or a search. `summarize` in `journey.ts` turns that view into the search result, the highlights and the company the logo stands above.

- **Data:** jobs come from `experienceData` in `data/portfolio.ts`, and a job with no `to` date is the current one. Skills, how they nest and which jobs used them are in `data/skills.ts`. A skill marked `isGroup` is a heading in the tree and is left out of the orbit. TCS, Tampa1 and ManTech have no linked skills. Don't invent any.
- **Search:** an exact name matches one skill. Otherwise every skill and group name containing the text matches. Category names don't. The box is `SkillSearch`, in the top bar at every size. Typing scrolls to Journey if it isn't in view, and the result shows below the box while it has the focus. The 404 page hides it. On phones the placeholder is 12 or 13px, so that it fits beside the icon links from 360px.
- **Play** opens each job for four seconds and waits while Journey is off screen. Any other action stops it.
- **The logo** (`WalkingLogo`) is a second copy of the drawing, so it renders in the browser only. In the server HTML it would add about 54KB to the download.
- **Stories** are all in the server HTML, hidden until opened, so search engines can read every job.
- **The tree** (`GardenTree`) never fades a skill. Its lines, highlights and status lights follow the theme. A search sends a signal along the lines to the first match (`StatusLight.tsx`, which measures the drawn lines). `LATER_COLUMNS` sets which groups sit in its second and third columns.
- **`SkillsTree`** in `features/skills` is the earlier tree. It is kept on purpose, with its tests, but nothing renders it.

### Category colors

Each category has a light and a dark color in `globals.css`, `--cat-<id>--light` and `--cat-<id>--dark`. They do not follow the hue slider, so the categories stay distinct. `textContrast.test.ts` checks them on the page background at every hue.

---

## About section

- Phones only: the name, headline and steps, as the top of the Journey screen. The text is in `data/profile.ts`. From 768px only the hidden drawing is left of it.
- `EducationSection` shows education and certifications after Videos at every size.
- **`SkillsOrbit`** in `features/skills` was About's drawing on tablets. It is kept, with its tests, but nothing renders it. The wheel uses its lines and ring layout from `orbitGeometry.ts`, which has no DOM access. Its tests check that the lines to the category names never cross each other or the figure. `FADE_DEGREES` must stay at 10 or less, or they cross near the bottom.
- **Certification logos** are in `public/certs/`, on a white tile in both themes. Never redraw or recolor them. A certification with a `url` links to its public page.

## Bottom bar

- `ContactBar` is fixed to the bottom of the window and holds Copy email, Resume, LinkedIn and GitHub (`ConnectActions`). The address and links are in `data/profile.ts`. There is no contact form.
- **Small** everywhere, as a pill in a solid strip. **Open** at the end of the page, as a footer with "Open to new opportunities" and the copyright. Its year follows the visitor's clock (`useCurrentYear`), because the page is cached.
- **Heights:** `--connect-height` (small) and `--footer-height` (open) in `globals.css`. The bar fills exactly these, and the page always keeps `--footer-height` free at its end, so opening the bar never moves the page. That free space is a snap point, or phones would snap back to Videos and close the bar. Both include the iPhone safe area, which needs `viewportFit: 'cover'` in `layout.tsx`.
- If the browser blocks copying, the address is shown in the bar. Phones have no room beside the buttons, so there the bar grows by `--copy-message`.

---

## Projects section

- Text comes from `projectsData` in `data/projects.ts`. Each `engineering` entry has a problem, role, stack, design decision, repo link and live link.
- The Portfolio card has no image. It shows the character kept in About through `<use href="#character">`, so it follows the theme and accent color.
- The cards are short, and Details opens the rest. With the cards closed, the section fits one screen at 1280x720.
- The Nostalgia Cricket Card live link goes to `/card-builder` because its Players page could not load data on December 24, 2026. Point it at the home page once Supabase is restored.

---

## Videos section

- **Videos** come from one or more YouTube playlists, shown as one list, through `lib/youtube.ts`, which only runs on the server. It needs `YOUTUBE_API_KEY` and `YOUTUBE_PLAYLIST_ID`, in Vercel too. Never give the key a `NEXT_PUBLIC_` name.
- The video list is cached for an hour. If any playlist fails to refresh, the last list that loaded stays. The list in `data/projects.ts` shows when nothing has loaded, a variable is missing or the playlists have no usable videos.
- A YouTube title ends at its first hashtag. The title link covers the whole card. Descriptions are in the data but not shown.
- **The shelf** is one row of 9:16 cards that snap. On phones it shows one and a half cards, and from 768px two arrow buttons move it by whole cards. The card size comes from the window height, so the section fits one screen.
- **The AI tools** beside the heading are `videoTools` in `data/projects.ts`.
- YouTube's pictures of Shorts are widescreen with dimmed sides, so the card crops them to the middle.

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

## Future ideas

- Custom domain `sriramvoonna.dev`
- API for portfolio data, with React Query
- Resume builder that generates a PDF
- Separate UI toolkit, once a second app needs the same components
