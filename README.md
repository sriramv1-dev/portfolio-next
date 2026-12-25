# Sriram Voonna: portfolio

My portfolio site: who I am, where I have worked, my skills and projects, and a contact form.

**Live site:** https://sriram-voonna-portfolio.vercel.app

## Sections

The site is one scrolling page.

| Link | What it shows |
|---|---|
| `/#home` | Name, headline, summary, education and certifications |
| `/#experience` | Work history, one job at a time on tablet and desktop |
| `/#skills` | Skills as a tree, or in orbit around the logo on tablet and desktop, with search |
| `/#projects` | Engineering projects and videos, in two tabs |
| `/#contact` | Email, LinkedIn, GitHub, resume PDF and a message form |

The old addresses `/companies`, `/skills`, `/projects` and `/contact` redirect to their sections.

The site has a light and a dark theme and a slider that changes the accent color. The browser remembers both choices.

## Built with

Next.js 16 (App Router), React 19, TypeScript, CSS Modules and Sass, Framer Motion and EmailJS. Tests use Vitest and React Testing Library.

## Run it locally

You need the Node.js version in `.nvmrc` (24).

```bash
nvm use
npm install
npm run dev
```

Then open http://localhost:3000.

The contact form needs EmailJS keys. Without them the rest of the site still works. Put them in `.env.local`:

```
NEXT_PUBLIC_EMAILJS_PUBLIC_API_KEY=
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
```

The Videos tab reads YouTube playlists when these two are set. Otherwise it shows the list in `src/data/projects.ts`. For several playlists, put a comma between the ids. Each one has to be public or unlisted.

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
├── components/  section layout, tabs, theme switcher, logo and footer
├── data/        section list and site text
├── lib/         YouTube video list, theme script and contrast helper
├── context/     theme state
├── hooks/       screen size, on-screen and theme switcher hooks
├── styles/      global styles and color variables
└── types/       shared types
```

[HANDOVER.md](HANDOVER.md) covers the design decisions, the rules to follow and the open tickets.

## Deployment

GitHub Actions runs lint, type check, tests and build on every pull request. Vercel deploys `main` after each merge.
