'use strict';
/* Tests for the Motion Brand Guidelines concept lab.
   Enforces: token completeness + CSS/JS token match, easing maths,
   duration ordering, reduced-motion coverage for every registered
   animation, transform/opacity-only animation, video timing sums,
   and concept labelling. */
const fs = require('fs'), path = require('path');
const M = require('../src/motion.js');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const readme = fs.existsSync(path.join(root, 'README.md')) ? fs.readFileSync(path.join(root, 'README.md'), 'utf8') : '';

let passed = 0, failed = 0;
function ok(name, cond) {
  if (cond) { passed++; console.log('ok - ' + name); }
  else { failed++; console.log('FAIL - ' + name); }
}
const approx = (a, b, eps) => Math.abs(a - b) <= (eps || 1e-3);

/* ---- concept labelling ---- */
ok('brand is labelled concept + fictional in data', M.brand.concept === true && M.brand.fictional === true);
ok('concept labelling present in page', /Concept/.test(html) && /fictional/i.test(html));
ok('concept labelling present in README', /concept/i.test(readme) && /fictional/i.test(readme));
ok('no external URLs in page assets (zero dependencies)',
  !/https?:\/\//.test(html + css + appJs));

/* ---- duration tokens: ordering + interface ceiling ---- */
ok('duration scale is strictly ascending',
  M.durations.every((d, i) => i === 0 || d.ms > M.durations[i - 1].ms));
ok('duration tokens unique', new Set(M.durations.map(d => d.token)).size === M.durations.length);
ok('interface ceiling: slow = 360ms, longer tokens are brand/video only',
  M.durationMs('slow') === 360 && M.durationMs('slower') > 360 && M.durationMs('cinematic') > M.durationMs('slower'));
ok('every duration token has a use note', M.durations.every(d => d.use && d.use.length > 10));
ok('distance scale ascending and capped at 48px',
  M.distances.every((d, i) => i === 0 || d.px > M.distances[i - 1].px) && M.distances[M.distances.length - 1].px === 48);
ok('stagger scale ascending', M.staggers.every((s, i) => i === 0 || s.ms > M.staggers[i - 1].ms));
ok('stagger delay caps after 8 items',
  M.staggerDelayMs(0) === 0 && M.staggerDelayMs(3) === 150 &&
  M.staggerDelayMs(8) === 400 && M.staggerDelayMs(40) === 400);
ok('unknown tokens resolve to null, not NaN',
  M.durationMs('nope') === null && M.easingCss('nope') === null && M.staggerDelayMs(1, 'nope') === null);

/* ---- CSS custom properties match JS tokens exactly ---- */
ok('CSS duration variables match JS tokens',
  M.durations.every(d => css.includes(`${M.cssVarName('duration', d.token)}:${d.ms}ms`)));
ok('CSS easing variables match JS tokens',
  M.easings.every(e => css.includes(`${M.cssVarName('easing', e.token)}:${M.easingCss(e.token)}`)));
ok('CSS distance variables match JS tokens',
  M.distances.every(d => css.includes(`${M.cssVarName('distance', d.token)}:${d.px}px`)));
ok('CSS stagger variables match JS tokens',
  M.staggers.every(s => css.includes(`${M.cssVarName('stagger', s.token)}:${s.ms}ms`)));

/* ---- easing maths ---- */
const byToken = t => M.cubicBezier(M.easings.find(e => e.token === t).points);
ok('all easings start at 0 and end at 1',
  M.easings.every(e => { const f = M.cubicBezier(e.points); return f(0) === 0 && f(1) === 1; }));
ok('linear easing is the identity', [0.1, 0.25, 0.5, 0.9].every(x => approx(byToken('linear')(x), x, 1e-4)));
ok('enter easing is ahead of linear at midpoint (decelerating arrival)', byToken('enter')(0.5) > 0.7);
ok('exit easing is behind linear at midpoint (accelerating departure)', byToken('exit')(0.5) < 0.35);
ok('standard easing passes near midpoint', approx(byToken('standard')(0.5), 0.776, 0.01));
ok('expressive easing overshoots above 1 before settling',
  Math.max(...Array.from({ length: 101 }, (_, i) => byToken('expressive')(i / 100))) > 1.05);
ok('non-expressive easings never overshoot',
  M.easings.filter(e => e.token !== 'expressive').every(e => {
    const f = M.cubicBezier(e.points);
    return Array.from({ length: 101 }, (_, i) => f(i / 100)).every(y => y >= -1e-9 && y <= 1 + 1e-9);
  }));
ok('easing output is monotonic in x for standard/enter/exit/gentle',
  ['standard', 'enter', 'exit', 'gentle'].every(t => {
    const f = byToken(t); let prev = -Infinity;
    for (let i = 0; i <= 50; i++) { const y = f(i / 50); if (y < prev - 1e-9) return false; prev = y; }
    return true;
  }));
ok('bezier solver matches known CSS ease value (0.5 -> ~0.8024)',
  approx(byToken('gentle')(0.5), 0.8024, 0.001));
ok('easing control-point x values are within [0,1] (valid CSS)',
  M.easings.every(e => e.points[0] >= 0 && e.points[0] <= 1 && e.points[2] >= 0 && e.points[2] <= 1));

/* ---- animation registry completeness ---- */
const durTokens = new Set(M.durations.map(d => d.token));
const easeTokens = new Set(M.easings.map(e => e.token));
ok('registry covers brand, micro, navigation, guideline and video categories',
  ['brand', 'micro', 'navigation', 'guideline', 'video'].every(c => M.animations.some(a => a.category === c)));
ok('required micro-interactions registered (button, toggle, toast, skeleton, page)',
  ['button-press', 'toggle', 'toast-in', 'skeleton-shimmer', 'page-transition']
    .every(id => M.animations.some(a => a.id === id)));
ok('every animation references existing duration + easing tokens',
  M.animations.every(a => durTokens.has(a.duration) && easeTokens.has(a.easing)));
ok('every animation has trigger + reduced-motion fallback text',
  M.animations.every(a => a.trigger.length > 5 && a.reducedMotion.length > 20));
ok('animations only animate compositor properties (+ logo stroke)',
  M.animations.every(a => a.properties.every(p => ['transform', 'opacity', 'stroke-dashoffset'].includes(p))));
ok('interface animations respect the 360ms ceiling (skeleton loop excepted)',
  M.animations.filter(a => ['micro', 'navigation'].includes(a.category) && a.id !== 'skeleton-shimmer')
    .every(a => M.durationMs(a.duration) <= 360));
ok('exits are faster than entrances (toast out < toast in)',
  M.durationMs(M.animations.find(a => a.id === 'toast-out').duration) <
  M.durationMs(M.animations.find(a => a.id === 'toast-in').duration));
ok('overshoot easing used only for brand moments',
  M.animations.filter(a => a.easing === 'expressive').every(a => a.category === 'brand'));

/* ---- CSS enforcement: classes exist, reduced-motion covers each ---- */
ok('every registered cssClass appears in styles.css',
  M.animations.every(a => css.includes('.' + a.cssClass)));
const rmMedia = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
ok('prefers-reduced-motion media block exists', rmMedia.length > 200);
ok('every registered animation has a reduced-motion override in the media block',
  M.animations.every(a => rmMedia.includes('.' + a.cssClass)));
ok('manual reduced-motion preview class mirrors the media block',
  M.animations.every(a => css.includes('html.reduced-motion .' + a.cssClass) ||
    css.includes('html.reduced-motion .btn') && a.cssClass === 'anim-button-press'));

/* keyframes may only animate transform/opacity/stroke-dashoffset */
const keyframeBlocks = [...css.matchAll(/@keyframes\s+[\w-]+\{([\s\S]*?)\}\s*\}/g)].map(m => m[1]);
const animatedProps = new Set();
keyframeBlocks.forEach(b => [...b.matchAll(/([a-z-]+)\s*:/g)].forEach(m => animatedProps.add(m[1])));
ok('keyframes animate transform/opacity/stroke-dashoffset only',
  [...animatedProps].every(p => ['transform', 'opacity', 'stroke-dashoffset'].includes(p)));
const transitionProps = new Set();
[...css.matchAll(/transition:([^;}]+)/g)].forEach(m =>
  m[1].split(',').forEach(part => transitionProps.add(part.trim().split(/\s+/)[0])));
ok('transitions animate transform/opacity only (or none)',
  [...transitionProps].every(p => ['transform', 'opacity', 'none'].includes(p)));

/* ---- logo storyboard ---- */
ok('storyboard has 5 frames in time order',
  M.logoStoryboard.length === 5 &&
  M.logoStoryboard.every((f, i) => i === 0 || f.atMs > M.logoStoryboard[i - 1].atMs));
ok('storyboard total stays near 1.3s and never blocks the app',
  M.logoStoryboard[M.logoStoryboard.length - 1].atMs <= 1400);

/* ---- video templates ---- */
ok('video templates cover intro/outro in 16:9 and 9:16',
  M.videoTemplates.length === 4 &&
  ['intro-16x9', 'outro-16x9', 'intro-9x16', 'outro-9x16'].every(id => M.videoTemplates.some(v => v.id === id)));
ok('video segment timings sum to each template total',
  M.videoTemplates.every(v => v.segments.reduce((s, x) => s + x.ms, 0) === v.totalMs));
ok('video dimensions match stated aspect ratios',
  M.videoTemplates.every(v => {
    const [w, h] = v.format.split(':').map(Number);
    return approx(v.width / v.height, w / h, 0.01);
  }));
ok('every video template states a safe zone', M.videoTemplates.every(v => v.safeZone.length > 30));
ok('vertical templates reserve platform-UI bands in safe zone',
  M.videoTemplates.filter(v => v.format === '9:16').every(v => /%/.test(v.safeZone)));

/* ---- principles, do/don’t, performance ---- */
ok('six motion principles, each with guidance',
  M.principles.length === 6 && M.principles.every(p => p.title && p.body.length > 40));
ok('do/don’t pairs are complete (6 pairs)',
  M.dosAndDonts.length === 6 && M.dosAndDonts.every(d => d.do.length > 20 && d.dont.length > 20));
ok('performance notes cover compositor properties and will-change',
  M.performanceNotes.some(n => /compositor/i.test(n)) && M.performanceNotes.some(n => /will-change/i.test(n)));
ok('page wires reduced-motion preview toggle + registry + video sections',
  html.includes('rm-toggle') && html.includes('registry-table') && html.includes('video-grid'));

console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
process.exit(failed ? 1 : 0);
