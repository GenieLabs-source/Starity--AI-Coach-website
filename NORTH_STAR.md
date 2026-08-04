# North Star — Starity V2

## What We're Building

A **section-safe AI website builder** where users describe what they want on their site, and Claude builds it section by section — without ever breaking what was already built.

The core promise: **every prompt is additive or targeted. Nothing regresses.**

---

## The Problem We're Solving

When users prompt AI to build websites iteratively, the AI:
- Rewrites the entire page instead of editing one section
- Loses memory of earlier sections on the next prompt
- Destroys formatting, layout, or content that was already approved

---

## How We Solve It

### Architecture: Section Registry
The website is divided into **named, locked sections**. Each section has:
- A unique `id` (e.g. `hero`, `features`, `pricing`)
- Its current HTML/content snapshot (stored server-side)
- A `status`: `draft | approved | locked`
- A version history

When the user prompts Claude, we:
1. Parse intent → determine **which section** is being targeted
2. Pass Claude **only** that section's current content + the user's instruction
3. Claude returns a **diff/patch** for that section only
4. Apply the patch; all other sections remain untouched
5. Save the new snapshot to the registry

### UI Layers
1. **Left panel** — chat interface (prompt input, conversation history)
2. **Center panel** — live website preview (rendered iframe)
3. **Right panel** — section tree (list of all sections, lock/unlock, history)

### Context Strategy
- Each Claude call receives: system prompt + target section content + last 3 messages for that section
- Global context (brand colors, fonts, copy tone) is stored separately and injected into every call
- Claude is never sent the full page HTML — only the section being edited

---

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Next.js 14 (App Router) | Fast, SSR, good DX |
| Styling | Tailwind CSS | Utility-first, no bloat |
| AI | Claude Sonnet (latest) | Best instruction-following |
| State | Zustand | Lightweight, no boilerplate |
| Storage | SQLite (local dev) → Postgres (prod) | Simple schema for sections |
| ORM | Drizzle | Type-safe, minimal |
| API | Next.js Route Handlers | Co-located with frontend |

---

## Product Milestones

### M1 — Foundation (Week 1)
- [ ] Project scaffold (Next.js + Tailwind + Drizzle)
- [ ] Section registry data model
- [ ] Basic 3-panel layout
- [ ] Static section renderer (iframe preview)

### M2 — Claude Integration (Week 2)
- [ ] Chat interface connected to Claude API
- [ ] Intent parser: which section is the user targeting?
- [ ] Section-scoped prompt builder
- [ ] Apply AI response as section patch

### M3 — Context Safety (Week 2-3)
- [ ] Per-section conversation history
- [ ] Global context store (brand, tone)
- [ ] Lock/unlock sections
- [ ] Version history per section (last 10 snapshots)

### M4 — Polish (Week 3-4)
- [ ] Undo/redo
- [ ] Section drag-reorder
- [ ] Export full site as HTML
- [ ] Mobile preview toggle

---

## Success Criteria

- User can build a 5-section landing page across 20+ prompts with zero regressions
- Switching sections mid-conversation never corrupts another section
- Locking a section makes it immune to all AI edits
- Export produces clean, self-contained HTML

---

## What We Are NOT Building

- A general-purpose website host (no deploy pipeline in V2)
- Multi-user / team collaboration (V3 concern)
- Visual drag-and-drop editor (AI-first, not WYSIWYG)
- Support for React/Vue components in output (plain HTML/CSS/JS only for now)
