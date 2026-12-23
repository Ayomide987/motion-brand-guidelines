# Motion Brand Guidelines — Loopin (Concept)

A complete motion design system for **Loopin**, a fictional short-video creation
app invented for this concept. **Concept / fictional brand:** no real product,
users, metrics, client work or results are claimed. The craft on show is the
system itself — tokens, easing, choreography, video templates and
reduced-motion fallbacks — built so every claim in the guideline is enforced
by a test.

**Author:** Ayomide Titus Alonge, Ibadan, Nigeria · Portfolio lab (branding/design track)

## How to view

```bash
npm start          # http://127.0.0.1:4191
npm test           # full test suite
```

Or open `index.html` directly — zero dependencies, no build step, no external
requests. Try the **“Preview reduced motion”** toggle at the top: it simulates
`prefers-reduced-motion` across every demo on the page.

## The system

### Principles
Purposeful (every animation answers *what changed?*) · Swift (interface motion
≤ 360ms) · Physical, not bouncy (overshoot is a brand-only privilege) · One
token set · Reduced motion is a first-class state · Quiet by default (nothing
loops without a stop condition).

### Tokens (single source: `src/motion.js`, mirrored as CSS variables)
- **Durations:** `instant` 80ms · `fast` 140ms · `base` 220ms · `slow` 360ms
  (interface ceiling) · `slower` 560ms (brand) · `cinematic` 900ms (video only)
- **Easings:** `linear` (progress/shimmer only) · `standard`
  `cubic-bezier(0.4, 0, 0.2, 1)` · `enter` `cubic-bezier(0, 0, 0.2, 1)` ·
  `exit` `cubic-bezier(0.4, 0, 1, 1)` · `gentle` `cubic-bezier(0.25, 0.1, 0.25, 1)` ·
  `expressive` `cubic-bezier(0.34, 1.4, 0.64, 1)` (slight overshoot, brand moments only)
- **Distances:** `nudge` 4px · `shift` 12px · `slide` 24px · `page` 48px
- **Stagger:** `tight` 30ms · `base` 50ms · `loose` 80ms, capped after 8 items

Each easing card on the page plots the real curve (sampled from a
Newton–Raphson/bisection cubic-bezier solver in `src/motion.js`) and plays a
dot with that exact curve, so the guideline can be *felt*, not just read.

### Logo animation
Five-frame storyboard: blank → loop stroke draws on (560ms, enter) → play head
lands → expressive settle (the only bounce in the system) → wordmark fades in.
Total ≈1.3s, and it never blocks using the app. Reduced motion: the finished
mark simply fades in.

### UI micro-interactions (live demos)
Button press → loading → success · toggle switch (`role="switch"`, state
announced) · toast enter/exit (exits always faster than entrances) · skeleton
shimmer that stops when content lands · page transition with focus moved to
the new heading · staggered card entrance with the 8-item cap visible in the
delay labels.

### Video templates
Intro/outro end-cards in **16:9 (1920×1080)** and **9:16 (1080×1920)** with
dashed safe zones (vertical reserves the top 14% / bottom 20% platform-UI
bands) and segment timings that sum exactly to each template total
(2.4s / 2.0s / 1.8s / 1.6s). Reduced motion holds the static end-card frame.

### Animation registry
Thirteen approved animations, each naming its duration/easing tokens, the only
properties it may animate, its trigger, and its reduced-motion fallback.
If it is not in the registry, it does not ship.

## Accessibility
- Every registered animation has a **designed** reduced-motion fallback
  (opacity crossfade or instant state change), implemented both via
  `@media (prefers-reduced-motion: reduce)` and a manual preview toggle.
- Motion never replaces semantics: toggle state via `aria-checked`, toasts in
  an `aria-live` region, focus moved on page transition, skip link, visible
  focus outlines.
- Loading loops (spinner, shimmer) have static reduced-motion equivalents and
  stop conditions.

## Performance
- Interface animation uses **transform/opacity only** (plus
  `stroke-dashoffset` for the single logo draw) — compositor properties, no
  layout or paint, steady 60fps on low-end Android. The test suite scans the
  CSS and fails if any keyframe or transition animates anything else.
- `will-change` is scoped to the easing demo dot, not sprayed everywhere.
- No animation libraries: CSS transitions/keyframes + Web Animations API.

## Tests
`npm test` — token completeness and exact CSS/JS token match, duration
ordering and the 360ms interface ceiling, easing maths (endpoints, identity,
enter/exit character, expressive overshoot, monotonicity, known CSS `ease`
value), registry completeness, reduced-motion coverage for **every**
registered animation, transform/opacity-only enforcement, video timing sums
and aspect ratios, storyboard order, concept labelling, zero external URLs.

## Limitations
- Concept only: Loopin is fictional; the system's effectiveness with real
  users is unproven and no engagement or brand-lift claims are made.
- Video templates are timing/safe-zone specs with CSS previews, not rendered
  motion graphics; production would rebuild them in After Effects (or similar)
  with the same tokens, plus audio/logo-sonic decisions this lab doesn't cover.
- Easing/duration values are a coherent starting system, not user-tested;
  real adoption would tune them against task-completion and preference testing.
- Platform safe zones change over time and must be re-checked per release.

## Production next steps
1. Publish tokens as a package (CSS variables + iOS/Android equivalents) generated from `src/motion.js`.
2. Rebuild video templates as motion-graphics masters; add sonic logo + caption-safe variants.
3. Add lint rules: no raw duration/easing values in product code, registry entry required for new animation.
4. User-test reduced-motion states with people who actually enable the setting.

## Interview talking points
- Why exits are faster than entrances, and why overshoot is rationed.
- Designing the reduced-motion state first, then adding travel.
- Transform/opacity-only as a performance budget, enforced by tests rather than taste.
- One token source driving docs, CSS and tests so the guideline can't drift from the product.
