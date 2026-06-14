/* ============================================================
   DealLens — theme Tweaks panel (host protocol)
   Applies an accent theme, persists per-session (localStorage)
   for cross-page consistency, and writes the file default back
   through the Tweaks host protocol.
   ============================================================ */
(function () {
  const THEMES = [
    { id: 'aperture',    name: 'Aperture',    sub: 'Teal · Sky',       a: '#5eead4', b: '#38bdf8' },
    { id: 'iceline',     name: 'Iceline',     sub: 'Cyan · Blue',      a: '#67e8f9', b: '#38bdf8' },
    { id: 'aurora',      name: 'Aurora',      sub: 'Emerald · Green',  a: '#6ee7b7', b: '#34d399' },
    { id: 'ultraviolet', name: 'Ultraviolet', sub: 'Violet · Indigo',  a: '#c4b5fd', b: '#a78bfa' },
    { id: 'royal',       name: 'Royal',       sub: 'Azure · Indigo',   a: '#93c5fd', b: '#6366f1' },
  ];
  const KEY = 'dl-theme';
  const MODE_KEY = 'dl-mode';
  const DEFAULT = window.DL_THEME_DEFAULT || 'aperture';
  const DEFAULT_MODE = window.DL_MODE_DEFAULT || 'dark';

  function current() {
    try { return localStorage.getItem(KEY) || DEFAULT; } catch (e) { return DEFAULT; }
  }
  function currentMode() {
    try { return localStorage.getItem(MODE_KEY) || DEFAULT_MODE; } catch (e) { return DEFAULT_MODE; }
  }
  function apply(id) {
    if (id && id !== 'aperture') document.documentElement.setAttribute('data-theme', id);
    else document.documentElement.removeAttribute('data-theme');
  }
  function applyMode(m) {
    if (m === 'cream') document.documentElement.setAttribute('data-mode', 'cream');
    else document.documentElement.removeAttribute('data-mode');
  }

  // build panel
  const panel = document.createElement('div');
  panel.className = 'tw-panel';
  panel.setAttribute('aria-label', 'Tweaks');
  panel.innerHTML = `
    <div class="tw-head" data-drag>
      <span class="tw-title">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>
        Tweaks
      </span>
      <button class="tw-close" data-close aria-label="Close tweaks">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="tw-body">
      <div class="tw-label">Accent theme</div>
      ${THEMES.map(t => `
        <button class="tw-opt" role="button" aria-pressed="false" data-theme-opt="${t.id}">
          <span class="tw-swatch" style="background:linear-gradient(135deg, ${t.a}, ${t.b})"></span>
          <span class="tw-opt-text"><span class="tw-opt-name">${t.name}</span><span class="tw-opt-sub">${t.sub}</span></span>
          <span class="tw-check"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12 4 4 10-10"/></svg></span>
        </button>`).join('')}
      <div class="tw-label" style="margin-top:12px">Background</div>
      <div class="tw-modes" role="group" aria-label="Background mode">
        <button class="tw-mode" aria-pressed="true" data-mode-opt="dark">
          <span class="tw-mode-chip" style="background:linear-gradient(135deg,#0a0d13,#121826)"></span> Dark
        </button>
        <button class="tw-mode" aria-pressed="false" data-mode-opt="cream">
          <span class="tw-mode-chip" style="background:linear-gradient(135deg,#ffffff,#ece8de)"></span> Cream
        </button>
      </div>
      <div class="tw-note">Warm heat colors (hot / warm / cold) stay fixed — they signal buyer intent, not brand.</div>
    </div>`;
  document.body.appendChild(panel);

  function syncSelected() {
    const cur = current();
    panel.querySelectorAll('[data-theme-opt]').forEach(b =>
      b.setAttribute('aria-pressed', b.dataset.themeOpt === cur ? 'true' : 'false'));
    const m = currentMode();
    panel.querySelectorAll('[data-mode-opt]').forEach(b =>
      b.setAttribute('aria-pressed', b.dataset.modeOpt === m ? 'true' : 'false'));
  }
  syncSelected();

  panel.querySelectorAll('[data-mode-opt]').forEach(btn => btn.addEventListener('click', () => {
    const m = btn.dataset.modeOpt;
    applyMode(m);
    try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
    syncSelected();
    try { window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { mode: m } }, '*'); } catch (e) {}
  }));

  panel.querySelectorAll('[data-theme-opt]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.themeOpt;
    apply(id);
    try { localStorage.setItem(KEY, id); } catch (e) {}
    syncSelected();
    try { window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { theme: id } }, '*'); } catch (e) {}
  }));

  // drag to reposition
  (function () {
    const head = panel.querySelector('[data-drag]');
    let sx, sy, sr, sb, on = false;
    head.addEventListener('mousedown', (e) => {
      if (e.target.closest('[data-close]')) return;
      on = true; head.classList.add('drag');
      const r = panel.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; sr = window.innerWidth - r.right; sb = window.innerHeight - r.bottom;
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!on) return;
      panel.style.right = Math.max(8, sr - (e.clientX - sx)) + 'px';
      panel.style.bottom = Math.max(8, sb - (e.clientY - sy)) + 'px';
    });
    window.addEventListener('mouseup', () => { on = false; head.classList.remove('drag'); });
  })();

  // host protocol — listener first, then announce
  window.addEventListener('message', (e) => {
    const t = e.data && e.data.type;
    if (t === '__activate_edit_mode') panel.classList.add('open');
    else if (t === '__deactivate_edit_mode') panel.classList.remove('open');
  });
  panel.querySelector('[data-close]').addEventListener('click', () => {
    panel.classList.remove('open');
    try { window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*'); } catch (e) {}
  });
  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}

  // make sure live theme + mode match stored (in case another page changed them)
  apply(current());
  applyMode(currentMode());
})();
