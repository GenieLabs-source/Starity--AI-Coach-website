# Task List

Tasks are ordered by priority within each milestone. Move completed tasks to DONE and add the date.

---

## 🔴 Active (In Progress)

_Nothing started yet._

---

## 🟡 Pending — Landing Page (Starity AI Career Coach)

> Build order is strict. Each section must be locked before the next begins.
> Full spec: `docs/LANDING_PAGE_SPEC.md`

- [ ] **LP000** Build Global CSS — design tokens (colors, fonts, spacing), button classes, motion easing, utility classes
- [ ] **LP001** S0 — Sticky Navigation (frosted glass, scroll-triggered slide-in)
- [ ] **LP002** S1 — Hero (scroll-scrubbed video, 480vh, 8 scroll phases) — **BLOCKED: waiting for video**
- [ ] **LP003** S2 — Stuck: Card Fan (5 cards, fan geometry, scroll exit)
- [ ] **LP004** S3 — Reveal: Career DNA (6 scenes, 10% headline → glass card → chips → canvas graph)
- [ ] **LP005** S4 — How It Works (5-step timeline, 5 panel mockups, click-to-switch)
- [x] **LP006** S5 — ~~Accountability~~ REMOVED per user request (2026-07-31)
- [ ] **LP007** S6 — What You Get (orbit diagram, 6 cards, SVG connectors, DNA canvas center)
- [ ] **LP008** S7 — Differentiation Split (3-column stagger reveal, morph center)
- [ ] **LP009** S8 — Transformation (before/after, DNA track, shake animation, canvas BG)
- [ ] **LP010** S9 — Final CTA + Footer (magnetic button, ripple, particle canvas)

---

## 🟡 Pending — M1: Foundation

- [ ] **T001** Initialize Next.js 14 project with TypeScript and Tailwind CSS
- [ ] **T002** Set up Drizzle ORM with SQLite for local dev
- [ ] **T003** Define `sections` table schema (id, page_id, name, status, html_snapshot, order, created_at, updated_at)
- [ ] **T004** Define `section_history` table (id, section_id, html_snapshot, prompt_used, created_at)
- [ ] **T005** Define `global_context` table (id, page_id, key, value) — brand colors, fonts, tone
- [ ] **T006** Build 3-panel layout component (chat | preview | section-tree)
- [ ] **T007** Build static section renderer inside iframe sandbox
- [ ] **T008** Seed DB with a starter page (3 empty sections: hero, features, cta)

## 🟡 Pending — M2: Claude Integration

- [ ] **T009** Create `/api/chat` route handler — receives prompt + section_id, returns patched HTML
- [ ] **T010** Build intent parser prompt — determines target section from user message
- [ ] **T011** Build section-scoped prompt builder — assembles system + section HTML + user message
- [ ] **T012** Wire chat panel to `/api/chat`, display streaming response
- [ ] **T013** Apply AI patch: replace section HTML in DB, re-render preview
- [ ] **T014** Show diff highlight in preview when section updates

## 🟡 Pending — M3: Context Safety

- [ ] **T015** Per-section conversation history (last 3 exchanges stored in DB)
- [ ] **T016** Global context injection into every Claude call
- [ ] **T017** Lock/unlock toggle per section in section-tree panel
- [ ] **T018** Block AI edits on locked sections (API-level enforcement)
- [ ] **T019** Version history drawer — list past snapshots, restore button

## 🟡 Pending — M4: Polish

- [ ] **T020** Undo/redo (walk section_history)
- [ ] **T021** Drag-reorder sections in section-tree
- [ ] **T022** Export full page as self-contained HTML file
- [ ] **T023** Mobile preview toggle (375px iframe width)

---

## ✅ Done

| Task | Description | Completed |
|------|-------------|-----------|
| SEO | Full SEO head (meta, OG, Twitter, JSON-LD) + keyword copy refinement | 2026-07-31 |
| VIDEO | Hero video replaced with V2 (hero.mp4) | 2026-07-31 |
| LP006 | S5 Accountability removed entirely | 2026-07-31 |
| COPY | All em dashes removed from visible text | 2026-07-31 |
| STRUCTURE | Organized the existing static site into HTML pages and CSS, JavaScript, image, and video asset folders without adding a build system | 2026-08-04 |
