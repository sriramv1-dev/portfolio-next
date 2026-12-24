# Sriram Voonna: portfolio

My portfolio site: who I am, where I have worked, my skills and projects, and a contact form.

**Live site:** https://sriram-voonna-portfolio.vercel.app

## Pages

| Path | What it shows |
|---|---|
| `/` | Name, headline, summary, education and certifications |
| `/companies` | Work history timeline |
| `/skills` | Skills chart, with a different layout for desktop, tablet and phone |
| `/contact` | Email, LinkedIn, GitHub, resume PDF and a message form |
| `/projects` | Engineering projects, then videos |

Every page has a light and a dark theme and a slider that changes the accent color. The browser remembers both choices.

## Built with

Next.js 16 (App Router), React 19, TypeScript, CSS Modules and Sass, Framer Motion, D3 and EmailJS. Tests use Vitest and React Testing Library.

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
├── app/         pages, one folder per route, plus sitemap, robots and the share image
├── features/    navigation, home, about and project components
├── components/  theme switchers, logo, icons and page transition
├── data/        text for Home, Companies and Projects
├── lib/         theme script, contrast helper and tablet skills data
├── context/     theme state
├── hooks/       screen size and theme switcher hooks
├── styles/      global styles and color variables
└── types/       shared types
```

[HANDOVER.md](HANDOVER.md) covers the design decisions, the rules to follow and the open tickets.

## Deployment

GitHub Actions runs lint, type check, tests and build on every pull request. Vercel deploys `main` after each merge.
