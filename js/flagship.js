/* ============================================================
   DealLens — FLAGSHIP behavior
   Hero "living intelligence" instrument + signal ticker +
   scroll motion + embedded cockpit.
   ============================================================ */
(function () {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- nav border on scroll ---- */
  const nav = $('.nav-f');
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- signal ticker (built from the four deals) ---- */
  (function ticker() {
    const track = $('[data-ticker]');
    if (!track || !window.DEALS) return;
    const sigText = {
      northwind: 'Pricing viewed 4× · returned today',
      meridian: 'Read case studies closely',
      caspian: '40s mobile session · bounced at Scope',
      anon: 'Viewing pricing repeatedly · no form yet',
    };
    const one = window.DEALS.map(d => {
      const sc = d.state.toLowerCase();
      const name = d.anonymous ? 'Unidentified visitor' : d.company;
      return `<span class="sig">${d.live ? '<span class="pulse" aria-hidden="true"><i></i></span> ' : ''}<b>${name}</b> · ${sigText[d.id]} · <span class="s ${sc}">${d.state} ${d.score}</span></span>`;
    }).join('');
    track.innerHTML = one + one; // duplicate for seamless loop
  })();

  /* ---- the hero instrument ---- */
  (function instrument() {
    const root = $('[data-console]');
    if (!root) return;
    const d = (window.DEALS || []).find(x => x.id === 'northwind') || { score: 92 };

    // ring
    const ring = $('[data-c-ring]', root), num = $('[data-c-num]', root);
    const C = 2 * Math.PI * 64;
    function drawRing() {
      const target = d.score / 100;
      if (RM) { ring.style.strokeDashoffset = (C * (1 - target)).toFixed(1); num.textContent = d.score; return; }
      ring.style.transition = 'none'; ring.style.strokeDashoffset = C; void ring.getBoundingClientRect();
      requestAnimationFrame(() => {
        ring.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(.16,1,.3,1)';
        ring.style.strokeDashoffset = (C * (1 - target)).toFixed(1);
      });
      const t0 = performance.now(), dur = 1500;
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        num.textContent = Math.round(d.score * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    }

    // heat sparkline (intent over visits)
    const path = $('[data-spark]', root), area = $('[data-spark-area]', root);
    const pts = [18, 30, 26, 52, 64, 80, 92];
    const W = 240, H = 46, pad = 3;
    const coords = pts.map((v, i) => {
      const x = pad + (i / (pts.length - 1)) * (W - pad * 2);
      const y = H - pad - (v / 100) * (H - pad * 2);
      return [x, y];
    });
    const line = coords.map((c, i) => (i ? 'L' : 'M') + c[0].toFixed(1) + ' ' + c[1].toFixed(1)).join(' ');
    if (path) { path.setAttribute('d', line);
      const len = path.getTotalLength();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = RM ? 0 : len;
    }
    if (area) area.setAttribute('d', line + ` L${(W-pad).toFixed(1)} ${H} L${pad} ${H} Z`);

    // streaming telemetry
    const rows = $$('[data-tel] .c-tel-row', root);

    // typing close move
    const moveEl = $('[data-move]', root);
    const moveText = 'Northwind viewed Pricing 4× and returned today — call within the hour, lead with the Leadership tier.';
    function typeMove() {
      if (!moveEl) return;
      if (RM) { moveEl.textContent = moveText; return; }
      moveEl.innerHTML = '<span class="caret"></span>';
      let i = 0;
      const caret = '<span class="caret"></span>';
      (function step() {
        i++;
        moveEl.innerHTML = moveText.slice(0, i).replace(/&/g, '&amp;').replace(/</g, '&lt;') + caret;
        if (i < moveText.length) setTimeout(step, 18 + Math.random() * 26);
        else setTimeout(() => { moveEl.innerHTML = moveText.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }, 1400);
      })();
    }

    function run() {
      drawRing();
      if (path && !RM) requestAnimationFrame(() => {
        path.style.transition = 'stroke-dashoffset 1.6s ease .3s'; path.style.strokeDashoffset = 0;
      });
      rows.forEach((r, i) => setTimeout(() => r.classList.add('in'), RM ? 0 : 600 + i * 320));
      setTimeout(typeMove, RM ? 0 : 600 + rows.length * 320 + 200);
    }

    // run when hero enters (it's on load, so just run shortly after)
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(root);
    } else run();
  })();

  /* ---- scroll reveals ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const kids = e.target.hasAttribute('data-rv-group') ? [...e.target.children] : [e.target];
      kids.forEach((el, i) => { el.classList.add('rv'); setTimeout(() => el.classList.add('in'), RM ? 0 : i * 90); });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  $$('[data-rv]').forEach(el => { if (!el.hasAttribute('data-rv-group')) el.classList.add('rv'); io.observe(el); });

  /* ---- count-up metrics ---- */
  $$('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const dec = el.dataset.dec ? parseInt(el.dataset.dec) : 0;
    if (RM) { el.textContent = target.toFixed(dec) + suffix; return; }
    const cio = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      const t0 = performance.now(), dur = 1400;
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
      cio.disconnect();
    }, { threshold: 0.5 });
    cio.observe(el);
  });

  /* ---- embed cockpit ---- */
  const mount = $('#demo-cockpit-f');
  if (mount && window.Cockpit) {
    const api = window.Cockpit.init(mount, { initial: 'northwind', onReplay: (deal) => window.ReplayModal && window.ReplayModal.open(deal) });
    $$('[data-replay-demo]').forEach(btn => btn.addEventListener('click', () => {
      const demo = $('#demo'); if (demo) window.scrollTo({ top: demo.offsetTop - 30, behavior: RM ? 'auto' : 'smooth' });
      api.select('northwind', false);
      setTimeout(() => window.ReplayModal.open(window.DEALS.find(x => x.id === 'northwind')), RM ? 0 : 700);
    }));
  }
})();
