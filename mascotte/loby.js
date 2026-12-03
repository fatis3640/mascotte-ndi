/*!
 * Loby — petite huppe d'aide (étape 1 : rendu idle / success).
 * API : Loby.init({lang, position}), Loby.setState(s), Loby.hide(), Loby.show()
 */
(function (window, document) {
  'use strict';
  if (window.Loby) return;

  const STATES = ['idle', 'success'];
  let el = null;

  // Une plume de crête : dessinée pointant vers le haut depuis (47,22).
  const feather = '<g class="lb-f"><path d="M47 22 C43.4 14,43.8 4,47 -2 C50.2 4,50.6 14,47 22Z" fill="url(#lb-plume)"/></g>';

  const SVG = `
<svg class="lb-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="lb-plume" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2="-2">
      <stop offset="0" stop-color="#e9a46c"/><stop offset=".64" stop-color="#f0b47e"/>
      <stop offset=".64" stop-color="#fff"/><stop offset=".74" stop-color="#fff"/>
      <stop offset=".74" stop-color="#2b1f1c"/><stop offset="1" stop-color="#2b1f1c"/>
    </linearGradient>
    <linearGradient id="lb-stripes" x1="0" y1="0" x2="1" y2=".55">
      <stop offset="0" stop-color="#2b1f1c"/><stop offset=".2" stop-color="#2b1f1c"/>
      <stop offset=".2" stop-color="#fffaf3"/><stop offset=".3" stop-color="#fffaf3"/>
      <stop offset=".3" stop-color="#2b1f1c"/><stop offset=".48" stop-color="#2b1f1c"/>
      <stop offset=".48" stop-color="#fffaf3"/><stop offset=".58" stop-color="#fffaf3"/>
      <stop offset=".58" stop-color="#2b1f1c"/><stop offset=".76" stop-color="#2b1f1c"/>
      <stop offset=".76" stop-color="#fffaf3"/><stop offset=".86" stop-color="#fffaf3"/>
      <stop offset=".86" stop-color="#2b1f1c"/><stop offset="1" stop-color="#2b1f1c"/>
    </linearGradient>
  </defs>
  <ellipse class="lb-shadow" cx="49" cy="93" rx="19" ry="3" fill="#2b1f1c" opacity=".14"/>
  <g class="lb-bird"><g class="lb-breath">
    <g class="lb-tail">
      <path d="M31 70 L13 79 L16 85 L34 77Z" fill="#2b1f1c"/>
      <path d="M22 75 L24 80" stroke="#fffaf3" stroke-width="2.4"/>
    </g>
    <g class="lb-legs" stroke="var(--lb-leg)" stroke-width="2.2" stroke-linecap="round" fill="none">
      <path d="M44 82 V90 M41 90 H47"/><path d="M55 82 V90 M52 90 H58"/>
    </g>
    <ellipse cx="48" cy="66" rx="23" ry="20" fill="var(--lb-body)"/>
    <ellipse cx="53" cy="70" rx="14" ry="13" fill="var(--lb-belly)"/>
    <g class="lb-wing">
      <path d="M31 57 C36 50,49 53,52 62 C50 73,39 79,29 76 C24 70,26 62,31 57Z" fill="url(#lb-stripes)"/>
    </g>
    <g class="lb-nod"><g class="lb-head">
      <g class="lb-crest">${feather.repeat(5)}</g>
      <circle cx="50" cy="40" r="20" fill="var(--lb-body)"/>
      <path class="lb-beak" d="M56 46 C64 46,72 50,79 57 C71 52,63 50,56 50Z" fill="var(--lb-beak)"/>
      <ellipse cx="41" cy="48" rx="3.6" ry="2.2" fill="var(--lb-cheek)" opacity=".7"/>
      <ellipse cx="61" cy="53" rx="2.6" ry="1.9" fill="var(--lb-cheek)" opacity=".7"/>
      <g class="lb-eyes-open">
        <g class="lb-eye"><circle cx="44" cy="39" r="7" fill="#fff"/><circle cx="45" cy="39.5" r="5" fill="var(--lb-ink)"/><circle cx="46.8" cy="37.4" r="1.7" fill="#fff"/></g>
        <g class="lb-eye"><circle cx="59" cy="39" r="6" fill="#fff"/><circle cx="60" cy="39.5" r="4.3" fill="var(--lb-ink)"/><circle cx="61.5" cy="37.6" r="1.5" fill="#fff"/></g>
      </g>
      <g class="lb-eyes-happy" stroke="var(--lb-ink)" stroke-width="2.4" stroke-linecap="round" fill="none">
        <path d="M38.5 41 Q44 34 49.5 41"/><path d="M54.5 41 Q59 35 63.5 41"/>
      </g>
    </g></g>
  </g></g>
</svg>`;

  function init(opts) {
    opts = opts || {};
    if (el) return api;
    el = document.createElement('div');
    el.className = 'loby';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Loby');
    el.dataset.pos = opts.position || 'bottom-right';
    el.dataset.state = 'idle';
    if (opts.lang === 'ar') el.dir = 'rtl';
    el.innerHTML = SVG;
    document.body.appendChild(el);
    return api;
  }

  function setState(s) {
    if (!el || STATES.indexOf(s) < 0) return;
    // Relance l'animation si on redemande le même état.
    el.dataset.state = '';
    void el.offsetWidth;
    el.dataset.state = s;
  }

  const api = {
    init,
    setState,
    hide() { if (el) el.hidden = true; },
    show() { if (el) el.hidden = false; },
  };
  window.Loby = api;
})(window, document);
