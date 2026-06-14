/* ============================================================
   DealLens — Clarity session-replay modal engine
   Two-clock model: motion plays in ~16s; the timestamp shows
   the buyer's REAL session length. In production this embeds the
   real Clarity recording deep-linked by visitor id; this animated
   motion is the demo/fallback when no recording exists.
   ============================================================ */
(function () {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const ANIM = 16; // seconds of motion (clock A)

  const cursorSVG = '<svg class="rp-cursor" viewBox="0 0 24 24" width="18" height="18"><path d="M5 3l14 7-6 1.5L9.5 18z" fill="#0f1620" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>';

  function parseSecs(t) { // "7m 03s" -> 423
    const m = /(\d+)m\s*(\d+)s/.exec(t); if (!m) return 180;
    return (+m[1]) * 60 + (+m[2]);
  }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); }

  let host, opener, deal, raf, playing = false, progress = 0, speed = 1, realSecs = 180, lastTs = 0, maxDepth = 0;
  let nodes = [], chips = [], rippleAt = -1;

  function ensureHost() {
    if (host) return;
    host = document.createElement('div');
    host.className = 'replay-backdrop';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'rp-title');
    document.body.appendChild(host);
    host.addEventListener('mousedown', (e) => { if (e.target === host) close(); });
  }

  function buildNodes(d) {
    const ev = d.replay.events;
    const dep = d.replay.scrollDepth;
    const base = [
      { p: 0.00, x: 20, y: 18, sf: 0.00, depth: 8,  label: 'Landed on the offer page' },
      { p: 0.14, x: 42, y: 34, sf: 0.10, depth: 20, label: ev[0] },
      { p: 0.30, x: 55, y: 52, sf: 0.34, depth: 42, label: ev[1] },
      { p: 0.46, x: 48, y: 62, sf: 0.58, depth: 60, label: ev[2] },
      { p: 0.62, x: 63, y: 56, sf: 0.70, depth: Math.min(74, dep), label: ev[3] },
      { p: 0.84, x: 46, y: 46, sf: 0.86, depth: dep, label: ev[4] },
      { p: 1.00, x: 42, y: 42, sf: 0.90, depth: dep, label: ev[4] },
    ];
    rippleAt = d.replay.rage ? 0.70 : -1;
    return base;
  }

  function buildChips(d) {
    const list = [
      { label: 'Viewed pricing', at: 0.44 },
      { label: 'Hovered Leadership', at: 0.60 },
    ];
    if (d.replay.rage) list.push({ label: 'Rage click ×3', at: 0.70, hot: true });
    list.push({ label: 'Scroll depth ' + d.replay.scrollDepth + '%', at: 0.84 });
    list.push({ label: d.state + ' intent', at: 0.95 });
    return list;
  }

  function render(d) {
    const url = 'room.deallens.app/' + (d.anonymous ? 'r/9f2a-public' : d.id + '-' + d.short.toLowerCase());
    host.innerHTML = `
    <div class="replay-dialog" data-dialog>
      <div class="rp-head">
        <div class="rp-head-l">
          <span class="rp-brand"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></svg> Microsoft Clarity</span>
          <span class="rp-title" id="rp-title">session replay · ${esc(d.company)}</span>
        </div>
        <button class="rp-close" data-close aria-label="Close replay">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="rp-body">
        <div class="rp-stage-wrap">
          <div class="rp-browser">
            <div class="rp-chrome"><span class="rp-dots"><span></span><span></span><span></span></span><span class="rp-url">${esc(url)}</span></div>
            <div class="rp-page ${RM ? 'reduced' : ''}" data-page>
              <div class="rp-scroll" data-pagescroll>
                <div class="rp-eyebrow">Private deal room</div>
                <div class="rp-h">SEO Growth Partnership</div>
                <div class="rp-sec"><div class="rp-sec-h">Executive summary</div><div class="rp-line" style="width:96%"></div><div class="rp-line" style="width:88%"></div><div class="rp-line" style="width:72%"></div></div>
                <div class="rp-sec"><div class="rp-sec-h">Projected ROI</div><div class="rp-kpis"><div class="rp-kpi"><b>+247%</b><small>organic / 6mo</small></div><div class="rp-kpi"><b>8.0×</b><small>return</small></div><div class="rp-kpi"><b>30d</b><small>first wins</small></div></div></div>
                <div class="rp-sec"><div class="rp-sec-h">Pricing</div><div class="rp-tiers"><div class="rp-tier"><span class="t">Growth</span><div class="p">$4,800</div></div><div class="rp-tier lead" data-lead><span class="t">Leadership · most viewed</span><div class="p">$11,500</div></div></div></div>
                <div class="rp-sec"><div class="rp-sec-h">Case studies</div><div class="rp-line" style="width:80%"></div><div class="rp-line" style="width:64%"></div></div>
                <div class="rp-sec"><div class="rp-sec-h">Scope &amp; timeline</div><div class="rp-line" style="width:90%"></div><div class="rp-line" style="width:55%"></div></div>
              </div>
              ${cursorSVG}
            </div>
          </div>
          <div class="rp-eventlabel"><span class="rp-live">●</span> <span class="lbl" data-label>Ready</span></div>
        </div>
        <aside class="rp-side">
          <div class="rp-side-h">Live session insights</div>
          <div class="rp-metrics">
            <div>
              <div class="rp-metric"><span class="k">Scroll depth</span><span class="v" data-m-depth>0%</span></div>
              <div class="rp-depth"><i data-depthbar></i></div>
            </div>
            <div class="rp-metric"><span class="k">Time on page</span><span class="v" data-m-time>0:00</span></div>
            <div class="rp-metric"><span class="k">Device</span><span class="v">${esc(d.replay.device)}</span></div>
            <div class="rp-metric"><span class="k">Intent score</span><span class="v" style="color:${stateColor(d.state)}">${d.score} · ${d.state}</span></div>
          </div>
          <div class="rp-side-h">Smart events</div>
          <div class="rp-chips" data-chips></div>
          <p style="font-size:11px;color:var(--mute);font-family:var(--mono);line-height:1.5;margin-top:auto">Demo motion plays in ~16s. Timestamp reflects the buyer's real ${esc(d.replay.time)} session.</p>
        </aside>
      </div>
      <div class="rp-transport">
        <button class="rp-pp" data-pp aria-label="Play replay">
          <svg data-pp-icon width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </button>
        <span class="rp-time"><span data-cur>0:00</span> / ${esc(d.replay.time)}</span>
        <div class="rp-track" data-track role="slider" tabindex="0" aria-label="Seek replay" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span class="rp-track-bar"></span>
          <span class="rp-track-fill" data-fill></span>
          ${rippleAt >= 0 ? `<span class="rp-track-mark" style="left:${rippleAt*100}%" title="Rage click"></span>` : ''}
          <span class="rp-track-knob" data-knob></span>
        </div>
        <button class="rp-speed" data-speed aria-label="Playback speed">1×</button>
      </div>
    </div>`;

    // chips
    const chipsEl = host.querySelector('[data-chips]');
    chipsEl.innerHTML = chips.map((c, i) =>
      `<button class="rp-chip ${c.hot ? 'hot' : ''}" data-chip="${i}">${esc(c.label)}</button>`).join('');
  }

  // --- playback wiring ---
  function applyFrame() {
    const page = host.querySelector('[data-page]');
    const cursor = host.querySelector('.rp-cursor');
    const scrollEl = host.querySelector('[data-pagescroll]');
    const label = host.querySelector('[data-label]');
    const fill = host.querySelector('[data-fill]');
    const knob = host.querySelector('[data-knob]');
    const track = host.querySelector('[data-track]');
    if (!page) return;

    // interpolate nodes
    let a = nodes[0], b = nodes[nodes.length - 1];
    for (let i = 0; i < nodes.length - 1; i++) {
      if (progress >= nodes[i].p && progress <= nodes[i + 1].p) { a = nodes[i]; b = nodes[i + 1]; break; }
    }
    const span = (b.p - a.p) || 1;
    const lt = Math.min(1, Math.max(0, (progress - a.p) / span));
    const x = a.x + (b.x - a.x) * lt;
    const y = a.y + (b.y - a.y) * lt;
    cursor.style.left = x + '%';
    cursor.style.top = y + '%';

    // page scroll
    const sf = a.sf + (b.sf - a.sf) * lt;
    const maxShift = Math.max(0, scrollEl.scrollHeight - page.clientHeight);
    scrollEl.style.transform = `translateY(${-(sf * maxShift)}px)`;

    // depth (monotonic)
    const depth = Math.round(a.depth + (b.depth - a.depth) * lt);
    maxDepth = Math.max(maxDepth, depth);
    host.querySelector('[data-m-depth]').textContent = maxDepth + '%';
    host.querySelector('[data-depthbar]').style.width = maxDepth + '%';

    // label = nearest passed node label
    let lab = nodes[0].label;
    nodes.forEach(n => { if (progress >= n.p) lab = n.label; });
    if (label.textContent !== lab) {
      label.style.opacity = '0';
      setTimeout(() => { label.textContent = lab; label.style.opacity = '1'; }, 120);
    }

    // two-clock timestamp
    const cur = realSecs * progress;
    host.querySelector('[data-cur]').textContent = fmt(cur);
    host.querySelector('[data-m-time]').textContent = fmt(cur);

    // transport
    fill.style.width = (progress * 100) + '%';
    knob.style.left = (progress * 100) + '%';
    track.setAttribute('aria-valuenow', Math.round(progress * 100));
    track.setAttribute('aria-valuetext', fmt(cur) + ' of ' + fmt(realSecs));

    // chips
    host.querySelectorAll('[data-chip]').forEach(ch => {
      const c = chips[+ch.dataset.chip];
      ch.classList.toggle('lit', progress >= c.at);
    });

    // rage ripple beat
    if (rippleAt >= 0 && progress >= rippleAt && progress < rippleAt + 0.02 && !host._raged) {
      host._raged = true;
      ripple(x, y);
      setTimeout(() => ripple(x + 1, y + 1), 160);
      setTimeout(() => ripple(x - 1, y), 320);
    }
    if (rippleAt >= 0 && progress < rippleAt) host._raged = false;
  }

  function ripple(xPct, yPct) {
    const page = host.querySelector('[data-page]'); if (!page) return;
    const r = document.createElement('span');
    r.className = 'rp-ripple';
    r.style.left = xPct + '%'; r.style.top = yPct + '%';
    page.appendChild(r);
    setTimeout(() => r.remove(), 620);
  }

  function setPlaying(on) {
    playing = on;
    const icon = host.querySelector('[data-pp-icon]');
    const pp = host.querySelector('[data-pp]');
    if (!icon) return;
    if (on) {
      icon.innerHTML = '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';
      pp.setAttribute('aria-label', 'Pause replay');
      lastTs = performance.now();
      raf = requestAnimationFrame(loop);
    } else {
      icon.innerHTML = '<path d="M8 5v14l11-7z"/>';
      pp.setAttribute('aria-label', 'Play replay');
      cancelAnimationFrame(raf);
    }
  }

  function loop(ts) {
    if (!playing) return;
    const dt = (ts - lastTs) / 1000; lastTs = ts;
    progress += (dt / ANIM) * speed;
    if (progress >= 1) { progress = 1; applyFrame(); setPlaying(false); return; }
    applyFrame();
    raf = requestAnimationFrame(loop);
  }

  function seek(p) { progress = Math.min(1, Math.max(0, p)); host._raged = progress > (rippleAt + 0.02); applyFrame(); }

  function wire() {
    host.querySelector('[data-close]').addEventListener('click', close);
    host.querySelector('[data-pp]').addEventListener('click', () => setPlaying(!playing));
    const speedBtn = host.querySelector('[data-speed]');
    const speeds = [1, 1.5, 2, 0.5];
    speedBtn.addEventListener('click', () => {
      const i = (speeds.indexOf(speed) + 1) % speeds.length;
      speed = speeds[i]; speedBtn.textContent = speed + '×';
    });
    const track = host.querySelector('[data-track]');
    const seekFromEvent = (e) => {
      const rect = track.getBoundingClientRect();
      seek((e.clientX - rect.left) / rect.width);
    };
    let dragging = false;
    track.addEventListener('mousedown', (e) => { dragging = true; setPlaying(false); seekFromEvent(e); });
    window.addEventListener('mousemove', (e) => { if (dragging) seekFromEvent(e); });
    window.addEventListener('mouseup', () => { dragging = false; });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); seek(progress + 0.05); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(progress - 0.05); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setPlaying(!playing); }
    });
    host.querySelectorAll('[data-chip]').forEach(ch => ch.addEventListener('click', () => {
      setPlaying(false); seek(chips[+ch.dataset.chip].at);
    }));
  }

  function trapKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = host.querySelectorAll('button, [tabindex]:not([tabindex="-1"]), a[href]');
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open(d) {
    ensureHost();
    deal = d;
    opener = document.activeElement;
    realSecs = parseSecs(d.replay.time);
    nodes = buildNodes(d);
    chips = buildChips(d);
    progress = 0; maxDepth = 0; speed = 1; host._raged = false;
    render(d);
    wire();
    host.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelectorAll('[data-app-root]').forEach(el => el.setAttribute('inert', ''));
    document.addEventListener('keydown', trapKey, true);
    applyFrame();
    requestAnimationFrame(() => {
      host.querySelector('[data-close]').focus();
      if (!RM) setPlaying(true); // reduced-motion opens PAUSED as a seekable filmstrip
    });
  }

  function close() {
    if (!host) return;
    setPlaying(false);
    host.classList.remove('open');
    document.body.style.overflow = '';
    document.querySelectorAll('[data-app-root]').forEach(el => el.removeAttribute('inert'));
    document.removeEventListener('keydown', trapKey, true);
    if (opener && opener.focus) opener.focus();
  }

  window.ReplayModal = { open, close };
})();
