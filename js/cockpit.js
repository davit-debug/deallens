/* ============================================================
   DealLens — cockpit renderer (vanilla JS)
   Renders the 3-column deal intelligence cockpit and wires
   selection -> re-render + ring re-animation. The front end
   only maps server score -> color/state; it never computes it.
   ============================================================ */
(function () {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));

  /* ---- small inline icons ---- */
  const I = {
    mask: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12c0-3 3-5 9-5s9 2 9 5-3 5-9 5-9-2-9-5Z"/><circle cx="8.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="15.5" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12 4 4 10-10"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    clarity: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></svg>',
    spark: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    arrow: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  function railRow(d) {
    const sc = stateClass(d.state);
    return `
    <button class="deal-row" role="option" aria-selected="false" data-id="${d.id}" tabindex="-1">
      <div class="deal-row-top">
        ${d.anonymous ? `<span class="deal-mask" title="Anonymous">${I.mask}</span>` : ''}
        ${d.live ? `<span class="pulse" aria-hidden="true"><i></i></span>` : ''}
        <span class="deal-name">${esc(d.company)}</span>
        <span class="deal-score-pill pill-${sc}">${d.score}</span>
      </div>
      <div class="deal-sub">
        <span>${esc(d.industry)}</span>
        <span class="state" style="color:${stateColor(d.state)}">${d.live ? 'LIVE · ' : ''}${d.state}</span>
      </div>
      <div class="score-bar"><i data-bar style="width:0%;background:${stateColor(d.state)}"></i></div>
    </button>`;
  }

  function roomHTML(d) {
    const acct = d.anonymous ? 'UNIDENTIFIED ACCOUNT' : d.company.toUpperCase();
    const roi = OFFER.roi.map(r => `
      <div class="roi-card">
        <div class="roi-k ${r.accent}">${r.k}</div>
        <div class="roi-label">${esc(r.label)}</div>
        <div class="roi-sub">${esc(r.sub)}</div>
      </div>`).join('');
    const price = OFFER.pricing.map(p => `
      <div class="price-card ${p.featured ? 'feat' : ''}">
        ${p.ribbon ? `<span class="price-ribbon">${esc(p.ribbon)}</span>` : ''}
        <div class="price-name">${esc(p.name)}</div>
        <div class="price-amt"><b>${esc(p.price)}</b><span>${esc(p.cadence)}</span></div>
        <div class="price-blurb">${esc(p.blurb)}</div>
        <ul class="price-points">${p.points.map(pt => `<li>${I.check}<span>${esc(pt)}</span></li>`).join('')}</ul>
      </div>`).join('');
    const cases = OFFER.cases.map(c => `
      <div class="case-card">
        <div class="case-stat">${esc(c.stat)}</div>
        <div class="case-name">${esc(c.name)}</div>
        <div class="case-sub">${esc(c.sub)}</div>
      </div>`).join('');
    const scope = OFFER.scope.map(s => `
      <div class="scope-item">
        <div class="scope-phase">${esc(s.phase)}</div>
        <div><div class="scope-title">${esc(s.title)}</div><div class="scope-detail">${esc(s.detail)}</div></div>
      </div>`).join('');
    const trk = `<span class="tracked">Tracked</span>`;

    return `
    <div class="room-prepared">
      <span>Prepared for · <b>${esc(acct)}</b></span>
      ${d.live ? `<span class="tag tag-hot"><span class="pulse" aria-hidden="true"><i></i></span> Viewing now</span>` : `<span class="tag">Private room</span>`}
    </div>
    <div class="room-scroll">
      <div class="room-body">
        <div>
          <div class="eyebrow" style="margin-bottom:14px">Private deal room</div>
          <h2 class="room-title">${esc(OFFER.title)}</h2>
        </div>

        <section class="block" data-block="summary">
          <div class="block-head"><span class="block-h">Executive summary</span>${trk}</div>
          <p class="block-lead">${esc(OFFER.summary)}</p>
        </section>

        <section class="block" data-block="roi">
          <div class="block-head"><span class="block-h">Projected ROI</span>${trk}</div>
          <div class="roi-grid">${roi}</div>
        </section>

        <section class="block" data-block="pricing">
          <div class="block-head"><span class="block-h">Pricing</span>${trk}</div>
          <div class="price-grid">${price}</div>
        </section>

        <section class="block" data-block="cases">
          <div class="block-head"><span class="block-h">Case studies</span>${trk}</div>
          <div class="case-grid">${cases}</div>
        </section>

        <section class="block" data-block="scope">
          <div class="block-head"><span class="block-h">Scope &amp; timeline</span>${trk}</div>
          <div class="scope-list">${scope}</div>
        </section>

        <section class="block" data-block="approve">
          <div class="approve">
            <div>
              <div class="block-h" style="margin-bottom:6px">Approve</div>
              <p>Ready to move? Approve to start the audit this week.</p>
            </div>
            <button class="btn btn-primary on-teal">Approve the offer</button>
          </div>
        </section>
      </div>
    </div>`;
  }

  function intelHTML(d) {
    const col = stateColor(d.state);
    const ringColor = d.state === 'HOT' ? 'var(--hot)' : d.state === 'WARM' ? 'var(--amber)' : 'var(--cold)';
    const journey = d.journey.map((e, i) => {
      const cls = [e.peak ? 'peak' : '', e.skip ? 'skip' : '', e.live ? 'live' : ''].filter(Boolean).join(' ');
      return `
      <div class="tl-item ${cls}" style="--i:${i}">
        <span class="tl-dot"></span>
        <div class="tl-time">${esc(e.t)}</div>
        <div class="tl-title">${esc(e.title)}${e.live ? ` <span class="pulse" aria-hidden="true" style="margin-left:4px"><i></i></span>` : ''}</div>
        ${e.sub ? `<div class="tl-sub">${esc(e.sub)}</div>` : ''}
        ${e.dwell ? `<span class="tl-dwell">⏱ ${esc(e.dwell)}</span>` : ''}
      </div>`;
    }).join('');

    const why = d.breakdown.map(b => `
      <div class="why-row"><span class="f">${esc(b.f)}</span><span class="v ${b.v > 0 ? 'pos' : 'zero'}">${b.v > 0 ? '+' : ''}${b.v}</span></div>`).join('');

    const chips = d.close.chips.map(c =>
      `<button class="btn btn-sm ${c.primary ? 'btn-primary on-teal' : ''}" data-chip="${esc(c.label)}">${esc(c.label)}</button>`).join('');

    return `
    <div class="intel-card" data-id-card>
      <div class="intel-label">Identity</div>
      <div class="id-top">
        <div class="id-name">${d.anonymous ? 'Unidentified visitor' : esc(d.company)}</div>
        <span class="id-badge ${d.identified ? 'identified' : 'anon'}">${d.identity.label}</span>
      </div>
      <ul class="id-source">${d.identity.source.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    </div>

    <div class="intel-card">
      <div class="intel-label">Intent</div>
      <div class="ring-wrap">
        <div class="ring">
          <svg width="116" height="116" viewBox="0 0 116 116">
            <circle cx="58" cy="58" r="50" fill="none" stroke="var(--line-2)" stroke-width="9"/>
            <circle data-ring cx="58" cy="58" r="50" fill="none" stroke="${ringColor}" stroke-width="9"
              stroke-linecap="round" stroke-dasharray="${(2*Math.PI*50).toFixed(1)}" stroke-dashoffset="${(2*Math.PI*50).toFixed(1)}"
              style="filter:drop-shadow(0 0 6px ${ringColor}66)"/>
          </svg>
          <div class="ring-num"><b data-ring-num>0</b><span>/ 100</span></div>
        </div>
        <div class="ring-side">
          <div class="ring-state" style="color:${col}">${d.state} lead</div>
          <p class="ring-note">${esc(d.note)}</p>
          <button class="why-toggle" aria-expanded="false" data-why-toggle>Why this score ${I.arrow}</button>
        </div>
      </div>
      <div class="why-box" data-why hidden>${why}</div>
    </div>

    <div class="intel-card">
      <div class="intel-label">Full journey</div>
      <div class="timeline" data-timeline>${journey}</div>
    </div>

    <div class="intel-card">
      <div class="intel-label">Session replay</div>
      <button class="replay-thumb" data-replay aria-label="Open Microsoft Clarity session replay for ${esc(d.company)}">
        <span class="replay-brand">${I.clarity} Microsoft Clarity</span>
        <span class="frame"><span class="bar" style="width:70%"></span><span class="bar" style="width:50%"></span><span class="bar" style="width:84%"></span><span class="bar" style="width:38%"></span><span class="bar" style="width:62%"></span></span>
        <span class="replay-play"><i>${I.play}</i></span>
        <span class="replay-scrub"><i></i></span>
      </button>
    </div>

    <div class="intel-card teal-edge">
      <div class="close-head">${I.spark}<span class="ai">AI close move</span></div>
      <div class="close-headline">${esc(d.close.headline)}</div>
      <p class="close-body">${esc(d.close.body)}</p>
      <div class="close-chips">${chips}</div>
    </div>`;
  }

  function animateRing(root, d) {
    const ring = root.querySelector('[data-ring]');
    const num = root.querySelector('[data-ring-num]');
    if (!ring || !num) return;
    const C = 2 * Math.PI * 50;
    const target = d.score / 100;
    if (RM) {
      ring.style.transition = 'none';
      ring.style.strokeDashoffset = (C * (1 - target)).toFixed(1);
      num.textContent = d.score;
      return;
    }
    ring.style.transition = 'none';
    ring.style.strokeDashoffset = C;
    void ring.getBoundingClientRect();
    requestAnimationFrame(() => {
      ring.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)';
      ring.style.strokeDashoffset = (C * (1 - target)).toFixed(1);
    });
    const start = performance.now(), dur = 1100;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      num.textContent = Math.round(d.score * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function animateBars(railEl) {
    railEl.querySelectorAll('.deal-row').forEach(row => {
      const d = DEALS.find(x => x.id === row.dataset.id);
      const bar = row.querySelector('[data-bar]');
      if (bar && d) requestAnimationFrame(() => { bar.style.width = d.score + '%'; });
    });
  }

  /* ---- public init ---- */
  function init(container, opts = {}) {
    opts = Object.assign({ initial: DEALS[0].id, onReplay: null }, opts);
    container.innerHTML = `
      <div class="cockpit" role="application" aria-label="DealLens cockpit">
        <div class="cockpit-pane rail">
          <div class="pane-head"><span class="pane-title">Active deal rooms</span><span class="pane-meta">${DEALS.length} live</span></div>
          <div class="rail-list" role="listbox" aria-label="Active deal rooms" tabindex="0" data-rail></div>
        </div>
        <div class="cockpit-pane room" data-room></div>
        <div class="cockpit-pane intel"><div class="pane-head"><span class="pane-title">Intelligence</span><span class="pane-meta" data-intel-meta></span></div><div class="intel-scroll" data-intel></div></div>
      </div>`;

    const railEl = container.querySelector('[data-rail]');
    const roomEl = container.querySelector('[data-room]');
    const intelEl = container.querySelector('[data-intel]');
    const intelMeta = container.querySelector('[data-intel-meta]');
    railEl.innerHTML = DEALS.map(railRow).join('');
    animateBars(railEl);

    let current = null;

    function select(id, focus) {
      const d = DEALS.find(x => x.id === id);
      if (!d) return;
      current = id;
      railEl.querySelectorAll('.deal-row').forEach(r => {
        const on = r.dataset.id === id;
        r.setAttribute('aria-selected', on ? 'true' : 'false');
        r.tabIndex = on ? 0 : -1;
        if (on && focus) r.focus();
      });
      roomEl.innerHTML = roomHTML(d);
      intelEl.innerHTML = intelHTML(d);
      intelMeta.textContent = d.identified ? 'identified' : 'anonymous';
      animateRing(intelEl, d);

      intelEl.querySelector('[data-why-toggle]')?.addEventListener('click', (e) => {
        const box = intelEl.querySelector('[data-why]');
        const open = box.hasAttribute('hidden');
        box.toggleAttribute('hidden', !open);
        e.currentTarget.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      intelEl.querySelector('[data-replay]')?.addEventListener('click', () => {
        if (typeof opts.onReplay === 'function') opts.onReplay(d);
      });
      intelEl.querySelectorAll('[data-chip]').forEach(ch => ch.addEventListener('click', () => {
        const orig = ch.innerHTML;
        ch.innerHTML = I.check + ' Done';
        ch.disabled = true;
        setTimeout(() => { ch.innerHTML = orig; ch.disabled = false; }, 1600);
      }));
    }

    railEl.addEventListener('click', (e) => {
      const row = e.target.closest('.deal-row'); if (row) select(row.dataset.id, false);
    });
    railEl.addEventListener('keydown', (e) => {
      const ids = DEALS.map(x => x.id);
      let idx = ids.indexOf(current);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select(ids[(idx + 1) % ids.length], true); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select(ids[(idx - 1 + ids.length) % ids.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); select(ids[0], true); }
      else if (e.key === 'End') { e.preventDefault(); select(ids[ids.length - 1], true); }
    });

    select(opts.initial, false);
    return { select, getCurrent: () => current };
  }

  window.Cockpit = { init };
})();
