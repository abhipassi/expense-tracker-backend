# Expense Tracker — Backend

Express + MongoDB REST API for the multi-user expense tracker (web app, PWA and Apple Shortcuts all hit this API).

## Commands

```bash
npm run dev          # starts with --watch
npm start             # production start
npm run seed:admin    # creates the first admin from ADMIN_EMAIL/ADMIN_PASSWORD in .env
npm test
npm run lint
```

## Setup

1. `cp .env.example .env` and fill in real values (generate `JWT_SECRET`/`CSRF_SECRET` with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
2. Make sure MongoDB is running locally (`mongod`) and `MONGODB_URI` points at it.
3. `npm install && npm run dev`
4. `npm run seed:admin` once, to create the first admin account.

## Docs

See `docs/PROGRESS.md` for current status. Further docs (`ARCHITECTURE.md`, `DATABASE.md`, `API_DOCUMENTATION.md`, etc.) are added as those areas are built.
