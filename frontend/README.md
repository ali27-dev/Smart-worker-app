# Smart Worker — Frontend

The React client for Smart Worker. Built with Vite, styled with Tailwind CSS v4, and structured around two distinct layouts — a public sidebar for browsing, and a dashboard sidebar for authenticated worker/employer views.

## Tech stack

- **Framework:** React (Vite)
- **Routing:** React Router
- **Styling:** Tailwind CSS v4 (config lives in `src/index.css` via `@theme`, not a JS config file)
- **HTTP client:** Axios
- **Fonts:** Barlow Semi Condensed (headings), Inter (body), JetBrains Mono (data/scores)

## Getting started

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173` by default.

## Environment variables

Create `frontend/.env.local`:

VITE_API_URL=http://localhost:5001/api

Point this at your deployed backend URL in production (set via your hosting provider's dashboard, not committed to the repo).

## Folder structure

frontend/
├── public/ → static assets, favicons, manifest
├── src/
│ ├── api/ → Axios instance with auth interceptor
│ ├── components/ → shared UI (sidebars, layouts, JobCard, etc.)
│ ├── context/ → AuthContext (JWT + user state)
│ ├── pages/ → route-level views
│ ├── utils/ → currency formatting, grade styling
│ ├── index.css → Tailwind v4 theme + global styles
│ └── App.jsx → route definitions
└── index.html

## Design system

The visual language is dark, high-contrast, and built around a warm orange accent with ambient glow backgrounds on auth screens. Key reusable pieces, all defined in `src/index.css`:

- `.card` — standard content card
- `.ticket-card` — job/application rows with a colored left border indicating status
- `.grade-stamp` — the rotated circular badge used for match grades (A+, B, C, etc.)
- `.btn-primary` / `.btn-ghost` — button variants

Colors, fonts, and spacing tokens are declared in the `@theme` block at the top of `index.css` — Tailwind v4 doesn't use a `tailwind.config.js` for this, so that file is the single source of truth for the design system.

## Layouts

The app has two distinct shells:

- **`PublicLayout`** — sidebar + footer, used for Home and Browse Jobs (unauthenticated-friendly pages)
- **`DashboardLayout`** — sidebar with role-aware navigation, used for all authenticated worker/employer pages

Login and Register are standalone, centered card screens with no sidebar.

## Deployment

Deployed on Vercel. Root directory set to `frontend`, build command `npm run build`, output directory `dist`. A `vercel.json` rewrite rule handles client-side routing so refreshing on a nested route (e.g. `/jobs/abc123`) doesn't 404 at the host level.

`VITE_API_URL` must be set in Vercel's environment variables and the project redeployed after any change — Vite bakes env vars into the build at build time, not runtime.
