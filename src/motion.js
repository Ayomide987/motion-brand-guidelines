'use strict';
/* Motion Brand Guidelines — single data source for the preview page and tests.
   Brand "Loopin" is fictional; this is a concept design system, not a real
   product, and no users, metrics or results are claimed. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MOTION = api;
})(typeof self !== 'undefined' ? self : this, function () {

  const brand = {
    name: 'Loopin',
    tagline: 'Make it move.',
    concept: true,
    fictional: true,
    description: 'Fictional short-video creation app invented for this concept motion system. No real product, users or results.',
    colors: {
      ink: '#14101f', paper: '#faf8ff', violet: '#6d28d9', violetDeep: '#4c1d95',
      coral: '#f43f5e', amber: '#f59e0b', muted: '#5b5470', line: '#e3def2'
    }
  };

  const principles = [
    { id: 'purposeful', title: 'Purposeful', body: 'Every animation answers a question: what changed, where did it come from, where did it go? If it answers none, cut it.' },
    { id: 'swift', title: 'Swift', body: 'Interface motion finishes within 360ms. The user should never wait for the brand to finish performing.' },
    { id: 'physical', title: 'Physical, not bouncy', body: 'Elements decelerate as they arrive and accelerate as they leave. Overshoot is reserved for brand moments (logo, success), never for routine UI.' },
    { id: 'consistent', title: 'One token set', body: 'Durations, easings, distances and stagger come from tokens only. No hand-typed 273ms ease-in-outs in product code.' },
    { id: 'accessible', title: 'Reduced motion is a first-class state', body: 'Every animation ships with a designed reduced-motion fallback — usually an opacity crossfade or an instant state change — not a broken half-animation.' },
    { id: 'quiet', title: 'Quiet by default', body: 'Motion is punctuation, not wallpaper. Nothing loops in the interface except loading indicators, and those stop the moment content arrives.' }
  ];

  /* Duration tokens (ms). Interface ceiling: 360ms (slow). Anything longer is
     a brand/video moment, never a response to a tap. */
  const durations = [
    { token: 'instant', ms: 80, use: 'Press feedback, hover states' },
    { token: 'fast', ms: 140, use: 'Toggles, chips, small state changes' },
    { token: 'base', ms: 220, use: 'Default: toasts, cards, menus entering' },
    { token: 'slow', ms: 360, use: 'Page transitions, sheets — the interface ceiling' },
    { token: 'slower', ms: 560, use: 'Brand moments only: logo draw, success celebration' },
    { token: 'cinematic', ms: 900, use: 'Video templates only, never interface' }
  ];

  /* Easing tokens as cubic-bezier control points [x1, y1, x2, y2]. */
  const easings = [
    { token: 'linear', points: [0, 0, 1, 1], use: 'Progress bars and skeleton shimmer only — constant speed reads mechanical everywhere else' },
    { token: 'standard', points: [0.4, 0, 0.2, 1], use: 'Elements moving within the screen (reordering, expanding)' },
    { token: 'enter', points: [0, 0, 0.2, 1], use: 'Elements arriving: fast start, gentle landing' },
    { token: 'exit', points: [0.4, 0, 1, 1], use: 'Elements leaving: gentle start, fast exit, and always quicker than the entrance' },
    { token: 'gentle', points: [0.25, 0.1, 0.25, 1], use: 'Ambient fades and colour-free opacity changes' },
    { token: 'expressive', points: [0.34, 1.4, 0.64, 1], use: 'Brand moments only: slight overshoot (y > 1) on logo and success states' }
  ];

  const distances = [
    { token: 'nudge', px: 4, use: 'Press depth, icon shifts' },
    { token: 'shift', px: 12, use: 'Toasts, menus, small entrances' },
    { token: 'slide', px: 24, use: 'Cards and list items entering' },
    { token: 'page', px: 48, use: 'Page transition travel — paired with a fade so it never feels like a shove' }
  ];

  const staggers = [
    { token: 'tight', ms: 30, use: 'Dense lists, chips' },
    { token: 'base', ms: 50, use: 'Cards and feed items' },
    { token: 'loose', ms: 80, use: 'Hero / onboarding sequences' }
  ];
  const staggerCapItems = 8; // beyond this, remaining items appear together

  /* Animation registry. Every entry names its tokens, the only properties it
     may animate, and its reduced-motion fallback. The preview page renders
     from this list and the tests enforce it against the CSS. */
  const animations = [
    { id: 'logo-draw', name: 'Logo draw-on', category: 'brand', cssClass: 'anim-logo-draw', duration: 'slower', easing: 'enter', properties: ['stroke-dashoffset', 'opacity'], trigger: 'App launch, video intro', reducedMotion: 'Logo appears fully drawn with a 140ms opacity fade; no stroke travel.' },
    { id: 'logo-settle', name: 'Logo settle', category: 'brand', cssClass: 'anim-logo-settle', duration: 'base', easing: 'expressive', properties: ['transform'], trigger: 'End of logo draw-on', reducedMotion: 'No scale change; the mark is simply present at final size.' },
    { id: 'button-press', name: 'Button press', category: 'micro', cssClass: 'anim-button-press', duration: 'instant', easing: 'standard', properties: ['transform'], trigger: 'Pointer down / key activation', reducedMotion: 'No scale; pressed state shown by opacity change only.' },
    { id: 'button-loading', name: 'Button loading → success', category: 'micro', cssClass: 'anim-button-loading', duration: 'base', easing: 'gentle', properties: ['opacity', 'transform'], trigger: 'Async action submitted', reducedMotion: 'Label swaps instantly to “Working…” then “Done”; spinner replaced by static text.' },
    { id: 'toggle', name: 'Toggle switch', category: 'micro', cssClass: 'anim-toggle', duration: 'fast', easing: 'standard', properties: ['transform', 'opacity'], trigger: 'Tap / Space on switch', reducedMotion: 'Knob jumps to final position; state also announced via aria-checked.' },
    { id: 'toast-in', name: 'Toast enter', category: 'micro', cssClass: 'anim-toast-in', duration: 'base', easing: 'enter', properties: ['transform', 'opacity'], trigger: 'Action confirmed', reducedMotion: 'Toast fades in over 140ms in place; no upward travel.' },
    { id: 'toast-out', name: 'Toast exit', category: 'micro', cssClass: 'anim-toast-out', duration: 'fast', easing: 'exit', properties: ['transform', 'opacity'], trigger: 'Timeout or dismiss', reducedMotion: 'Toast fades out over 140ms in place.' },
    { id: 'skeleton-shimmer', name: 'Skeleton shimmer', category: 'micro', cssClass: 'anim-skeleton', duration: 'cinematic', easing: 'linear', properties: ['transform'], trigger: 'Content loading', reducedMotion: 'Static placeholder blocks at fixed opacity; no moving highlight.' },
    { id: 'page-transition', name: 'Page transition', category: 'navigation', cssClass: 'anim-page', duration: 'slow', easing: 'standard', properties: ['transform', 'opacity'], trigger: 'Route change', reducedMotion: 'Crossfade only (140ms); no horizontal travel, focus moves to the new heading.' },
    { id: 'card-enter', name: 'Card list entrance (staggered)', category: 'navigation', cssClass: 'anim-card-enter', duration: 'base', easing: 'enter', properties: ['transform', 'opacity'], trigger: 'Feed / list first paint', reducedMotion: 'All cards fade in together over 140ms; stagger removed.' },
    { id: 'easing-demo', name: 'Easing curve demo dot', category: 'guideline', cssClass: 'anim-easing-dot', duration: 'slower', easing: 'standard', properties: ['transform'], trigger: '“Play” on an easing card in this guideline', reducedMotion: 'Dot jumps to the end position; the curve graph itself carries the information.' },
    { id: 'video-intro', name: 'Video intro template', category: 'video', cssClass: 'anim-video-intro', duration: 'cinematic', easing: 'enter', properties: ['transform', 'opacity', 'stroke-dashoffset'], trigger: 'Start of branded video', reducedMotion: 'Static end-card frame held for the template duration; captions carry the message.' },
    { id: 'video-outro', name: 'Video outro template', category: 'video', cssClass: 'anim-video-outro', duration: 'cinematic', easing: 'exit', properties: ['transform', 'opacity'], trigger: 'End of branded video', reducedMotion: 'Static end-card frame; no element exits by travelling.' }
  ];

  const logoStoryboard = [
    { frame: 1, atMs: 0, label: 'Blank', note: 'Brand violet field. Nothing moves yet — anticipation is part of the timing.' },
    { frame: 2, atMs: 120, label: 'Loop draws', note: 'The loop stroke draws on (slower / enter). One continuous line, like a ribbon.' },
    { frame: 3, atMs: 680, label: 'Play head lands', note: 'The play triangle fades/slides into the loop opening (base / enter).' },
    { frame: 4, atMs: 900, label: 'Settle', note: 'Whole mark scales 1.04 → 1.00 with expressive overshoot. The only bounce in the system.' },
    { frame: 5, atMs: 1120, label: 'Wordmark', note: '“Loopin” fades in beneath (base / gentle). Hold. Total ≈ 1.3s; never block app use on it.' }
  ];

  /* Video templates: segment timings must sum to the stated total. */
  const videoTemplates = [
    { id: 'intro-16x9', name: 'Intro — landscape', format: '16:9', width: 1920, height: 1080, totalMs: 2400, safeZone: 'Keep logo + title inside the central 80% (title-safe); captions clear of the bottom 12%.',
      segments: [
        { label: 'Violet field fades in', ms: 300 },
        { label: 'Loop draws on', ms: 700 },
        { label: 'Play head + settle', ms: 400 },
        { label: 'Title rises (shift distance)', ms: 500 },
        { label: 'Hold for readability', ms: 500 }
      ] },
    { id: 'outro-16x9', name: 'Outro — landscape', format: '16:9', width: 1920, height: 1080, totalMs: 2000, safeZone: 'End-card links/cards (platform overlays) own the outer 15% on each side; keep the mark centred clear of them.',
      segments: [
        { label: 'Content scales down to end card', ms: 500 },
        { label: 'Mark + tagline fade in', ms: 400 },
        { label: 'Call to action rises', ms: 400 },
        { label: 'Hold', ms: 700 }
      ] },
    { id: 'intro-9x16', name: 'Intro — vertical', format: '9:16', width: 1080, height: 1920, totalMs: 1800, safeZone: 'Top 14% and bottom 20% are platform UI (profile, caption, actions); keep the mark in the middle band.',
      segments: [
        { label: 'Violet field fades in', ms: 250 },
        { label: 'Loop draws on', ms: 600 },
        { label: 'Play head + settle', ms: 350 },
        { label: 'Hook text rises', ms: 350 },
        { label: 'Hold', ms: 250 }
      ] },
    { id: 'outro-9x16', name: 'Outro — vertical', format: '9:16', width: 1080, height: 1920, totalMs: 1600, safeZone: 'Same UI bands as vertical intro; call to action sits above the bottom 20%, never under the caption area.',
      segments: [
        { label: 'Mark fades in, centred', ms: 350 },
        { label: 'Tagline rises', ms: 350 },
        { label: 'Call to action pulse (once, expressive)', ms: 400 },
        { label: 'Hold', ms: 500 }
      ] }
  ];

  const dosAndDonts = [
    { do: 'Enter with enter easing, leave with exit easing, and make exits faster than entrances.', dont: 'Use the same duration and easing both ways — leaving should never feel as important as arriving.' },
    { do: 'Animate transform and opacity only; the compositor can run those at 60fps without layout or paint.', dont: 'Animate width, height, top/left or margins — they force layout every frame and jank on low-end phones.' },
    { do: 'Stagger list items at 50ms, capped after 8 items.', dont: 'Stagger a 40-item feed end to end — the last item arrives two seconds late.' },
    { do: 'Design the reduced-motion state first, then add travel for everyone else.', dont: 'Ship animation with no fallback and hope nobody enables the setting.' },
    { do: 'Reserve overshoot (expressive) for the logo and success moments.', dont: 'Bounce menus, toasts and toggles — routine UI that bounces reads as a toy.' },
    { do: 'Stop every loop when its job is done (skeleton → content, spinner → result).', dont: 'Leave ambient looping animation running in the interface; it drains battery and attention.' }
  ];

  const performanceNotes = [
    'Transform and opacity only in interface animation (plus stroke-dashoffset for the single logo draw). Both are compositor properties: no layout, no paint, steady 60fps on low-end Android.',
    'will-change is applied just before an animation and removed after; permanent will-change on many elements wastes GPU memory.',
    'Distances are small (≤48px) and durations short (≤360ms in UI), so even a dropped frame is barely perceptible.',
    'No animation libraries: CSS transitions/keyframes and the Web Animations API cover the whole system, keeping the bundle at zero extra kilobytes.',
    'Every looping animation (skeleton, spinner) is paired with a stop condition and a reduced-motion static state.'
  ];

  /* ---- cubic-bezier maths (shared by the guideline demo and the tests) ---- */
  function cubicBezier(points) {
    const [x1, y1, x2, y2] = points;
    function sampleX(t) { const u = 1 - t; return 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t; }
    function sampleY(t) { const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t; }
    function sampleDX(t) { const u = 1 - t; return 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); }
    // Solve y for a given x: Newton–Raphson with bisection fallback.
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const err = sampleX(t) - x;
        if (Math.abs(err) < 1e-6) return sampleY(t);
        const d = sampleDX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= err / d;
      }
      let lo = 0, hi = 1; t = x;
      for (let i = 0; i < 40; i++) {
        const cx = sampleX(t);
        if (Math.abs(cx - x) < 1e-6) break;
        if (cx < x) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return sampleY(t);
    };
  }

  function cssVarName(kind, token) { return '--motion-' + kind + '-' + token; }
  function durationMs(token) { const d = durations.find(d => d.token === token); return d ? d.ms : null; }
  function easingCss(token) {
    const e = easings.find(e => e.token === token);
    return e ? 'cubic-bezier(' + e.points.join(', ') + ')' : null;
  }
  function staggerDelayMs(index, token) {
    const s = staggers.find(s => s.token === (token || 'base'));
    if (!s) return null;
    return Math.min(index, staggerCapItems) * s.ms;
  }

  return { brand, principles, durations, easings, distances, staggers, staggerCapItems,
           animations, logoStoryboard, videoTemplates, dosAndDonts, performanceNotes,
           cubicBezier, cssVarName, durationMs, easingCss, staggerDelayMs };
});
