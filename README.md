# CloudWise
Student: ______  Roll number: ______  Problem: 2
Summary: Explains which cloud model fits a workload and what it costs.

## System parameters
All prices, 70% target, minimum 1 instance and 720-hour month: `lib/config.ts`. Scale-up delay (1 hour): `simulate` in `lib/engine.ts`.

Assumptions (check against the official statement):
- On-demand IaaS and PaaS bill available instances; scale-down is immediate.
- An SLA breach is an hour with fewer instances than the 70% target needs.
- Reserved and on-premise are sized for peak. Extra on-premise servers each cost the full amount.
- SaaS and on-premise add no separate storage or transfer charge.

## Architecture
Browser (React) → Next.js API routes → engine (`lib/`) and Neon PostgreSQL.

## Proof of zero cost
Vercel Hobby, Neon Free, GitHub. Confirm no card was entered: ______

## Scaling to 800 users
Vercel runs more function instances as requests rise. Database limits are the likely first constraint; load test before claiming a figure.

## Setup (PowerShell)
    npm install
    Copy-Item .env.example .env.local   # fill in values
    # run db/schema.sql in the Neon SQL Editor
    npm test
    npm run dev
Deploy: push to a public GitHub repo, import it in Vercel, add DATABASE_URL and ROLL_NUMBER, deploy.

API: POST /api/estimate, GET /api/health, POST and GET /api/scenarios. Page: /scenario/{id}

Example body: {"name":"ERP","users":2000,"avgRps":40,"peakRps":250,"storageGB":100,"transferGB":200}

## Links
Live: ______  Health: ______  Repo: ______  Video: ______

## Declaration
Individual work within the 48 hours. AI tools used: Claude (Anthropic) generated the initial code.
