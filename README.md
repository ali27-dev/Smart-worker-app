# Smart Worker

A job-matching platform that connects skilled workers with employers, built on an intelligent scoring engine that weighs skills, location, experience, job type, salary fit, and listing recency to surface the best matches for both sides.

This project started as a Flask + vanilla JS prototype and was rebuilt from the ground up as a full MERN stack application — same matching logic, same business rules, rewritten natively in JavaScript across the stack.

**Live app:** [smart-worker-app.vercel.app](https://smart-worker-app.vercel.app)
**API:** [smart-worker-app.onrender.com](https://smart-worker-app.onrender.com)

---

## What it does

- **Workers** create a profile (skills, experience, location, salary expectations), browse and search job listings, and get a personalized "Recommended for You" feed ranked by match score.
- **Employers** post jobs, manage applicants through a status pipeline (pending → reviewed → shortlisted → hired/rejected), and can run a reverse search to find the best-matching workers for any of their open roles.
- **The matching engine** scores every worker–job pair across six weighted dimensions and returns a plain-English explanation of _why_ it's a good (or weak) match — not just a number.
- **Currency-aware**: job salaries are automatically priced in the employer's local currency based on their registered country.

## Project structure

smart-worker-app-with-mern/
├── backend/ → Express + MongoDB API
├── frontend/ → React + Vite client
└── README.md → you are here

Each folder has its own README with setup instructions specific to that part of the stack.

## Tech stack

| Layer      | Technology                                        |
| ---------- | ------------------------------------------------- |
| Frontend   | React, Vite, React Router, Tailwind CSS v4, Axios |
| Backend    | Node.js, Express, MongoDB (Mongoose), JWT auth    |
| Database   | MongoDB Atlas                                     |
| Deployment | Vercel (frontend) · Render (backend)              |

## Quick start (running the whole app locally)

You'll need both the backend and frontend running at the same time, in two terminals.

```bash
# Terminal 1 — backend
cd backend
npm install
npm run dev

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173` (or whatever port Vite reports).

See `backend/README.md` and `frontend/README.md` for environment variable setup — the app won't run without a MongoDB connection string and a few other values configured first.

## Core features

- JWT-based authentication with role-based access (worker / employer)
- Full job CRUD with search, filtering, and pagination
- Six-dimension weighted matching engine with human-readable explanations
- Applications pipeline (apply, withdraw, review, status tracking)
- Editable profiles for both roles, including a profile-completeness score for workers
- Country-based currency detection for job salaries

## Status

This is an active freelance/portfolio project, developed feature-by-feature with ongoing polish. Known open items:

- Cross-currency salary matching (a worker's expected salary and a job's listed salary aren't currently converted between currencies before comparison)
- Rate limiting on auth endpoints

## Author

Built by **Hamad Iqbal** — full-stack MERN developer.
