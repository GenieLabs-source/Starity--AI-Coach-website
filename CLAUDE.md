# CLAUDE.md — Starity V2

## Read First, Every Session

Before doing any work, read `docs/MEMORY.md`. It has the architecture decisions, data model, file map, and what the last session left off at.

---

## Project Overview

Section-safe AI website builder. Users prompt Claude to build/edit website sections. The system guarantees no section ever regresses when editing another.

See `NORTH_STAR.md` for full vision and milestones.

---

## Anti-Regression Rules (Critical)

These apply whenever you are editing code in this project:

1. **Never rewrite a file wholesale** unless the task explicitly says "replace entire file."
2. **One section = one API call.** Never let a single Claude response touch more than one section's HTML.
3. **Check `docs/MISTAKE_LOG.md`** before implementing any AI prompt logic — previous regressions have derived rules there.
4. **After any edit to `src/`**, verify the other sections in the preview are unchanged before marking the task done.

---

## Task Tracking

- All tasks are in `docs/TASKS.md` with T-numbers (T001, T002, …)
- Move tasks to Done with a date when completed
- Log every meaningful decision in `docs/DEV_LOG.md`
- If you break something or cause a regression, log it in `docs/MISTAKE_LOG.md` immediately

---

## Tech Stack

- **Next.js 14** App Router — `src/app/`
- **Tailwind CSS** — no custom CSS unless unavoidable
- **Drizzle ORM** — schema in `src/db/schema.ts`
- **SQLite** (dev) — `local.db` at root (gitignored)
- **Zustand** — stores in `src/store/`
- **Claude API** — route handler at `src/app/api/chat/route.ts`

---

## Do Not

- Do not add auth (deferred to V3)
- Do not add multi-user features
- Do not output React components from AI — output plain HTML only
- Do not deploy anywhere (local-only in V2)
