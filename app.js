'use strict';
/* Renders the guideline from src/motion.js (single data source) and wires the
   live demos. No libraries; CSS transitions/keyframes + WAAPI only. */
(function () {
  const M = window.MOTION;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => document.documentElement.classList.contains('reduced-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* principles */
  $('principles').innerHTML = M.principles.map(p =>
    `<article class="card"><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p></article>`).join('');

  /* token tables */
  const table = (head, rows) =>
    `<table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  $('duration-table').innerHTML = table(['Token', 'Value', 'CSS variable', 'Use'],
    M.durations.map(d => `<tr><td><code>${d.token}</code></td><td>${d.ms}ms</td><td><code>${M.cssVarName('duration', d.token)}</code></td><td>${esc(d.use)}</td></tr>`));
  $('distance-table').innerHTML = table(['Token', 'Value', 'Use'],
    M.distances.map(d => `<tr><td><code>distance-${d.token}</code></td><td>${d.px}px</td><td>${esc(d.use)}</td></tr>`)
      .concat(M.staggers.map(s => `<tr><td><code>stagger-${s.token}</code></td><td>${s.ms}ms / item</td><td>${esc(s.use)} (cap ${M.staggerCapItems} items)</td></tr>`)));

  /* easing cards with sampled SVG curves + playable dot */
  function curvePath(points) {
    const f = M.cubicBezier(points), W = 220, H = 140, pad = 12;
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const x = i / 40, y = f(x);
      const px = pad + x * (W - 2 * pad), py = H - pad - y * (H - 2 * pad - 18);
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
    }
    return d;
  }
  $('easing-cards').innerHTML = M.easings.map(e => `
    <article class="card easing-card">
      <h3><code>${e.token}</code></h3>
      <svg viewBox="0 0 220 140" role="img" aria-label="${e.token} easing curve, cubic-bezier ${e.points.join(', ')}">
        <line x1="12" y1="128" x2="208" y2="128" stroke="#e3def2"/>
        <line x1="12" y1="128" x2="12" y2="12" stroke="#e3def2"/>
        <line x1="12" y1="30" x2="208" y2="30" stroke="#f43f5e" stroke-dasharray="4 4" opacity="0.5"/>
        <path d="${curvePath(e.points)}" fill="none" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/>
      </svg>
      <p><code>${esc(M.easingCss(e.token))}</code></p>
      <p class="note">${esc(e.use)}</p>
      <div class="easing-track"><span class="anim-easing-dot" data-dot="${e.token}"></span></div>
      <button class="btn secondary anim-button-press" type="button" data-play="${e.token}">Play ${e.token}</button>
    </article>`).join('');

  document.querySelectorAll('[data-play]').forEach(btn => {
    btn.addEventListener('click', () => {
      const token = btn.getAttribute('data-play');
      const dot = document.querySelector(`[data-dot="${token}"]`);
      const track = dot.parentElement;
      const travel = track.clientWidth - 18;
      if (reduced()) { dot.style.transform = `translateX(${travel}px)`; return; }
      dot.animate(
        [{ transform: 'translateX(0)' }, { transform: `translateX(${travel}px)` }],
        { duration: M.durationMs('slower'), easing: M.easingCss(token), fill: 'forwards' });
    });
  });

  /* logo replay + storyboard */
  const logo = $('hero-logo');
  function playLogo() {
    logo.classList.remove('anim-logo-draw', 'anim-logo-settle');
    void logo.getBoundingClientRect(); // restart CSS animations
    logo.classList.add('anim-logo-draw', 'anim-logo-settle');
  }
  $('replay-logo').addEventListener('click', playLogo);
  playLogo();
  const glyphs = ['·', '◌', '▶', '◎', 'Loopin'];
  $('storyboard').innerHTML = M.logoStoryboard.map((f, i) => `
    <article class="frame"><span class="mark" aria-hidden="true">${glyphs[i]}</span>
      <small>Frame ${f.frame} · ${f.atMs}ms</small><strong>${esc(f.label)}</strong><p>${esc(f.note)}</p></article>`).join('');

  /* reduced-motion preview toggle */
  const rmBtn = $('rm-toggle');
  rmBtn.addEventListener('click', () => {
    const on = document.documentElement.classList.toggle('reduced-motion');
    rmBtn.setAttribute('aria-pressed', String(on));
    rmBtn.textContent = 'Preview reduced motion: ' + (on ? 'on' : 'off');
  });

  /* button loading -> success */
  const pub = $('publish-btn'), pubStatus = $('publish-status');
  pub.addEventListener('click', () => {
    if (pub.disabled) return;
    pub.disabled = true;
    pub.innerHTML = reduced() ? 'Working…' : '<span class="spinner" aria-hidden="true"></span>Publishing…';
    pubStatus.textContent = 'Publishing… (spinner loops only while work is in flight)';
    setTimeout(() => {
      pub.textContent = '✓ Published';
      pubStatus.textContent = 'Done. Success uses the expressive settle once — then everything is still.';
      setTimeout(() => { pub.disabled = false; pub.textContent = 'Publish video'; }, 1600);
    }, 1200);
  });

  /* toggle */
  const sw = $('notify-switch'), swStatus = $('notify-status');
  sw.addEventListener('click', () => {
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', String(on));
    swStatus.textContent = 'Notifications ' + (on ? 'on' : 'off') + '. Knob travels 26px in 140ms (standard); state is announced, not just shown.';
  });

  /* toast */
  $('toast-btn').addEventListener('click', () => {
    const zone = $('toast-zone');
    zone.innerHTML = '<span class="toast anim-toast-in">✓ Draft saved</span>';
    const toast = zone.firstElementChild;
    setTimeout(() => {
      toast.classList.replace('anim-toast-in', 'anim-toast-out');
      setTimeout(() => { zone.innerHTML = ''; }, reduced() ? 160 : M.durationMs('fast') + 20);
    }, 2200);
  });

  /* skeleton -> content */
  $('skeleton-btn').addEventListener('click', () => {
    const sk = $('skeleton');
    sk.classList.remove('anim-skeleton');
    sk.innerHTML = '<strong>“Morning market run”</strong><p class="note" style="margin:.3rem 0 0">Draft · 0:42 · edited 2h ago (fictional content)</p>';
    $('skeleton-status').textContent = 'Content landed; shimmer stopped immediately. The loop never outlives its job.';
  });

  /* page transition */
  let onB = false;
  $('page-btn').addEventListener('click', ev => {
    onB = !onB;
    $('panel-a').classList.toggle('hidden-left', onB);
    $('panel-b').classList.toggle('hidden-right', !onB);
    ev.currentTarget.textContent = onB ? '← Back to home' : 'Go to drafts →';
    if (onB) $('panel-b-heading').focus({ preventScroll: true });
  });

  /* staggered cards */
  function renderCards() {
    $('card-list').innerHTML = Array.from({ length: 10 }, (_, i) =>
      `<div class="mini-card anim-card-enter" style="animation-delay:${M.staggerDelayMs(i, 'base')}ms">
         <strong>Draft ${i + 1}</strong><p class="note" style="margin:.2rem 0 0">delay ${M.staggerDelayMs(i, 'base')}ms</p></div>`).join('');
  }
  $('cards-btn').addEventListener('click', renderCards);
  renderCards();

  /* video templates */
  $('video-grid').innerHTML = M.videoTemplates.map(v => `
    <article class="card">
      <h3>${esc(v.name)}</h3>
      <div class="video-frame ratio-${v.format.replace(':', 'x')} ${v.id.startsWith('intro') ? 'anim-video-intro' : 'anim-video-outro'}">
        <span class="safe" aria-hidden="true"></span>
        <div class="vinner"><div class="vmark" aria-hidden="true">▶</div>
          <div class="vtitle">Loopin</div>
          <div>${esc(M.brand.tagline)}</div>
          ${v.id.startsWith('outro') ? '<span class="vcta">Create yours</span>' : ''}
        </div>
      </div>
      <p class="note">${v.width}×${v.height} · ${v.totalMs}ms total. ${esc(v.safeZone)}</p>
      <button class="btn secondary anim-button-press" type="button" data-video="${v.id}">Replay</button>
    </article>`).join('');
  document.querySelectorAll('[data-video]').forEach(btn => {
    btn.addEventListener('click', () => {
      const frame = btn.closest('.card').querySelector('.video-frame');
      const cls = frame.classList.contains('anim-video-intro') ? 'anim-video-intro' : 'anim-video-outro';
      frame.classList.remove(cls); void frame.getBoundingClientRect(); frame.classList.add(cls);
    });
  });
  $('video-tables').innerHTML = M.videoTemplates.map(v =>
    `<h3>${esc(v.name)} — timing</h3>` + table(['Segment', 'Duration'],
      v.segments.map(s => `<tr><td>${esc(s.label)}</td><td>${s.ms}ms</td></tr>`)
        .concat([`<tr><td><strong>Total</strong></td><td><strong>${v.totalMs}ms</strong></td></tr>`]))).join('');

  /* registry */
  $('registry-table').innerHTML = table(
    ['Animation', 'Category', 'Tokens', 'Animates', 'Reduced-motion fallback'],
    M.animations.map(a => `<tr><td><strong>${esc(a.name)}</strong><br><span class="note">${esc(a.trigger)}</span></td>
      <td>${esc(a.category)}</td><td><code>${a.duration}</code> · <code>${a.easing}</code></td>
      <td>${a.properties.map(p => `<code>${p}</code>`).join(' ')}</td><td>${esc(a.reducedMotion)}</td></tr>`));

  /* do / don't + performance */
  $('dos-donts').innerHTML =
    `<div class="card do"><h3>Do</h3><ul>${M.dosAndDonts.map(d => `<li>${esc(d.do)}</li>`).join('')}</ul></div>
     <div class="card dont"><h3>Don’t</h3><ul>${M.dosAndDonts.map(d => `<li>${esc(d.dont)}</li>`).join('')}</ul></div>`;
  $('perf-list').innerHTML = M.performanceNotes.map(n => `<li>${esc(n)}</li>`).join('');
})();
