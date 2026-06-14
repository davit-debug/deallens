/* ============================================================
   DealLens — marketing page behavior
   ============================================================ */
(function () {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // nav border on scroll
  const nav = document.querySelector('.nav');
  const onScroll = () => { if (nav) nav.classList.toggle('scrolled', window.scrollY > 10); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // scroll reveals (staggered)
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const els = e.target.dataset.revealGroup
          ? [...e.target.children] : [e.target];
        els.forEach((el, i) => {
          el.classList.add('reveal');
          setTimeout(() => el.classList.add('in'), RM ? 0 : i * 80);
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(el => {
    if (!el.dataset.revealGroup) el.classList.add('reveal');
    io.observe(el);
  });

  // hero mini-score count-up
  const scoreEl = document.querySelector('[data-countup]');
  if (scoreEl) {
    const target = +scoreEl.dataset.countup;
    if (RM) { scoreEl.textContent = target; }
    else {
      const heroIO = new IntersectionObserver((ents) => {
        ents.forEach(ent => {
          if (ent.isIntersecting) {
            const start = performance.now(), dur = 1300;
            const tick = (now) => {
              const p = Math.min(1, (now - start) / dur);
              scoreEl.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
            heroIO.disconnect();
          }
        });
      }, { threshold: 0.4 });
      heroIO.observe(scoreEl);
    }
  }

  // embed cockpit + wire replay
  const mount = document.getElementById('demo-cockpit');
  if (mount && window.Cockpit) {
    const api = window.Cockpit.init(mount, {
      initial: 'northwind',
      onReplay: (deal) => window.ReplayModal && window.ReplayModal.open(deal),
    });
    // "replay demo" buttons jump to demo + open Northwind replay
    document.querySelectorAll('[data-replay-demo]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('demo').scrollIntoView ? null : null;
        const demo = document.getElementById('demo');
        if (demo) window.scrollTo({ top: demo.offsetTop - 40, behavior: RM ? 'auto' : 'smooth' });
        api.select('northwind', false);
        setTimeout(() => { const d = window.DEALS.find(x => x.id === 'northwind'); window.ReplayModal.open(d); }, RM ? 0 : 650);
      });
    });
  }
})();
