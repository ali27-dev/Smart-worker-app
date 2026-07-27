# Smart Worker — Backend

The Express + MongoDB API powering Smart Worker. Handles authentication, job listings, the matching engine, applications, and profile management.

## Tech stack

- **Runtime:** Node.js (ES modules)
- **Framework:** Express
- **Database:** MongoDB via Mongoose
- **Auth:** JWT (`jsonwebtoken`), password hashing with `bcryptjs`
- **Dev tooling:** Nodemon

## Getting started

```bash
npm install
```

Create a `.env` file in this folder (see below), then run:

```bash
npm run dev      # starts with nodemon, auto-restarts on file changes
npm start        # production start, no auto-restart
npm run seed     # populates the database with demo employers, workers, and jobs
```

The server runs on `http://localhost:5001` by default (or whatever `PORT` you set).

## Environment variables

Create `backend/.env`:

PORT=5001
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=a_long_random_secret_string
JWT_EXPIRES_IN=1d
JWT_REMEMBER_EXPIRES_IN=7d

Generate a strong `JWT_SECRET` rather than typing one by hand:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Never commit `.env`.** It's already covered by the root `.gitignore`.

## Folder structure

backend/
├── config/ → database connection
├── controllers/ → route handler logic
├── middleware/ → auth guards (JWT verification, role checks)
├── models/ → Mongoose schemas (User, Job, Application, profiles)
├── routes/ → Express route definitions
├── utils/ → validators, matching engine, currency mapping
├── seed.js → demo data generator
└── server.js → app entry point

## API overview

All routes are prefixed with `/api`.

| Route           | Purpose                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `/auth`         | Register, login, logout, current user                                    |
| `/jobs`         | Job CRUD, search, filtering, pagination                                  |
| `/match`        | Matching engine — recommended jobs, reverse worker search, profile score |
| `/applications` | Apply, withdraw, review, status updates                                  |
| `/profile`      | Worker and employer profile editing                                      |

`/health` returns a simple status check, useful for confirming the server is live after deployment.

## The matching engine

Lives in `utils/matcher.js`. Scores every worker–job pair across six weighted dimensions:

| Dimension       | Weight |
| --------------- | ------ |
| Skills          | 35%    |
| Location        | 25%    |
| Experience      | 20%    |
| Job type        | 10%    |
| Salary fit      | 7%     |
| Listing recency | 3%     |

Returns both a numeric score (0–100, graded A+ through F) and plain-English reasons for the score — used to power the "Why this match?" breakdowns in the UI.

## Deployment

Deployed on Render. Root directory is set to `backend`, build command `npm install`, start command `npm start`. Environment variables are configured directly in the Render dashboard (not committed anywhere).

CORS is configured to allow `localhost` (any port, for local dev) and `*.vercel.app` origins — see the `allowedOrigins` array in `server.js` if you need to adjust this.
