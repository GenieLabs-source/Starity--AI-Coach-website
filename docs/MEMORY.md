# Project Memory

Persistent facts about this project that every session should load before doing any work. Read this file at the start of every conversation.

---

## Product Identity

- **Project name**: Starity V2
- **What it is**: Section-safe AI website builder — users prompt Claude to build/edit website sections; no section ever regresses
- **Core constraint**: Claude only ever edits ONE section per prompt; locked sections are untouchable

## Architecture Decisions (Final)

| Decision | Choice | Reason |
|----------|--------|--------|
| Framework | Next.js 14 App Router | SSR + co-located route handlers |
| Styling | Tailwind CSS | No custom CSS overhead |
| AI model | Claude Sonnet (latest) | Best instruction-following for structured output |
| State | Zustand | Lightweight, no Provider boilerplate |
| DB (dev) | SQLite via Drizzle | Zero setup locally |
| DB (prod) | Postgres via Drizzle | Same schema, swap driver |
| AI output format | Full HTML per section | Simpler than JSON patch; sections are small |

## Data Model Summary

```
pages
  id, title, created_at

sections
  id, page_id, name (slug), display_name, status (draft|approved|locked)
  html_snapshot (current HTML), order, created_at, updated_at

section_history
  id, section_id, html_snapshot, prompt_used, created_at

section_conversations
  id, section_id, role (user|assistant), content, created_at

global_context
  id, page_id, key, value  -- brand_color, font, tone, etc.
```

## Claude Prompt Architecture

Every call to Claude for a section edit includes:
1. **System**: role definition + anti-regression rules + mistake log rules
2. **Global context**: brand/tone from `global_context` table
3. **Section context**: current `html_snapshot` for the target section
4. **Conversation history**: last 3 exchanges for that section only
5. **User message**: the current prompt

Claude returns: raw HTML for the section (nothing else).

## Key File Locations

| File | Purpose |
|------|---------|
| `NORTH_STAR.md` | Vision, milestones, success criteria |
| `docs/TASKS.md` | All tasks with T-numbers, milestone grouping |
| `docs/PENDING.md` | Blocked items and open decisions |
| `docs/DEV_LOG.md` | Chronological build journal |
| `docs/MISTAKE_LOG.md` | Regressions and derived prevention rules |
| `docs/MEMORY.md` | This file — load first every session |

## Open Decisions (Needs @gitesh)

- **P001**: Full HTML vs JSON patch output — tentatively full HTML, needs confirmation
- **P002**: Multi-section prompts — tentatively reject + ask user to target one section
- **P003**: Auth in V2 — tentatively skip (local only)

## Session Handoff Notes

_Updated at end of each session:_

**Last session**: 2026-07-31 — SEO overhaul, video replaced, S5 removed, em dashes removed
**Next session should start with**: Continue section-by-section editing. All SEO in place. Video confirmed and working.

## Landing Page Context (NEW — 2026-07-28)

The primary deliverable for V2 is now the **Starity AI Career Coach landing page** — not just the section-safe builder UI. Full spec is in `docs/LANDING_PAGE_SPEC.md`.

Key facts to carry into every session:
- 8 sections after S5 removal: S0 Nav, S1 Hero, S2 Stuck, S3 Career DNA, S4 How It Works, S6 What You Get, S7 Split, S8 Transform + Footer
- Hero video replaced with V2 (hero.mp4, 6.9MB) on 2026-07-31
- Global CSS (design tokens, fonts, buttons, motion) must be built first as a shared foundation
- DNA canvas drawing logic (S3) is a shared utility — reuse in S6 + S8
- GSAP only from S4 downward; S1–S3 use pure rAF
- Section locking rule: never touch a section that is marked done
- The design spec HTML document itself is the source of truth for each section's prompt, not memory
