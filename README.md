# Sriram Voonna: portfolio

My portfolio site: who I am, where I have worked, my skills and projects, and how to reach me.

**Live site:** https://sriram-voonna-portfolio.vercel.app

## Sections

The site is one scrolling page.

| Link | What it shows |
|---|---|
| `/#about` | On phones, the top of the first screen: name, headline and how I work in three steps. From 768px wide it leads to `/#journey` |
| `/#journey` | The first screen: a slowly turning wheel of every skill around the companies, with my name, the three steps along its edge and the story of the company you point at or tap. On phones, a character flies past the companies and skills branch out where he lands |
| `/#projects` | Engineering projects |
| `/#videos` | Videos, in one row that scrolls sideways |

On phones `/#about` leads to the same screen as `/#journey`. Education and certifications come after Videos.

A bar at the bottom of the window has the contact links.

The top bar has a skill search, which marks where each skill was used.

The old addresses `/companies`, `/skills` and `/projects` redirect to their sections. `/contact`, `/#contact` and `/#home` lead to the first screen.

The site has a light and a dark theme and a slider that changes the accent color. The browser remembers both choices.

## Built with

Next.js 16 (App Router), React 19, TypeScript and CSS Modules. Tests use Vitest and React Testing Library.

## Run it locally

You need the Node.js version in `.nvmrc` (24).

```bash
nvm use
npm install
npm run dev
```

Then open http://localhost:3000.

The Videos section reads YouTube playlists when these two are set in `.env.local`. Otherwise it shows the list in `src/data/projects.ts`. For several playlists, put a comma between the ids. Each one has to be public or unlisted.

```
YOUTUBE_API_KEY=
YOUTUBE_PLAYLIST_ID=
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds for production |
| `npm start` | Serves the production build |
| `npm run lint` | Runs ESLint and fails on any warning |
| `npm run typecheck` | Generates route types, then runs TypeScript |
| `npm test` | Runs the tests once |

## Where things are

```
src/
├── app/         the page and its layout, plus sitemap, robots and the share image
├── features/    navigation, and one folder per section
├── components/  section layout, tabs, contact actions, theme switcher and the drawing
├── data/        section list and site text
├── lib/         YouTube video list, theme script and contrast helper
├── context/     theme state
├── hooks/       phone, on-screen and theme switcher hooks
├── styles/      global styles and color variables
└── test/        test helpers
```

[HANDOVER.md](HANDOVER.md) covers the design decisions, the rules to follow and the open tickets.

## Deployment

GitHub Actions runs lint, type check, tests and build on every pull request. Vercel deploys `main` after each merge.
