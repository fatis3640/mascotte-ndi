/*!
 * Loby — Born in Code Lab, made to help.
 * Personnage d'interface animé : SVG + CSS, piloté par un petit moteur JS.
 * Aucune dépendance.
 *
 *   <script src="loby/loby.js" defer></script>        (charge loby.css tout seul)
 *   const loby = Loby.create('#slot', { state: 'calm' });
 *   loby.set('thinking');          // 12 états
 *   loby.point(document.querySelector('#envoyer'));
 *   loby.flash('proud', 2500);     // état temporaire, puis retour
 *   await loby.leave(); await loby.enter();
 *
 * Licence MIT.
 */
(function (window, document) {
  'use strict';
  if (window.Loby) return;

  const VERSION = '1.0.0';
  const SCRIPT = document.currentScript;

  /* =====================================================================
     1. Les 12 états
     ---------------------------------------------------------------------
     La pose (corps, bras, paupières, regard…) vit dans le CSS sous
     .loby[data-state="…"]. Ici : bouche, style des yeux, effets, et si
     le clignement automatique a un sens dans cet état.
     ===================================================================== */
  const STATES = Object.freeze({
    happy:     { mouth: 'smile',  eyes: 'normal', fx: 'none',     blink: true,  fr: 'heureuse' },
    excited:   { mouth: 'grin',   eyes: 'stars',  fx: 'sparkles', blink: false, fr: 'surexcitée' },
    curious:   { mouth: 'smirk',  eyes: 'normal', fx: 'none',     blink: true,  fr: 'curieuse' },
    surprised: { mouth: 'o',      eyes: 'tiny',   fx: 'shock',    blink: false, fr: 'surprise' },
    thinking:  { mouth: 'think',  eyes: 'normal', fx: 'thought',  blink: true,  fr: 'pensive' },
    helpful:   { mouth: 'open',   eyes: 'normal', fx: 'point',    blink: true,  fr: 'serviable' },
    shy:       { mouth: 'wobble', eyes: 'normal', fx: 'blush',    blink: true,  fr: 'timide' },
    tired:     { mouth: 'yawn',   eyes: 'normal', fx: 'tear',     blink: false, fr: 'fatiguée' },
    sleeping:  { mouth: 'snore',  eyes: 'normal', fx: 'zzz',      blink: false, fr: 'endormie' },
    hopeful:   { mouth: 'hope',   eyes: 'puppy',  fx: 'twinkle',  blink: true,  fr: 'pleine d’espoir' },
    calm:      { mouth: 'soft',   eyes: 'normal', fx: 'none',     blink: true,  fr: 'calme' },
    proud:     { mouth: 'proud',  eyes: 'normal', fx: 'shine',    blink: false, fr: 'fière' },
  });
  const NAMES = Object.freeze(Object.keys(STATES));
  // États « au repos » où Loby a le droit de s'occuper toute seule.
  const FIDGET_STATES = ['calm', 'happy', 'curious', 'hopeful'];

  const DEFAULTS = Object.freeze({
    state: 'calm',
    size: null,              // ex. '180px' (sinon --loby-size)
    interactive: true,       // bouton cliquable (clic, appui long, clavier)
    track: true,             // les yeux suivent le pointeur
    sketch: 'static',        // 'boil' (trait vivant) | 'static' | 'none'
    fidget: true,            // micro-occupations quand on la laisse tranquille
    enter: false,            // animation d'apparition au montage
    reducedMotion: 'auto',   // 'auto' (préférence système) | true | false
    label: 'Loby',
    injectCSS: true,
    cssHref: null,
  });

  /* =====================================================================
     2. Petits outils
     ===================================================================== */
  const f = (n) => Math.round(n * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now();
  function rng(seed) {
    return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  /** Courbe fermée lisse (Catmull-Rom → Bézier) passant par tous les points. */
  function smoothClosed(p) {
    const n = p.length;
    let d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' +
        f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }

  /**
   * Silhouette duveteuse : un cercle dont le bas s'effiloche en mèches.
   * Déterministe (graine fixe) : Loby a toujours exactement la même fourrure.
   */
  function fluffPath(cx, cy, R, seed) {
    const rand = rng(seed);
    const TUFTS = 15, STEP = 8, N = TUFTS * STEP, pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + Math.PI / TUFTS / 2;
      const s = Math.sin(a);                         // 1 = bas (y vers le bas)
      const low = Math.max(0, (s + 0.25) / 1.25);    // les mèches poussent en bas et sur les flancs
      const t = (i % STEP) / STEP;
      const spike = Math.pow(1 - Math.abs(2 * t - 1), 2.6);
      const r = R + (rand() - 0.5) * 1.3 + spike * (1.4 + 10 * Math.pow(low, 1.7));
      pts.push([cx + Math.cos(a) * r, cy + s * r]);
    }
    return smoothClosed(pts);
  }

  /** Étoile à 4 branches (scintillements, reflets). */
  function star(x, y, r) {
    const k = r * 0.28;
    return 'M' + x + ' ' + (y - r) + 'Q' + (x + k) + ' ' + (y - k) + ' ' + (x + r) + ' ' + y +
      'Q' + (x + k) + ' ' + (y + k) + ' ' + x + ' ' + (y + r) +
      'Q' + (x - k) + ' ' + (y + k) + ' ' + (x - r) + ' ' + y +
      'Q' + (x - k) + ' ' + (y - k) + ' ' + x + ' ' + (y - r) + 'Z';
  }

  /* =====================================================================
     3. Le dessin
     ---------------------------------------------------------------------
     viewBox 200 × 224. Hiérarchie (chaque niveau anime une seule chose) :
       rig  (apparition, clic, sursauts — Web Animations)
        └ pose (posture de l'état — transition CSS ressort)
           └ loop (boucle de l'état — keyframes CSS)
     Paupières, pupilles, sourcils, bras : idem, pilotés par des variables.
     ===================================================================== */
  const BODY_D = fluffPath(100, 120, 63, 7);

  function eye(side, cx, id) {
    return `
      <g transform="translate(${cx} 106)">
        <g class="lb-eye lb-eye--${side}">
          <ellipse class="lb-sclera" rx="15" ry="17"/>
          <g clip-path="url(#${id}-in)">
            <g class="lb-pupil">
              <circle class="lb-iris" r="9.6"/>
              <circle class="lb-glint" cx="3.7" cy="-4.1" r="3.3"/>
              <circle class="lb-glint lb-glint--sm" cx="-3.6" cy="3.9" r="1.5"/>
              <circle class="lb-glint lb-glint--puppy" cx="-2.8" cy="-5" r="1.7"/>
              <path class="lb-glint-star" d="${star(1.5, -1.5, 6.2)}"/>
            </g>
          </g>
          <ellipse class="lb-sclera-line" rx="15" ry="17"/>
          <g clip-path="url(#${id}-out)">
            <g class="lb-lid lb-lid--low">
              <path class="lb-lid-fill" d="M-22 64 H22 V30 Q0 14 -22 30 Z"/>
              <path class="lb-lid-edge lb-lid-edge--low" d="M-22 30 Q0 14 22 30"/>
            </g>
            <g class="lb-lid lb-lid--up">
              <path class="lb-lid-fill" d="M-22 -64 H22 V-26 Q0 -20 -22 -26 Z"/>
              <path class="lb-lid-edge" d="M-22 -26 Q0 -20 22 -26"/>
            </g>
          </g>
        </g>
      </g>`;
  }

  function arm(side, x, y) {
    return `
      <g transform="translate(${x} ${y})">
        <g class="lb-arm lb-arm--${side}">
          <g class="lb-arm-loop">
            <path class="lb-fur lb-stroke" d="M-7 -3 C-9 8 -9 19 -3.5 25 C0 28.5 6.5 27 8 21.5 C9.5 14 8 5 7 -3 Z"/>
            <path class="lb-stroke lb-thin" d="M-1 21 q2 2.5 5 1.5"/>
          </g>
        </g>
      </g>`;
  }

  function figureSVG(id) {
    return `
<svg class="lb-svg" viewBox="0 0 200 224" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${id}-body"><path d="${BODY_D}"/></clipPath>
    <clipPath id="${id}-in"><ellipse rx="15" ry="17"/></clipPath>
    <clipPath id="${id}-out"><ellipse rx="16.9" ry="18.9"/></clipPath>
    <filter id="${id}-sketch" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.038" numOctaves="2" seed="2" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>

  <ellipse class="lb-shadow" cx="100" cy="209" rx="50" ry="7"/>
  <g class="lb-fx-layer lb-fx-layer--back"></g>

  <g class="lb-rig">
   <g class="lb-pose">
    <g class="lb-loop">
     <g class="lb-ink">

      <!-- Pieds -->
      <ellipse class="lb-fur lb-stroke" cx="85" cy="196" rx="10" ry="6.5"/>
      <ellipse class="lb-fur lb-stroke" cx="115" cy="196" rx="10" ry="6.5"/>

      <!-- Mèche en accolade « { » : la signature Code Lab -->
      <g transform="translate(101 59)">
        <g class="lb-cow"><g class="lb-cow-loop">
          <path class="lb-fur lb-stroke lb-cow-tuft" d="M-9 3 C-11 -6 -8 -15 -1 -21 C5 -26 4 -33 -2 -33 C-6 -33 -7 -29 -4 -27 C-8 -28 -9 -34 -4 -37 C3 -40 11 -34 9 -25 C8 -18 3 -12 2 -6 C2 -2 4 1 7 3 Z"/>
          <path class="lb-stroke lb-thin" d="M-3 -2 C-4 -8 -2 -13 2 -17"/>
          <path class="lb-stroke lb-thin" d="M9 1 C12 -3 15 -4 18 -3"/>
        </g></g>
      </g>

      <!-- Corps -->
      <path class="lb-body lb-fur lb-stroke" d="${BODY_D}"/>
      <g clip-path="url(#${id}-body)">
        <ellipse class="lb-shade" cx="122" cy="156" rx="70" ry="52"/>
        <ellipse class="lb-light" cx="74" cy="76" rx="24" ry="13" transform="rotate(-24 74 76)"/>
      </g>
      <path class="lb-body-echo" d="${BODY_D}"/>
      <path class="lb-stroke lb-thin lb-tufts" d="M41 102 q5 3 9 0 M150 100 q5 3 9 -1 M78 64 q4 -4 8 -1 M112 62 q4 -2 7 1"/>

      <!-- Visage (léger parallaxe vers le pointeur) -->
      <g class="lb-face">
        <g transform="translate(77 81)"><path class="lb-brow lb-brow--l lb-stroke" d="M-8 2 Q0 -3 8 -1"/></g>
        <g transform="translate(123 81)"><path class="lb-brow lb-brow--r lb-stroke" d="M-8 -1 Q0 -3 8 2"/></g>
        ${eye('l', 77, id)}
        ${eye('r', 123, id)}

        <ellipse class="lb-cheek" cx="57" cy="127" rx="10" ry="5.5"/>
        <ellipse class="lb-cheek" cx="143" cy="127" rx="10" ry="5.5"/>
        <path class="lb-hatch lb-stroke lb-thin" d="M51 129 l4 -5 M56 130 l4 -5 M61 130 l4 -5 M137 130 l4 -5 M142 130 l4 -5 M147 129 l4 -5"/>

        <g class="lb-mouths">
          <path class="lb-m lb-m--smile lb-stroke" d="M91 131 Q100 140 109 131"/>
          <path class="lb-m lb-m--soft lb-stroke" d="M94 133 Q100 137.5 106 133"/>
          <path class="lb-m lb-m--proud lb-stroke" d="M88 130 Q100 144 112 130 M86.5 128 l3 3 M113.5 128 l-3 3"/>
          <path class="lb-m lb-m--smirk lb-stroke" d="M92 134 Q101 139 109 130"/>
          <path class="lb-m lb-m--think lb-stroke" d="M93 136 Q99 133 108 135"/>
          <path class="lb-m lb-m--wobble lb-stroke" d="M92 135 q2 -3 4 0 t4 0 t4 0 t4 0"/>
          <g class="lb-m lb-m--grin">
            <path class="lb-mouth-in lb-stroke" d="M87 129 Q100 131 113 129 Q111 147 100 148 Q89 147 87 129 Z"/>
            <path class="lb-tongue" d="M93 143 Q100 137 107 143 Q103 147.4 100 147.5 Q96 147.4 93 143 Z"/>
          </g>
          <g class="lb-m lb-m--open">
            <path class="lb-mouth-in lb-stroke" d="M92 131 Q100 133 108 131 Q106 141 100 141.5 Q94 141 92 131 Z"/>
            <path class="lb-tongue" d="M95.5 138.5 Q100 135.5 104.5 138.5 Q100 141.3 95.5 138.5 Z"/>
          </g>
          <g class="lb-m lb-m--hope">
            <path class="lb-mouth-in lb-stroke" d="M95 132 Q100 133.5 105 132 Q104 139 100 139.5 Q96 139 95 132 Z"/>
          </g>
          <ellipse class="lb-m lb-m--o lb-mouth-in lb-stroke" cx="100" cy="137" rx="5" ry="6.5"/>
          <ellipse class="lb-m lb-m--snore lb-mouth-in lb-stroke" cx="100" cy="136" rx="3" ry="2.4"/>
          <g class="lb-m lb-m--yawn">
            <path class="lb-yawn-rest lb-stroke" d="M95 135 Q100 136.5 105 135"/>
            <ellipse class="lb-yawn-open lb-mouth-in lb-stroke" cx="100" cy="138" rx="8" ry="10"/>
          </g>
        </g>

        <circle class="lb-bubble" cx="113" cy="131" r="6"/>
      </g>

      <!-- Écharpe violette -->
      <g class="lb-scarf">
        <g transform="translate(134 167)">
          <g class="lb-tail lb-tail--b">
            <path class="lb-scarf-fill lb-stroke" d="M2 0 C9 9 15 20 19 31 L31 25 C25 15 17 5 9 -2 Z"/>
            <path class="lb-scarf-stripe" d="M9 12 L19 7 M14 21 L24 16"/>
            <path class="lb-stroke lb-thin" d="M20 32 l1 5 M24 30 l2 5 M28 28 l3 4"/>
          </g>
          <g class="lb-tail lb-tail--a">
            <path class="lb-scarf-fill lb-stroke" d="M-6 2 C-8 14 -9 26 -11 38 L3 40 C4 28 6 14 6 2 Z"/>
            <path class="lb-scarf-stripe" d="M-8 17 L5 18 M-9.5 28 L4 29"/>
            <path class="lb-stroke lb-thin" d="M-9 40 l-1 5 M-4 41 l0 5 M1 41 l1 5"/>
          </g>
        </g>
        <path class="lb-scarf-fill lb-stroke" d="M40 146 Q100 173 160 146 L162 159 Q100 191 38 159 Z"/>
        <path class="lb-scarf-stripe" d="M44 153 Q100 180 156 153"/>
        <ellipse class="lb-scarf-fill lb-scarf-knot lb-stroke" cx="134" cy="167" rx="9" ry="7.5"/>
        <path class="lb-stroke lb-thin" d="M130 163 q4 3 8 1"/>
      </g>

      <path class="lb-stroke lb-thin lb-tufts" d="M82 183 l3 5 l3 -5 M108 185 l3 5 l3 -5"/>

      ${arm('l', 56, 166)}
      ${arm('r', 144, 166)}
     </g>
    </g>
   </g>
  </g>

  <!-- Effets -->
  <g class="lb-fx-layer">
    <g class="lb-fx lb-fx--sparkles">
      <path style="--d:0s"   d="${star(28, 62, 8)}"/>
      <path style="--d:.35s" d="${star(172, 70, 7)}"/>
      <path style="--d:.7s"  d="${star(20, 136, 5)}"/>
      <path style="--d:.2s"  d="${star(180, 146, 6)}"/>
      <path style="--d:.55s" d="${star(150, 24, 5)}"/>
    </g>
    <g class="lb-fx lb-fx--shock lb-stroke">
      <path d="M160 28 L156 52 M154 61 l0 .5"/>
      <path d="M36 56 l-9 -7 M30 74 l-11 -2 M165 64 l9 -5 M170 80 l11 0"/>
    </g>
    <g class="lb-fx lb-fx--thought">
      <circle class="lb-fill-paper lb-stroke" cx="146" cy="74" r="3"/>
      <circle class="lb-fill-paper lb-stroke" cx="157" cy="59" r="4.5"/>
      <g class="lb-cloud">
        <path class="lb-fill-paper lb-stroke" d="M152 38 C146 37 145 28 152 26 C152 18 162 15 167 20 C171 13 183 14 184 22 C192 22 194 32 187 35 C189 42 179 46 174 41 C170 46 159 45 158 40 C156 41 153 40 152 38 Z"/>
        <text class="lb-code" x="169" y="34" text-anchor="middle">{ }</text>
      </g>
    </g>
    <g class="lb-fx lb-fx--point lb-stroke">
      <path d="M184 112 q6 6 0 12 M191 108 q9 10 0 20"/>
    </g>
    <g class="lb-fx lb-fx--blush">
      <path class="lb-sweat lb-stroke" d="M156 70 C159 76 160 79 157 81.5 C155 83 152 82 152 79 C152 77 154 74 156 70 Z"/>
    </g>
    <g class="lb-fx lb-fx--tear">
      <path class="lb-sweat lb-stroke" d="M58 112 C61 118 62 121 59 123.5 C57 125 54 124 54 121 C54 119 56 116 58 112 Z"/>
    </g>
    <g class="lb-fx lb-fx--zzz lb-stroke">
      <path style="--d:0s"   d="M136 66 h8 l-8 9 h8"/>
      <path style="--d:1.1s" d="M136 66 h10 l-10 11 h10"/>
      <path style="--d:2.2s" d="M136 66 h12 l-12 13 h12"/>
    </g>
    <g class="lb-fx lb-fx--twinkle">
      <path style="--d:0s"  d="${star(46, 84, 5)}"/>
      <path style="--d:.9s" d="${star(156, 90, 4)}"/>
    </g>
    <g class="lb-fx lb-fx--shine">
      <path class="lb-shine-big" d="${star(150, 40, 11)}"/>
      <path style="--d:.6s" d="${star(54, 44, 5)}"/>
    </g>
  </g>
</svg>`;
  }

  /* =====================================================================
     4. CSS : injecté automatiquement à côté du script
     ===================================================================== */
  function ensureCSS(opts) {
    if (!opts.injectCSS) return;
    if (document.querySelector('link[data-loby-css], link[href*="loby.css"]')) return;
    const href = opts.cssHref ||
      (SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/loby(\.min)?\.js(\?.*)?$/, 'loby.css') : null);
    if (!href || (SCRIPT && href === SCRIPT.src)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-loby-css', '');
    document.head.appendChild(link);
  }

  /* =====================================================================
     5. Pointeur partagé : un seul écouteur pour toutes les instances
     ===================================================================== */
  const live = new Set();
  let pointer = null, frame = 0, listening = false;

  function onMove(e) {
    pointer = { x: e.clientX, y: e.clientY };
    if (!frame) frame = requestAnimationFrame(flush);
  }
  function onOut(e) {
    if (e.relatedTarget) return;
    pointer = null;
    if (!frame) frame = requestAnimationFrame(flush);
  }
  function flush() {
    frame = 0;
    live.forEach((inst) => inst._track(pointer));
  }
  function listenPointer() {
    if (listening) return;
    listening = true;
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    document.addEventListener('pointerout', onOut, { passive: true });
  }

  const reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /* =====================================================================
     6. Une instance
     ===================================================================== */
  let uid = 0;

  function Instance(target, options) {
    const host = typeof target === 'string' ? document.querySelector(target) : target;
    if (!host) throw new Error('Loby : élément hôte introuvable');
    this.opts = Object.assign({}, DEFAULTS, options || {});
    ensureCSS(this.opts);

    this.id = 'loby' + (++uid);
    this.base = STATES[this.opts.state] ? this.opts.state : 'calm';
    this.state = this.base;
    this.timers = {};
    this.pokes = [];
    this.lookUntil = 0;
    this.lastTouch = now();
    this.visible = true;
    this.gone = false;
    this._seed = 1;
    this._listeners = [];

    const root = document.createElement(this.opts.interactive ? 'button' : 'div');
    root.className = 'loby';
    if (this.opts.interactive) {
      root.type = 'button';
      root.classList.add('loby--interactive');
    } else {
      root.setAttribute('role', 'img');
    }
    root.setAttribute('data-sketch', this.opts.sketch);
    if (this.opts.size) root.style.setProperty('--loby-size', this.opts.size);
    root.innerHTML = figureSVG(this.id);
    host.appendChild(root);

    const q = (s) => root.querySelector(s);
    this.el = root;
    this.svg = q('.lb-svg');
    this.rig = q('.lb-rig');
    this.shadow = q('.lb-shadow');
    this.cow = q('.lb-cow-loop');
    this.armL = q('.lb-arm--l');
    this.armR = q('.lb-arm--r');
    this.bubble = q('.lb-bubble');
    this.fxLayer = q('.lb-fx-layer');
    this.turb = q('feTurbulence');
    if (this.opts.sketch !== 'none') q('.lb-ink').setAttribute('filter', 'url(#' + this.id + '-sketch)');

    this._applyState(this.state, true);
    this._setupMotionPref();
    this._bind();
    this._observe();

    if (this.opts.track) { listenPointer(); }
    live.add(this);

    this._scheduleBlink();
    this._scheduleFidget();
    this._boil();
    if (this.opts.enter) this.enter();
  }

  const P = Instance.prototype;

  /* ---------- États ---------- */

  /** Change l'état de fond de Loby. */
  P.set = function (state, opts) {
    if (!STATES[state]) { console.warn('Loby : état inconnu', state); return this; }
    this.base = state;
    clearTimeout(this.timers.flash);
    if (state !== 'helpful' && !(opts && opts.keepPoint)) this.el.removeAttribute('data-point');
    this._show(state);
    return this;
  };

  /** État temporaire (réaction), puis retour à l'état de fond. */
  P.flash = function (state, ms) {
    if (!STATES[state]) return this;
    clearTimeout(this.timers.flash);
    this._show(state);
    this.timers.flash = setTimeout(() => this._show(this.base), ms || 2000);
    return this;
  };

  P._show = function (state) {
    const prev = this.state;
    if (prev === state) {
      // Rejouer les états « événement » (un 2e « bravo » doit se voir).
      if (state === 'surprised' || state === 'excited' || state === 'proud') {
        this.el.removeAttribute('data-state');
        void this.el.offsetWidth;
        this.el.setAttribute('data-state', state);
      }
      return;
    }
    this.state = state;
    this._applyState(state);
    if (!this.still && this.visible && !this.gone) {
      // Principe d'animation : on cligne et on se tasse un peu en changeant
      // d'expression, comme un vrai visage. La mèche suit avec un temps de retard.
      if (state !== 'sleeping' && prev !== 'sleeping') this.blink();
      this._squash(0.05);
      this._jiggle();
    }
    this._emit('state', { state, previous: prev });
  };

  P._applyState = function (state) {
    const s = STATES[state];
    const el = this.el;
    el.setAttribute('data-state', state);
    el.setAttribute('data-mouth', s.mouth);
    el.setAttribute('data-eyes', s.eyes);
    el.setAttribute('data-fx', s.fx);
    const label = this.opts.label + ', ' + s.fr;
    el.setAttribute('aria-label', this.opts.interactive ? label + '. Appuyer pour lui faire coucou.' : label);
    if (state === 'sleeping') this.bubble.classList.remove('is-popped');
  };

  /** Pointer un élément (ou 'left' / 'right') : Loby passe en mode serviable. */
  P.point = function (target) {
    let side = target;
    if (target && target.getBoundingClientRect) {
      const a = target.getBoundingClientRect(), b = this.svg.getBoundingClientRect();
      side = (a.left + a.width / 2) < (b.left + b.width / 2) ? 'left' : 'right';
      this.lookAt(target, 4000);
    }
    this.el.setAttribute('data-point', side === 'left' ? 'left' : 'right');
    this.set('helpful', { keepPoint: true });
    return this;
  };

  /* ---------- Regard ---------- */

  P._track = function (p) {
    if (!this.opts.track || this.still || !this.visible || this.gone) return;
    if (now() < this.lookUntil) return;
    this._gazeAt(p);
  };

  P._gazeAt = function (p) {
    const st = this.el.style;
    if (!p) {
      st.setProperty('--lxL', 0); st.setProperty('--lxR', 0); st.setProperty('--ly', 0);
      this.el.classList.remove('is-near');
      return;
    }
    const r = this.svg.getBoundingClientRect();
    if (!r.width) return;
    const k = r.width / 200;
    const ey = r.top + 106 * k;
    const span = r.width * 1.1;
    // Chaque œil vise pour lui-même : survolez son nez, il louche.
    const g = (ex) => {
      const dx = p.x - ex;
      return clamp(dx / (Math.abs(dx) + span * 0.35) * 1.25, -1, 1);
    };
    const dy = p.y - ey;
    st.setProperty('--lxL', g(r.left + 77 * k).toFixed(3));
    st.setProperty('--lxR', g(r.left + 123 * k).toFixed(3));
    st.setProperty('--ly', clamp(dy / (Math.abs(dy) + span * 0.35) * 1.25, -1, 1).toFixed(3));
    const near = Math.hypot(p.x - (r.left + r.width / 2), p.y - ey) < r.width * 0.45;
    this.el.classList.toggle('is-near', near);
  };

  /** Regarder un point { x, y } ou un élément pendant `ms`. */
  P.lookAt = function (target, ms) {
    let p = target;
    if (target && target.getBoundingClientRect) {
      const r = target.getBoundingClientRect();
      p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    this.lookUntil = now() + (ms || 2500);
    this._gazeAt(p);
    clearTimeout(this.timers.look);
    this.timers.look = setTimeout(() => { this.lookUntil = 0; this._gazeAt(pointer); }, ms || 2500);
    return this;
  };

  /* ---------- Clignement ---------- */

  P.blink = function () {
    const el = this.el;
    el.classList.remove('is-blink-open');
    el.classList.add('is-blink');
    setTimeout(() => {
      el.classList.remove('is-blink');
      el.classList.add('is-blink-open');
      setTimeout(() => el.classList.remove('is-blink-open'), 180);
    }, 95);
    return this;
  };

  P._scheduleBlink = function () {
    clearTimeout(this.timers.blink);
    this.timers.blink = setTimeout(() => {
      if (STATES[this.state].blink && !this.still && this.visible && !this.gone && !document.hidden) {
        this.blink();
        if (Math.random() < 0.18) setTimeout(() => this.blink(), 300);
      }
      this._scheduleBlink();
    }, 2200 + Math.random() * 4200);
  };

  /* ---------- Mouvements secondaires (Web Animations) ---------- */

  P._anim = function (node, frames, o) {
    if (!node.animate || this.still) return null;
    return node.animate(frames, Object.assign({ easing: 'ease-out' }, o));
  };

  P._squash = function (amt) {
    if (this.rigAnim && this.rigAnim.playState === 'running' && this.rigBusy) return;
    this._anim(this.rig, [
      { transform: 'none' },
      { transform: `scale(${1 + amt}, ${1 - amt * 1.4})`, offset: 0.35 },
      { transform: `scale(${1 - amt * 0.5}, ${1 + amt * 0.6})`, offset: 0.7 },
      { transform: 'none' },
    ], { duration: 360 });
  };

  P._jiggle = function (big) {
    const a = big ? 22 : 12;
    this._anim(this.cow, [
      { transform: 'rotate(0deg)' },
      { transform: `rotate(${-a}deg)`, offset: 0.2 },
      { transform: `rotate(${a * 0.7}deg)`, offset: 0.45 },
      { transform: `rotate(${-a * 0.35}deg)`, offset: 0.7 },
      { transform: `rotate(${a * 0.12}deg)`, offset: 0.86 },
      { transform: 'rotate(0deg)' },
    ], { duration: big ? 900 : 700, easing: 'linear', composite: 'add' });
  };

  P._rig = function (frames, o) {
    if (this.rigAnim) this.rigAnim.cancel();
    this.rigBusy = true;
    const a = this._anim(this.rig, frames, o);
    this.rigAnim = a;
    if (!a) { this.rigBusy = false; return Promise.resolve(); }
    return a.finished.then(() => { this.rigBusy = false; }, () => { this.rigBusy = false; });
  };

  /** Petit nuage de poussière (apparition, saut). */
  P._puff = function (count) {
    if (this.still) return;
    for (let i = 0; i < count; i++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      const dir = i % 2 ? 1 : -1;
      const x = 100 + dir * (30 + Math.random() * 20);
      c.setAttribute('cx', x); c.setAttribute('cy', 206); c.setAttribute('r', 4 + Math.random() * 4);
      c.setAttribute('class', 'lb-puff');
      this.fxLayer.appendChild(c);
      const a = c.animate([
        { transform: 'translate(0,0) scale(.4)', opacity: 0.9 },
        { transform: `translate(${dir * (14 + Math.random() * 12)}px, ${-6 - Math.random() * 8}px) scale(1.4)`, opacity: 0 },
      ], { duration: 650 + Math.random() * 250, easing: 'ease-out' });
      a.onfinish = () => c.remove();
    }
  };

  /** Cœurs dessinés qui s'envolent (câlin, coucou). */
  P._hearts = function (count) {
    if (this.still) return;
    for (let i = 0; i < count; i++) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const x = 100 + (Math.random() - 0.5) * 90, y = 70 + Math.random() * 30;
      h.setAttribute('d', `M${x} ${y + 5} C${x - 9} ${y - 2} ${x - 6} ${y - 10} ${x} ${y - 5} C${x + 6} ${y - 10} ${x + 9} ${y - 2} ${x} ${y + 5} Z`);
      h.setAttribute('class', 'lb-heart');
      this.fxLayer.appendChild(h);
      const dx = (Math.random() - 0.5) * 30;
      const a = h.animate([
        { transform: 'translate(0,0) scale(.3)', opacity: 0 },
        { transform: `translate(${dx * 0.4}px,-10px) scale(1.15)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${dx}px,-44px) scale(.9)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 400, delay: i * 120, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'backwards' });
      a.onfinish = () => h.remove();
    }
  };

  /* ---------- Interactions ---------- */

  /** Réaction à un clic / tap / Entrée. */
  P.poke = function () {
    this.lastTouch = now();
    if (this.gone) return this;

    if (this.state === 'sleeping') {
      // Elle dort : la bulle éclate, elle ouvre un œil… et se rendort.
      this.bubble.classList.add('is-popped');
      this.el.classList.add('is-stir');
      this._squash(0.06);
      clearTimeout(this.timers.stir);
      this.timers.stir = setTimeout(() => {
        this.el.classList.remove('is-stir');
        this.bubble.classList.remove('is-popped');
      }, 1500);
      this._emit('poke', { state: this.state });
      return this;
    }

    const t = now();
    this.pokes = this.pokes.filter((p) => t - p < 1600);
    this.pokes.push(t);

    if (this.pokes.length >= 5) {
      // Trop de chatouilles : elle se cache, toute rouge.
      this.pokes = [];
      this.flash('shy', 2400);
      this._emit('tickled', {});
      return this;
    }

    this._rig([
      { transform: 'none' },
      { transform: 'scale(1.12, .84)', offset: 0.22 },
      { transform: 'translateY(-10px) scale(.93, 1.08)', offset: 0.5 },
      { transform: 'scale(1.04, .96)', offset: 0.78 },
      { transform: 'none' },
    ], { duration: 560, easing: 'cubic-bezier(.3,.7,.4,1)' });
    this._jiggle(true);
    this._giggle(700);
    this._hearts(1 + (Math.random() < 0.4 ? 1 : 0));
    this._emit('poke', { state: this.state });
    return this;
  };

  P._giggle = function (ms) {
    const el = this.el;
    el.classList.add('is-poked');
    el.setAttribute('data-mouth', 'grin');
    clearTimeout(this.timers.giggle);
    this.timers.giggle = setTimeout(() => {
      el.classList.remove('is-poked');
      el.setAttribute('data-mouth', STATES[this.state].mouth);
    }, ms);
  };

  /** Appui long : un câlin. */
  P.hug = function () {
    this.lastTouch = now();
    if (this.state === 'sleeping' || this.gone) return this;
    const el = this.el;
    el.classList.add('is-hug');
    el.setAttribute('data-mouth', 'proud');
    this._hearts(3);
    this._rig([
      { transform: 'none' },
      { transform: 'scale(1.06, .94)', offset: 0.3 },
      { transform: 'rotate(-4deg) scale(1.03, .97)', offset: 0.55 },
      { transform: 'rotate(4deg) scale(1.03, .97)', offset: 0.8 },
      { transform: 'none' },
    ], { duration: 1300, easing: 'ease-in-out' });
    clearTimeout(this.timers.hug);
    this.timers.hug = setTimeout(() => {
      el.classList.remove('is-hug');
      el.setAttribute('data-mouth', STATES[this.state].mouth);
    }, 1500);
    this._emit('hug', {});
    return this;
  };

  P._bind = function () {
    const el = this.el;
    const add = (t, type, fn, o) => { t.addEventListener(type, fn, o); this._listeners.push([t, type, fn, o]); };
    if (this.opts.interactive) {
      let press = 0, hugged = false;
      add(el, 'pointerdown', (e) => {
        if (e.button) return;
        hugged = false;
        clearTimeout(press);
        press = setTimeout(() => { hugged = true; this.hug(); }, 650);
      });
      const cancel = () => clearTimeout(press);
      add(el, 'pointerup', cancel);
      add(el, 'pointerleave', cancel);
      add(el, 'pointercancel', cancel);
      add(el, 'contextmenu', (e) => { if (hugged) e.preventDefault(); });
      add(el, 'click', (e) => {
        if (hugged) { hugged = false; e.preventDefault(); return; }
        this.poke();
      });
    }
    add(document, 'visibilitychange', () => this._boil());
  };

  /* ---------- Occupations spontanées ---------- */

  P._scheduleFidget = function () {
    clearTimeout(this.timers.fidget);
    this.timers.fidget = setTimeout(() => {
      const quiet = now() - this.lastTouch > 7000;
      if (this.opts.fidget && quiet && !this.still && this.visible && !this.gone && !document.hidden &&
          FIDGET_STATES.indexOf(this.state) !== -1) {
        this.fidget();
      }
      this._scheduleFidget();
    }, 6500 + Math.random() * 7000);
  };

  /** Joue une petite occupation au hasard (ou celle demandée). */
  P.fidget = function (name) {
    const list = ['look', 'hop', 'scarf', 'cowlick', 'stretch'];
    name = name || list[Math.floor(Math.random() * list.length)];
    if (name === 'look') {
      const r = this.svg.getBoundingClientRect();
      const y = r.top + r.height * 0.4;
      this.lookAt({ x: r.left - r.width, y }, 900);
      setTimeout(() => this.lookAt({ x: r.right + r.width, y: y - 20 }, 900), 900);
      setTimeout(() => this.blink(), 1750);
    } else if (name === 'hop') {
      this._rig([
        { transform: 'none' },
        { transform: 'scale(1.08, .9)', offset: 0.2 },
        { transform: 'translateY(-14px) scale(.95, 1.06)', offset: 0.5 },
        { transform: 'scale(1.06, .93)', offset: 0.8 },
        { transform: 'none' },
      ], { duration: 620, easing: 'ease-in-out' });
      this._jiggle(true);
    } else if (name === 'scarf') {
      // Elle réajuste son écharpe d'un petit geste.
      this._anim(this.armR, [
        { offset: 0.3, transform: 'translate(-8px,-6px) rotate(150deg)' },
        { offset: 0.5, transform: 'translate(-8px,-2px) rotate(140deg)' },
        { offset: 0.7, transform: 'translate(-8px,-6px) rotate(150deg)' },
      ], { duration: 1400, easing: 'ease-in-out' });
      this._anim(this.el.querySelector('.lb-tail--a'), [
        { transform: 'rotate(0deg)' }, { transform: 'rotate(8deg)', offset: 0.5 }, { transform: 'rotate(0deg)' },
      ], { duration: 1400, composite: 'add' });
    } else if (name === 'cowlick') {
      this._jiggle(true);
    } else if (name === 'stretch') {
      this._rig([
        { transform: 'none' },
        { transform: 'translateY(-4px) scale(.94, 1.09)', offset: 0.45 },
        { transform: 'translateY(-4px) scale(.95, 1.08)', offset: 0.6 },
        { transform: 'scale(1.05, .95)', offset: 0.85 },
        { transform: 'none' },
      ], { duration: 1300, easing: 'ease-in-out' });
    } else if (name === 'wave') {
      this._anim(this.armL, [
        { offset: 0.2, transform: 'rotate(150deg)' },
        { offset: 0.35, transform: 'rotate(125deg)' },
        { offset: 0.5, transform: 'rotate(155deg)' },
        { offset: 0.65, transform: 'rotate(125deg)' },
        { offset: 0.8, transform: 'rotate(150deg)' },
      ], { duration: 1500, easing: 'ease-in-out' });
    }
    return this;
  };

  /* ---------- Apparition / disparition ---------- */

  P.enter = function () {
    this.gone = false;
    this.el.classList.remove('is-gone');
    if (this.still) return Promise.resolve();
    this._anim(this.shadow, [
      { transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 },
    ], { duration: 500, easing: 'ease-out' });
    setTimeout(() => this._puff(6), 380);
    const p = this._rig([
      { transform: 'translateY(-60px) scale(.3)', opacity: 0 },
      { transform: 'translateY(0) scale(.9, 1.12)', opacity: 1, offset: 0.42 },
      { transform: 'scale(1.16, .82)', offset: 0.56 },
      { transform: 'translateY(-8px) scale(.95, 1.06)', offset: 0.74 },
      { transform: 'scale(1.03, .97)', offset: 0.88 },
      { transform: 'none', opacity: 1 },
    ], { duration: 950, easing: 'ease-out' });
    this._jiggle(true);
    setTimeout(() => { if (this.state !== 'sleeping') this.fidget('wave'); }, 700);
    this._emit('enter', {});
    return p;
  };

  P.leave = function () {
    if (this.gone) return Promise.resolve();
    const done = () => { this.gone = true; this.el.classList.add('is-gone'); this._emit('leave', {}); };
    if (this.still) { done(); return Promise.resolve(); }
    this._anim(this.shadow, [{ transform: 'scale(1)' }, { transform: 'scale(0)', opacity: 0 }],
      { duration: 600, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { this.cancel(); };
    setTimeout(() => this._puff(8), 330);
    return this._rig([
      { transform: 'none', opacity: 1 },
      { transform: 'scale(1.12, .86)', offset: 0.28 },
      { transform: 'translateY(-26px) scale(.86, 1.14)', opacity: 1, offset: 0.55 },
      { transform: 'translateY(6px) scale(0)', opacity: 0 },
    ], { duration: 620, easing: 'ease-in', fill: 'forwards' }).then(() => {
      done();
      if (this.rigAnim) this.rigAnim.cancel();
    });
  };

  /* ---------- Trait « vivant » (line boil) ---------- */

  P._boil = function () {
    clearInterval(this.timers.boil);
    if (this.opts.sketch !== 'boil' || this.still || document.hidden) return;
    this.timers.boil = setInterval(() => {
      if (!this.visible || this.gone) return;
      this._seed = this._seed % 4 + 1;
      this.turb.setAttribute('seed', this._seed);
    }, 150);
  };

  P.configure = function (o) {
    Object.assign(this.opts, o || {});
    if ('sketch' in o) {
      this.el.setAttribute('data-sketch', this.opts.sketch);
      const ink = this.el.querySelector('.lb-ink');
      if (this.opts.sketch === 'none') ink.removeAttribute('filter');
      else ink.setAttribute('filter', 'url(#' + this.id + '-sketch)');
      this._boil();
    }
    if ('track' in o) {
      if (this.opts.track) listenPointer(); else this._gazeAt(null);
    }
    if ('reducedMotion' in o) this._setupMotionPref();
    return this;
  };

  /* ---------- Mouvement réduit, visibilité ---------- */

  P._setupMotionPref = function () {
    const pref = this.opts.reducedMotion;
    const apply = () => {
      this.still = pref === true || (pref === 'auto' && !!(reduceMQ && reduceMQ.matches));
      this.el.classList.toggle('is-still', this.still);
      if (this.still) this._gazeAt(null);
      this._boil();
    };
    if (reduceMQ && !this._mqBound) {
      this._mqBound = true;
      const fn = () => { if (this.opts.reducedMotion === 'auto') apply(); };
      if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', fn);
      else if (reduceMQ.addListener) reduceMQ.addListener(fn);
      this._mqFn = fn;
    }
    apply();
  };

  P._observe = function () {
    if (!('IntersectionObserver' in window)) return;
    this.io = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      this.el.classList.toggle('is-paused', !this.visible);
    });
    this.io.observe(this.el);
  };

  /* ---------- Événements ---------- */

  P._emit = function (name, detail) {
    this.el.dispatchEvent(new CustomEvent('loby:' + name, { detail, bubbles: true }));
  };

  P.on = function (name, fn) {
    const h = (e) => fn(e.detail, e);
    this.el.addEventListener('loby:' + name, h);
    return () => this.el.removeEventListener('loby:' + name, h);
  };

  P.destroy = function () {
    Object.keys(this.timers).forEach((k) => { clearTimeout(this.timers[k]); clearInterval(this.timers[k]); });
    this._listeners.forEach(([t, type, fn, o]) => t.removeEventListener(type, fn, o));
    if (this._mqFn && reduceMQ) {
      if (reduceMQ.removeEventListener) reduceMQ.removeEventListener('change', this._mqFn);
      else if (reduceMQ.removeListener) reduceMQ.removeListener(this._mqFn);
    }
    if (this.io) this.io.disconnect();
    live.delete(this);
    this.el.remove();
  };

  /* =====================================================================
     7. API publique
     ===================================================================== */
  window.Loby = Object.freeze({
    version: VERSION,
    states: NAMES,
    labels: Object.freeze(NAMES.reduce((o, k) => { o[k] = STATES[k].fr; return o; }, {})),
    create: (target, options) => new Instance(target, options),
  });
})(window, document);
