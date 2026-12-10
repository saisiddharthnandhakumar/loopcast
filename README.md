# Loopcast: content distribution engine (hackathon build, in progress)

Turns one piece of B2B content into channel-native posts, gets each one approved, schedules them, tracks leads per channel and recommends the next move.

- `company.md`, `icp.md`, `engine-prompt.md`: brand, audience and engine rules (sources of truth)
- `PLAN.md`: screen map, flow, data model and design direction
- `loopcast/`: the app (Next.js + Neon Postgres + Drizzle)

**Status:** Steps 1–5 done (brief, channel strategy, adapt and approve, schedule, track and recommend). Polish is next.
**Honesty labels:** generation is a mock provider behind one `generate()` function. Publishing will be simulated, and demo metrics labelled "Sample data".

**Live demo:** https://loopcast-alpha.vercel.app (Vercel, production; same Neon database)

## Run it

```bash
cd loopcast
cp .env.example .env.local   # add your Neon DATABASE_URL
npm install
npm run db:migrate
npm run dev
```

Open http://localhost:3000. Click "Use the sample article", then "Read it and plan channels".
