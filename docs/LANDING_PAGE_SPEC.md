# Landing Page — Full Design Specification

> **Status**: Spec received. Video pending. Do NOT start building until video is confirmed.
> **Source**: Design prompt guide shared 2026-07-28.

---

## Overview

| Property | Value |
|----------|-------|
| Product | Starity — AI Career Coach |
| Total sections | 10 (S0–S9) |
| Scroll runway | ~600vh total |
| Tech | Vanilla JS + GSAP + custom rAF |
| Theme | Crimson × Dark (#C6093F × #1A050D) |
| Video | `/Users/aaic/Downloads/AI Career Coach_Hero.mp4` — **PENDING** |

---

## Global Design System

### Color Palette
| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#C6093F` | All CTAs, accents, highlights |
| Crimson Bright | `#E8153F` | Hover states, italic em tags |
| Dark | `#1A050D` | Hero BG, dark sections, footer |
| Neutral BG | `#F9F6F7` | Light sections (S4, S7) |
| Dark Ink | `#F9F1F3` | Text on dark backgrounds |
| Dark Ink Muted | `rgba(249,241,243,.62)` | Subheadings on dark |
| Tertiary/Green | `#006455` | Accent (minimal use) |
| Teal | `#33C9AC` | Accent (minimal use) |

### Typography
| Font | Weight | Usage |
|------|--------|-------|
| Playfair Display | 700–900 | All display headings, hero copy |
| Manrope | 400–700 | Body, UI, labels, descriptions |
| JetBrains Mono | 400–500 | Metadata, eyebrows, code-style labels |

### Motion System
- **Core easing**: `cubic-bezier(.16,1,.3,1)` (spring feel) on all transitions
- **Scroll scrub**: smoothstep + lerp factor **0.22** per rAF tick
- **Reduced motion**: all scroll-driven animations collapse to static states
- **Scroll engine**: pure rAF listener for hero/S2/S3 — GSAP only for S4+

### Button Classes
| Class | Style |
|-------|-------|
| `.btn-primary` | Crimson pill, `box-shadow 0 8px 24px rgba(198,9,63,.35)`, `translateY(-2px)` hover |
| `.btn-nav-cta` | Compact pill, no shadow, `translateY(-1px)` hover |
| `.btn-magnetic` | Final CTA, oversized, ripple click effect |

---

## Sections

### S0 — Sticky Navigation
- Invisible on load (`opacity:0`, `translateY(-14px)`, `pointer-events:none`)
- Slides in after hero fully scrolled past
- Frosted glass: `rgba(249,246,247,0.82)` + `backdrop-filter:blur(14px)`
- Left: "Starity" — Playfair Display 700 19px
- Right: "Start Free Session" — crimson pill CTA
- Transition: `0.5s cubic-bezier(.16,1,.3,1)`

---

### S1 — Hero: Scroll-Scrubbed Video
- **Height**: 480vh scroll runway
- **Sticky pin**: 100vh, `overflow:hidden`, `background:#000`
- **Video**: Full-bleed, `object-fit:cover` — scrubbed via `currentTime` as user scrolls
  - Loaded as blob via `fetch()` for seekable frames
  - iOS Safari prime: `video.play()` → immediate `pause()`
  - Rate-limited: max 14 seeks/second (70ms interval), skip if delta < 0.05s
- **Scroll phases** (0→1 progress):
  | Progress | What happens |
  |----------|-------------|
  | 0.00–0.05 | Scroll hint fades out |
  | 0.00–0.54 | Video scrubs |
  | 0.46–0.66 | Dark overlay `#1A050D` fades in |
  | 0.58–0.68 | Line 1: "You've Been Applying for Jobs." fades + rises |
  | 0.64–0.73 | Line 2: "But…" (italic muted rose `#9A6070`) |
  | 0.70–0.80 | Line 3: "Has Anyone Ever Understood YOU?" (YOU? in crimson italic) |
  | 0.78–0.87 | Subheading fades in |
  | 0.85–0.95 | CTA buttons fade in |
- **Typography**: Playfair Display 800, `clamp(34px,6.2vw,78px)`, `letter-spacing:-0.035em`
- **Scroll hint**: animated mouse outline (24×38px), floating dot inside, "SCROLL TO BEGIN"
- **CTA**: `padding:16px 36px`, shadow `0 8px 24px rgba(198,9,63,.35)`, meta: "15 min • Voice or Chat"

---

### S2 — Stuck: Card Fan Problem Statement
- **Theme**: Light (white BG)
- **5 problem cards**: stacked → fan out as user scrolls
- **Card size**: ~220×280px, white, 16px radius, 1px border, thin shadow
- **Card content**: SVG outline icon + index (01–05) + problem text
- **Fan geometry** (desktop):
  - X-spacing: 178px between cards
  - Rotation step: 17deg per card from center
  - Y-drop: `abs(i - center) × (spacing × 0.17)`
  - Mobile (480px): 70px spacing, 12deg rotation
- **Scroll bands**:
  - `0.00–0.14`: eyebrow + H2 "Feeling stuck?" fades in
  - `0.10+`: cards fan in sequentially (0.025 stagger, 0.30 window each)
  - `0.58–0.80`: cards + heading exit (expand + drift + fade)
  - `0.66–0.86`: "You're not alone." resolves in
- **Problems**: "Not sure what's next?" / "Applying without results?" / "Unsure what to learn?" / "Feeling underpaid?" / "Losing confidence?"
- **Resolution**: Playfair 800 italic, `em` in crimson

---

### S3 — Reveal: Career DNA Storytelling
- **Theme**: Dark `#1A050D`
- **6 scroll scenes** on sticky pin:
  1. `0.00–0.10 IN / 0.24–0.32 OUT`: "Your resume is only 10% of your story." headline — "10%" is `clamp(80px,16vw,160px)` Playfair 900
  2. `0.14–0.24 IN / 0.38–0.50 OUT`: Frosted glass resume card (float: `sin(t×0.52)×10px`, `sin(t×0.35)×1.4deg`)
  3. `0.36+/0.46+`: 17 chips scattered, floating sinusoidally, then converging
  4. `0.56–0.84`: Canvas DNA graph draws in (17 nodes, 33 edges, 36 particles)
  5. `0.76–0.89`: Final copy fades in
  6. `0.90–1.00`: Full pin exit: `scale(0.94)` + `translateX(48px)` + fade
- **Chips** (17):
  - Resume chips (dark nodes): Experience, Skills, Projects, Education, Achievements
  - Insight chips (crimson nodes): Career Goals, Strengths, Work Style, Values, Personality, Motivation, Leadership, Market Fit, Salary Potential, Confidence, Communication, Decision Making
- **DNA Canvas**: 17 nodes, 33 edges, 36 particles (1.4px, speed 0.0008–0.0022), edges draw staggered, nodes pulse via `sin(time×1.6)`

---

### S4 — How It Works: Timeline + Panels
- **Theme**: Light neutral `#F9F6F7`
- **Layout**: 40% steps column / 60% panel column (gap ~80px); mobile: single column
- **5 clickable steps**: numbered circle (36×36px) + title + description + icon badge
  - Active state: left border 3px crimson, filled circle, white BG
- **Panel mockups** (switch on click, `0.4s spring`):
  1. Resume upload (drag-drop zone + LinkedIn/Google Drive pills)
  2. AI coaching chat thread (voice/text toggle)
  3. Career DNA profile card (skill tags + role-fit % bars)
  4. Topic chip shortcuts + chat
  5. Task checklist + WhatsApp notification card
- **Bottom CTA bar**: dark `#1A050D`, 16px radius, ✦ icon + "Build My Career DNA — Free →"

---

### S5 — Accountability: Scroll Story + Feature Cards
- **4 pinned scenes**:
  1. Goal card: "Become Head of Marketing — 8 Month Goal", progress bar fills
  2. 3 milestone cards: Foundation / Momentum / Arrival (center highlighted crimson)
  3. Weekly checklist: 2/3 checked, SVG animated checkmarks, 67% progress bar
  4. iPhone WhatsApp mockup: 3 bubbles animate in sequence
- **Feature cards grid** (4 cards, below pin):
  - "Goal → Plan" / "Macro & Micro Tasks" / "WhatsApp Check-ins" / "Adaptive Re-planning"
  - Stagger fade-in on scroll-into-view
- **Bottom punchline**: "An advisor tells you what to do. A coach makes sure you do it."

---

### S6 — What You Get: Orbit Diagram
- **Theme**: Dark `#1A050D`
- **Center**: canvas `~140×140px` with DNA animation + "Career DNA" label
- **6 orbital cards** at 60deg intervals (JS-positioned):
  - Career Path / Skills / Resume / Interview / Salary / Jobs
  - Each: H4 + one-line desc in muted near-white
  - Frosted glass style, hover: crimson glow increase
- **SVG connector lines** from center to each card (animated stroke-dashoffset on enter)
- Cards stagger fade-in on IntersectionObserver

---

### S7 — Differentiation: Split Reveal
- **3-column layout**: Generic AI (gray) | morph center | Starity (crimson)
- **Left items** (slide from left, 80ms stagger): Conversation ends / Memory disappears / No follow-up / Everything fades / Static
- **Right items** (slide from right, 80ms stagger): Career DNA grows / Roadmap evolves / WhatsApp continues / Weekly progress increases / Timeline extends
- **Center column**: "Advice" → SVG arrow → "Coaching" (morph animation on scroll)
- **Final punchline**: "Chatbots give advice. Coaches follow up." — Playfair 700 italic

---

### S8 — Transformation: Before → DNA → After
- **Before column**: 200 Applications / 3 Callbacks / — No Direction (shake animation) + tags: Rejections / Stress / Confusion
- **Center**: horizontal track line with fill animation + mini DNA canvas node
- **After column**: +40% Salary Potential / 3× Interview Rate / ✦ Career Fit (crimson, count-up) + tags: Confidence / Momentum / Direction
- **BG**: ambient particle canvas
- **Bottom**: "You finally know where to aim." — Playfair italic

---

### S9 — Final CTA + Footer
- **Theme**: Dark `#1A050D`, ambient particle canvas BG
- **Staggered headline** (5 lines, 100ms stagger):
  "Your Career DNA / takes one conversation / to build / and a career / to pay off."
- **Magnetic button**: "Build My Career DNA — Free"
  - `padding:20px 52px`, `border-radius:999px`, crimson
  - JS cursor tracking, drifts max 12–20px toward cursor
  - Click: ripple `scale(0→3)`, `opacity(1→0)`
  - Shadow: `0 12px 48px rgba(198,9,63,.55)`
- **Microcopy**: "No credit card · Voice or chat · First plan included"
- **Footer**: "Know yourself. Grow yourself." — Playfair 700, dark minimal, Privacy / Terms / Contact / LinkedIn links

---

## Build Order (when ready)

Build section by section. Lock each before starting next. NEVER touch a completed section.

| Order | Section | Dependencies |
|-------|---------|-------------|
| 1 | Global CSS (tokens, fonts, buttons, motion) | — |
| 2 | S0 Nav | Global CSS |
| 3 | S1 Hero | Video file (`AI Career Coach_Hero.mp4`) **BLOCKED until video delivered** |
| 4 | S2 Card Fan | — |
| 5 | S3 DNA Reveal | Canvas drawing logic |
| 6 | S4 How It Works | — |
| 7 | S5 Accountability | — |
| 8 | S6 Orbit | Canvas (reuse from S3) |
| 9 | S7 Differentiation | — |
| 10 | S8 Transformation | Canvas (reuse from S3) |
| 11 | S9 Final CTA + Footer | Magnetic button JS |

---

## Notes / Decisions Needed

- **Video path**: `/Users/aaic/Downloads/AI Career Coach_Hero.mp4` — confirm when ready to start S1
- S1 hero video must be loaded as blob via `fetch()` for frame-accurate seeking
- DNA canvas drawing logic (S3) should be extracted as a shared utility and reused in S6 + S8
- GSAP is used from S4 downward; S1–S3 use pure rAF (no GSAP ScrollTrigger)
