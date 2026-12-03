/*!
 * Loby — petite huppe d'aide.
 * Intégration : <link rel="stylesheet" href="mascotte/loby.css"> + <script src="mascotte/loby.js"></script>
 * API : Loby.init({lang, position}), Loby.notify(event, data), Loby.setLevel(0-3), Loby.clippy(on),
 *       Loby.minimize(on), Loby.mute(), Loby.hide(), Loby.show()
 */
(function (window, document) {
  'use strict';
  if (window.Loby) return;

  const STATES = ['idle', 'observing', 'thinking', 'helping', 'warning', 'success', 'sleeping', 'muted'];
  const FIELD = 'input, textarea, select';
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Une plume de crête : dessinée pointant vers le haut depuis (47,22).
  const feather = '<g class="lb-f"><path d="M47 22 C43.4 14,43.8 4,47 -2 C50.2 4,50.6 14,47 22Z" fill="url(#lb-plume)"/></g>';
  // Paupière : grand rectangle couleur corps, découpé par l'œil, qui descend.
  const lid = (clip, x) => `<g clip-path="url(#${clip})"><g class="lb-lid"><g class="lb-blink">
      <rect x="${x}" y="-1" width="18" height="47" fill="var(--lb-body)"/>
      <path d="M${x} 46 H${x + 18}" stroke="var(--lb-ink)" stroke-width="1.6"/></g></g></g>`;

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
    <clipPath id="lb-cl1"><circle cx="44" cy="39" r="7"/></clipPath>
    <clipPath id="lb-cl2"><circle cx="59" cy="39" r="6"/></clipPath>
  </defs>
  <ellipse class="lb-shadow" cx="49" cy="93" rx="19" ry="3" fill="#2b1f1c" opacity=".14"/>
  <g class="lb-flip">
  <g class="lb-bird"><g class="lb-lean"><g class="lb-breath">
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
        <g class="lb-eye"><circle cx="44" cy="39" r="7" fill="#fff"/><g class="lb-pup"><circle cx="45" cy="39.5" r="5" fill="var(--lb-ink)"/><circle cx="46.8" cy="37.4" r="1.7" fill="#fff"/></g>${lid('lb-cl1', 36)}</g>
        <g class="lb-eye"><circle cx="59" cy="39" r="6" fill="#fff"/><g class="lb-pup"><circle cx="60" cy="39.5" r="4.3" fill="var(--lb-ink)"/><circle cx="61.5" cy="37.6" r="1.5" fill="#fff"/></g>${lid('lb-cl2', 52)}</g>
      </g>
      <g class="lb-eyes-happy" stroke="var(--lb-ink)" stroke-width="2.4" stroke-linecap="round" fill="none">
        <path d="M38.5 41 Q44 34 49.5 41"/><path d="M54.5 41 Q59 35 63.5 41"/>
      </g>
      <g class="lb-eyes-closed" stroke="var(--lb-ink)" stroke-width="2.2" stroke-linecap="round" fill="none">
        <path d="M38.5 39 Q44 44 49.5 39"/><path d="M54.5 39 Q59 43.5 63.5 39"/>
      </g>
    </g></g>
  </g></g></g>
  <g class="lb-dots" fill="var(--lb-ink)"><circle cx="72" cy="24" r="1.8"/><circle cx="78" cy="18" r="2.3"/><circle cx="85" cy="12" r="2.8"/></g>
  </g>
  <g class="lb-zz" fill="var(--lb-ink)" font-family="system-ui, sans-serif" font-weight="700">
    <text x="66" y="18" font-size="9">z</text><text x="66" y="18" font-size="11">z</text><text x="66" y="18" font-size="13">Z</text>
  </g>
</svg>`;

  /* ---------- Textes (fr / en / ar) ---------- */
  const I18N = {
    fr: {
      need: 'Ce champ est obligatoire.',
      needX: { name: 'Il manque ton nom ici.', email: 'Il manque ton adresse e-mail.', password: 'Choisis un mot de passe.' },
      email: 'Il manque un morceau : nom@exemple.fr',
      short: (n) => `Au moins ${n} caractères, s'il te plaît.`,
      pattern: "Le format attendu n'est pas respecté.",
      bad: "Cette valeur n'est pas acceptée.",
      why: {
        need: 'Sans ce champ, le formulaire ne pourra pas être envoyé.',
        email: "Une adresse ressemble à nom@domaine.fr : un @, un domaine avec un point, pas d'espace.",
        short: (n) => `${n} caractères ou plus, c'est beaucoup plus dur à deviner pour un pirate.`,
        pattern: 'Regarde l’exemple du champ : la saisie doit suivre exactement ce modèle.',
        bad: 'Vérifie les caractères tapés : la valeur ne correspond pas à ce que le champ attend.',
        typo: "Le domaine ressemble à une faute de frappe : avec, aucun e-mail ne t'arriverait.",
      },
      sent: "C'est tout bon !",
      mute: 'Silence', unmute: 'Réactiver', hide: 'Masquer', close: 'Fermer', label: 'Loby, options',
      menu: 'Options de Loby', min: 'Réduire', restore: 'Loby réduite : agrandir',
      level: 'Discrète ↔ Bavarde', levels: ['Discrète', 'Normale', 'Attentive', 'Bavarde'],
      typo: (s) => `Tu voulais dire ${s} ?`, fix: 'Corriger', altl: (a) => `Alt+L puis Entrée : ${a}.`,
      good: 'Parfait.',
      clippy: 'Mode Clippy', stop: 'Arrêter', clippyOn: 'Mode Clippy : je vais être pénible exprès.', clippyOff: 'Ouf. Mode Clippy coupé.',
      nag: ["On dirait que tu remplis un formulaire ! Besoin d'aide ?", 'Tu tapes quelque chose ! Je peux aider ?', 'Tu es sûr de ce que tu écris ?', 'Coucou ! Je suis toujours là !', 'Besoin d’aide ? Et maintenant ?'],
      welcome: (n) => n ? `Bienvenue sur la page « ${n} ».` : 'Bienvenue !', pageHelp: "Clique sur moi si tu as besoin d'aide.",
      pages: {
        accueil: ['Bienvenue ! Je suis Loby.', "Clique sur moi si tu as besoin de quelque chose."],
        inscription: ["Bienvenue sur l'inscription.", 'Remplis les champs : je te signale ce qui manque.'],
        connexion: ['Content de te revoir.', 'Je reste discrète pendant que tu te connectes.'],
        contact: ["Une question ? C'est ici.", 'Ton adresse e-mail suffit pour qu’on te réponde.'],
        paiement: ['Dernière étape : le paiement.', 'Vérifie le montant avant de valider.'],
      },
    },
    en: {
      need: 'This field is required.',
      needX: { name: 'Your name is missing here.', email: 'Your email address is missing.', password: 'Pick a password.' },
      email: 'Something is missing: name@example.com',
      short: (n) => `At least ${n} characters, please.`,
      pattern: "This doesn't match the expected format.",
      bad: "This value isn't accepted.",
      why: {
        need: "Without this field, the form can't be sent.",
        email: 'An address looks like name@domain.com: one @, a domain with a dot, no spaces.',
        short: (n) => `${n} characters or more is much harder for an attacker to guess.`,
        pattern: 'Look at the field’s example: your input must follow that exact pattern.',
        bad: "Check what you typed: it isn't what this field expects.",
        typo: 'The domain looks like a typo: with it, no email would ever reach you.',
      },
      sent: 'All good!',
      mute: 'Mute', unmute: 'Unmute', hide: 'Hide', close: 'Close', label: 'Loby, options',
      menu: 'Loby options', min: 'Minimize', restore: 'Loby minimized: restore',
      level: 'Quiet ↔ Chatty', levels: ['Quiet', 'Normal', 'Attentive', 'Chatty'],
      typo: (s) => `Did you mean ${s}?`, fix: 'Fix it', altl: (a) => `Alt+L then Enter: ${a}.`,
      good: 'Perfect.',
      clippy: 'Clippy mode', stop: 'Stop', clippyOn: "Clippy mode: I'll be annoying on purpose.", clippyOff: 'Phew. Clippy mode off.',
      nag: ["Looks like you're filling in a form! Need help?", "You're typing something! Can I help?", 'Are you sure about what you wrote?', "Hi! I'm still here!", 'Need help? How about now?'],
      welcome: (n) => n ? `Welcome to the “${n}” page.` : 'Welcome!', pageHelp: 'Click me if you need help.',
      pages: {
        accueil: ["Welcome! I'm Loby.", 'Click me if you need anything.'],
        inscription: ['Welcome to sign-up.', "Fill in the fields: I'll point out what's missing."],
        connexion: ['Good to see you again.', "I'll stay quiet while you log in."],
        contact: ['A question? Right here.', 'Your email address is enough for us to reply.'],
        paiement: ['Last step: payment.', 'Check the amount before confirming.'],
      },
    },
    ar: {
      need: 'هذا الحقل إجباري.',
      needX: { name: 'اسمك ناقص هنا.', email: 'بريدك الإلكتروني ناقص.', password: 'اختر كلمة مرور.' },
      email: 'ينقص جزء: name@example.com',
      short: (n) => `${n} أحرف على الأقل من فضلك.`,
      pattern: 'الصيغة غير مطابقة للمطلوب.',
      bad: 'هذه القيمة غير مقبولة.',
      why: {
        need: 'بدون هذا الحقل لا يمكن إرسال النموذج.',
        email: 'العنوان يشبه name@domain.com: رمز @ واحد، ونطاق فيه نقطة، وبلا مسافات.',
        short: (n) => `كلمة من ${n} أحرف أو أكثر أصعب بكثير على المخترق.`,
        pattern: 'انظر إلى مثال الحقل: يجب أن يتبع ما تكتبه النموذج نفسه.',
        bad: 'راجع ما كتبته: هذا ليس ما ينتظره الحقل.',
        typo: 'يبدو أن في النطاق خطأً مطبعيًا: بهذا العنوان لن تصلك أي رسالة.',
      },
      sent: 'كل شيء تمام!',
      mute: 'صمت', unmute: 'تفعيل', hide: 'إخفاء', close: 'إغلاق', label: 'Loby، خيارات',
      menu: 'خيارات Loby', min: 'تصغير', restore: 'Loby مصغّرة: تكبير',
      level: 'هادئة ↔ ثرثارة', levels: ['هادئة', 'عادية', 'منتبهة', 'ثرثارة'],
      typo: (s) => `هل تقصد ${s}؟`, fix: 'تصحيح', altl: (a) => `Alt+L ثم Entrée: ${a}.`,
      good: 'ممتاز.',
      clippy: 'وضع Clippy', stop: 'إيقاف', clippyOn: 'وضع Clippy: سأكون مزعجة عمدًا.', clippyOff: 'أُف. أُوقف وضع Clippy.',
      nag: ['يبدو أنك تملأ نموذجًا! تحتاج مساعدة؟', 'أنت تكتب شيئًا! هل أساعدك؟', 'هل أنت متأكد مما تكتبه؟', 'مرحبًا! ما زلت هنا!', 'تحتاج مساعدة؟ والآن؟'],
      welcome: (n) => n ? `مرحبًا بك في صفحة «${n}».` : 'مرحبًا!', pageHelp: 'انقر عليّ إن احتجت مساعدة.',
      pages: {
        accueil: ['مرحبًا! أنا Loby.', 'انقر عليّ إن احتجت شيئًا.'],
        inscription: ['مرحبًا بك في التسجيل.', 'املأ الحقول: سأنبهك إلى ما ينقص.'],
        connexion: ['سعيدة برؤيتك مجددًا.', 'سأبقى هادئة أثناء تسجيل دخولك.'],
        contact: ['سؤال؟ هنا المكان.', 'بريدك الإلكتروني يكفي لنرد عليك.'],
        paiement: ['آخر خطوة: الدفع.', 'تحقق من المبلغ قبل التأكيد.'],
      },
    },
  };

  const KEY = 'loby:prefs', PKEY = 'loby:pages';
  const GIVE_UP = 15000;           // sans correction, Loby rentre sans insister
  // Discrète ↔ Bavarde : nombre d'interventions et délais. Le niveau 1 = comportement d'origine.
  //  cool : écart minimal entre deux aides · hint : geste → mot · think : sortie du champ → aide
  //  blur : aide à la sortie d'un champ · pause : aide après une pause de frappe (0 = jamais)
  //  praise : félicite un champ réussi · page : 'once' | 'session' | 'always' · help : explication de page
  const LEVELS = [
    { cool: 180000, hint: 2600, think: 900, blur: false, pause: 0,    praise: false, page: 'once',    help: false, sleep: 60000 },
    { cool: 60000,  hint: 1600, think: 550, blur: true,  pause: 0,    praise: false, page: 'session', help: false, sleep: 120000 },
    { cool: 20000,  hint: 1000, think: 400, blur: true,  pause: 0,    praise: false, page: 'always',  help: true,  sleep: 180000 },
    { cool: 6000,   hint: 600,  think: 250, blur: true,  pause: 2000, praise: true,  page: 'always',  help: true,  sleep: 300000 },
  ];
  const LV = () => LEVELS[prefs.level];
  // Domaines courants : une faute de frappe proche (≤ 1 ou 2 opérations) est signalée.
  const DOMAINS = ['gmail.com', 'yahoo.com', 'yahoo.fr', 'hotmail.com', 'hotmail.fr', 'outlook.com', 'outlook.fr',
    'live.com', 'live.fr', 'icloud.com', 'orange.fr', 'free.fr', 'sfr.fr', 'laposte.net', 'wanadoo.fr',
    'protonmail.com', 'proton.me', 'gmx.fr', 'gmx.com', 'aol.com', 'msn.com', 'yandex.com', 'mail.ru'];
  const TLD_FIX = { con: 'com', cmo: 'com', ocm: 'com', vom: 'com', xom: 'com', comm: 'com', cpm: 'com', co: 'com', nte: 'net', ent: 'net', rf: 'fr', frr: 'fr' };

  let el = null, move, bubble, btext, menu, spot = null;
  let T = I18N.fr, state = 'idle', homeFace = -1;
  let tx = 0, ty = 0, away = false, flyTimer = 0, settleTimer = 0, glanceTimer = 0;
  let focused = null, target = null, targetCleanup = null;
  let current = null, pendingT = 0, hintT = 0, giveUpT = 0, pauseT = 0, pageT = 0;
  let live, actBtn, action = null, range, clippyOn = false, clippyT = 0, nagI = 0, lastNag = 0;
  let lastAt = -Infinity, lastAct = Date.now(), lastKey = 0;
  const refusals = {}, silenced = new Set();
  let prefs = load();
  prefs.level = [0, 1, 2, 3].indexOf(prefs.level) < 0 ? 1 : prefs.level;
  const ctx = document.createElement('canvas').getContext('2d');

  const $ = (t) => (typeof t === 'string' ? document.querySelector(t) : t);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isField = (n) => n && n.matches && n.matches(FIELD) && !(el && el.contains(n));

  // Seules les préférences silence / masquage / réduction / niveau sont mémorisées.
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ muted: !!prefs.muted, hidden: !!prefs.hidden, min: !!prefs.min, level: prefs.level })); }
    catch (e) { /* stockage indisponible */ }
  }

  /* ---------- États ---------- */
  function setState(s) {
    if (!el || STATES.indexOf(s) < 0) return;
    state = s;
    // Relance les animations si on redemande le même état.
    el.dataset.state = '';
    void el.offsetWidth;
    el.dataset.state = s;
    if (s === 'thinking' || s === 'sleeping' || s === 'success') gaze(0, 0, 0);
  }

  // Revenir au calme : muted si demandé, observer si un champ est actif, sinon idle.
  function settle() {
    clearTimeout(settleTimer);
    if (prefs.muted) return setState('muted');
    setState(focused ? 'observing' : 'idle');
    if (focused) lookAt(focused); else { gaze(0, 0, 0); if (!away) setFace(homeFace); }
  }

  /* ---------- Regard ---------- */
  function gaze(gx, gy, head) {
    el.style.setProperty('--gx', gx.toFixed(2) + 'px');
    el.style.setProperty('--gy', gy.toFixed(2) + 'px');
    el.style.setProperty('--lh', head.toFixed(1) + 'deg');
  }
  function setFace(f) { el.style.setProperty('--face', f); el._face = f; }

  // Point d'intérêt dans un champ : le curseur (approché). Jamais pour un mot de passe.
  function fieldPoint(f) {
    const r = f.getBoundingClientRect();
    let x = r.left + r.width / 2;
    if (f.type !== 'password' && typeof f.selectionStart === 'number' && f.value) {
      try {
        const cs = getComputedStyle(f);
        ctx.font = cs.font;
        const w = ctx.measureText(f.value.slice(0, f.selectionStart)).width;
        x = cs.direction === 'rtl'
          ? r.right - parseFloat(cs.paddingRight) - Math.min(w, r.width)
          : r.left + parseFloat(cs.paddingLeft) + Math.min(w, r.width);
      } catch (e) { /* champ sans sélection (email…) */ }
    }
    return { x, y: r.top + r.height / 2 };
  }

  function lookAt(f) {
    if (!el || state === 'sleeping' || state === 'success' || state === 'thinking') return;
    const p = f.nodeType ? fieldPoint(f) : f;
    const r = el.getBoundingClientRect();
    const ex = r.left + r.width * .52, ey = r.top + r.height * .39;
    const dx = p.x - ex, dy = p.y - ey, d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > r.width * .3) setFace(dx > 0 ? 1 : -1);
    const local = dx * el._face; // le SVG est retourné quand Loby regarde à gauche
    const head = clamp(Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI * .35, -12, 14);
    gaze(clamp(local / d * 2.2, -2.2, 2.2), clamp(dy / d * 2, -2, 2), head);
  }

  // En idle, Loby jette parfois un coup d'œil ailleurs.
  function glance() {
    clearTimeout(glanceTimer);
    glanceTimer = setTimeout(() => {
      if (state === 'idle' && !reduced) {
        gaze((Math.random() - .5) * 4, (Math.random() - .5) * 2.4, (Math.random() - .5) * 8);
        setTimeout(() => { if (state === 'idle') gaze(0, 0, 0); }, 1300);
      }
      glance();
    }, 4500 + Math.random() * 5000);
  }

  /* ---------- Déplacement ---------- */
  function home() {
    const r = el.getBoundingClientRect();
    return { left: r.left - tx, top: r.top, size: r.width };
  }

  function fly() {
    if (reduced) return;
    el.classList.remove('lb-fly'); void el.offsetWidth; el.classList.add('lb-fly');
    clearTimeout(flyTimer);
    flyTimer = setTimeout(() => el.classList.remove('lb-fly'), 900);
  }

  function place(x, y, face) {
    const h = home();
    const nx = Math.round(x - h.left), ny = Math.round(y - h.top);
    const moving = Math.abs(nx - tx) + Math.abs(ny - ty) > 6;
    tx = nx; ty = ny;
    el.style.setProperty('--tx', tx + 'px');
    move.style.setProperty('--ty', ty + 'px');
    if (face) setFace(face);
    if (moving) fly();
  }

  // Se poser à côté du champ, bec tourné vers lui.
  function flyTo(f) {
    const r = f.getBoundingClientRect(), S = home().size, gap = 4;
    const tip = S * .21;                // bout du bec ≈ 21 % du bord quand Loby est tournée
    const y = clamp(r.top + r.height / 2 - S * .57, 8, innerHeight - S - 8);
    if (r.right + S <= innerWidth - 8) place(r.right + gap - tip, y, -1);
    else if (r.left - S >= 8) place(r.left - gap - S + tip, y, 1);
    else place(clamp(r.right - S, 8, innerWidth - S - 8), clamp(r.top - S, 8, innerHeight - S - 8), -1);
    away = true;
  }

  function goHome() {
    if (!away) return;
    away = false;
    tx = 0; ty = 0;
    el.style.setProperty('--tx', '0px');
    move.style.setProperty('--ty', '0px');
    setFace(homeFace);
    fly();
  }

  /* ---------- Bulle & menu ---------- */
  // act : { label, run } → bouton d'action dans la bulle (ex. « Corriger »).
  function say(text, long, act, force) {
    if (!text || ((prefs.muted || prefs.min) && !force)) return hush();
    closeMenu();
    btext.textContent = text;
    action = act || null;
    actBtn.hidden = !action;
    if (action) actBtn.textContent = action.label;
    bubble.classList.toggle('lb-long', !!long);
    bubble.classList.toggle('lb-wide', !!action); // une suggestion ne doit jamais être tronquée
    bubble.classList.add('lb-show');
    fit(bubble);
    // Annonce textuelle (lecteurs d'écran) : vidée puis remplie pour être relue même si identique.
    live.textContent = '';
    const msg = action ? text + ' ' + T.altl(action.label) : text;
    setTimeout(() => { live.textContent = msg; }, 60);
  }
  function hush() {
    if (bubble.contains(document.activeElement)) el.focus({ preventScroll: true });
    bubble.classList.remove('lb-show'); action = null;
  }

  // Garde la bulle (ou le menu) dans l'écran ; loin de la maison, elle s'étire
  // du côté opposé au champ pour ne pas le masquer.
  function fit(node) {
    const h = home(), w = node.offsetWidth, nh = node.offsetHeight;
    const lx = h.left + tx, cx = lx + h.size / 2;
    let want = cx - w / 2;
    if (away) want = el._face === -1 ? lx + h.size * .15 : lx + h.size * .85 - w;
    const left = clamp(want, 8, innerWidth - 8 - w);
    node.style.setProperty('--bx', (left - (cx - w / 2)) + 'px');
    node.classList.toggle('lb-below', h.top + ty - nh - 12 < 0);
  }

  function menuText() {
    menu.setAttribute('aria-label', T.menu);
    menu.querySelector('[data-act="min"]').textContent = T.min;
    menu.querySelector('[data-act="mute"]').textContent = prefs.muted ? T.unmute : T.mute;
    const c = menu.querySelector('[data-act="clippy"]');
    c.textContent = T.clippy; c.setAttribute('aria-pressed', String(clippyOn));
    menu.querySelector('.lb-lvl-t').textContent = T.level;
    range.value = prefs.level;
    range.setAttribute('aria-label', T.level);
    range.setAttribute('aria-valuetext', T.levels[prefs.level]);
    menu.querySelector('.lb-lvl-v').textContent = T.levels[prefs.level];
  }
  function openMenu() {
    hush();
    menuText();
    menu.hidden = false;
    el.setAttribute('aria-expanded', 'true');
    fit(menu);
    requestAnimationFrame(() => menu.classList.add('lb-show'));
    menu.querySelector('button').focus({ preventScroll: true });
  }
  function closeMenu(refocus) {
    if (!menu || menu.hidden) return;
    const inside = menu.contains(document.activeElement);
    menu.classList.remove('lb-show');
    menu.hidden = true;
    el.setAttribute('aria-expanded', 'false');
    if (refocus || inside) el.focus({ preventScroll: true });
  }

  /* ---------- Halo autour du champ ---------- */
  function spotOn(f, warn) {
    if (!spot) { spot = document.createElement('div'); spot.className = 'lb-spot'; document.body.appendChild(spot); }
    spot.classList.toggle('lb-warn', !!warn);
    spot._f = f;
    spotPlace();
    requestAnimationFrame(() => spot.classList.add('lb-show'));
  }
  function spotPlace() {
    if (!spot || !spot._f) return;
    const r = spot._f.getBoundingClientRect();
    Object.assign(spot.style, {
      left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
      borderRadius: getComputedStyle(spot._f).borderRadius,
    });
  }
  function spotOff() { if (spot) { spot.classList.remove('lb-show'); spot._f = null; } }

  /* ---------- Diagnostic d'un champ (validité native, jamais la valeur d'un mot de passe) ---------- */
  function problem(f) {
    const v = f.validity;
    if (!v || v.valid || !f.willValidate) return null;
    if (v.valueMissing) return 'need';
    if (v.typeMismatch) return f.type === 'email' ? 'email' : 'bad';
    if (v.tooShort) return 'short';
    if (v.patternMismatch) return 'pattern';
    return 'bad';
  }
  // Distance d'édition avec transposition (hotmial → hotmail = 1).
  function osa(a, b) {
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }
  // Adresse corrigée si le domaine ressemble à une faute de frappe, sinon null.
  function typoOf(f) {
    if (!f || f.type !== 'email') return null;
    const v = f.value.trim(), at = v.lastIndexOf('@');
    if (at < 1) return null;
    const dom = v.slice(at + 1).toLowerCase();
    if (!dom || DOMAINS.indexOf(dom) >= 0) return null;
    let best = null, bd = 9;
    DOMAINS.forEach((x) => { const k = osa(dom, x); if (k < bd) { bd = k; best = x; } });
    if (best && bd <= (dom.length <= 7 ? 1 : 2)) return v.slice(0, at + 1) + best;
    const dot = dom.lastIndexOf('.'), tld = dom.slice(dot + 1);
    if (dot > 0 && TLD_FIX[tld]) return v.slice(0, at + 1) + dom.slice(0, dot + 1) + TLD_FIX[tld];
    return null;
  }
  function fixAction(f) {
    return { label: T.fix, run() {
      const s = typoOf(f);
      if (!s) return;
      f.value = s;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      f.dispatchEvent(new Event('change', { bubbles: true }));
      f.focus({ preventScroll: true });
    } };
  }

  function fieldKind(f) {
    if (f.type === 'email' || f.type === 'password') return f.type;
    return /name|nom|اسم/i.test([f.autocomplete, f.name, f.id].join(' ')) ? 'name' : '';
  }
  const hintFor = (f, p) => p === 'typo' ? T.typo(typoOf(f)) : p === 'need' ? (T.needX[fieldKind(f)] || T.need) : p === 'short' ? T.short(f.minLength) : T[p];
  const sayHint = (f, p) => say(hintFor(f, p), false, p === 'typo' ? fixAction(f) : null);
  const whyFor = (f, p) => p === 'short' ? T.why.short(f.minLength) : T.why[p];
  const topicOf = (f, p) => (f.id || f.name || f.type) + ':' + p;
  const filled = (f) => f.type === 'password' ? !f.validity.valueMissing : f.value !== '';

  /* ---------- Aide sur un champ ---------- */
  function release() {
    clearTimeout(hintT); clearTimeout(giveUpT);
    if (targetCleanup) targetCleanup();
    targetCleanup = null; target = null; current = null;
    spotOff(); hush();
  }

  // Geste vers le champ ; texte éventuel tout de suite (appel externe).
  function assist(kind, data) {
    data = data || {};
    const f = $(data.target);
    release();
    setState(kind);
    if (f) {
      target = f;
      flyTo(f);
      spotOn(f, kind === 'warning');
      setTimeout(() => { if (target === f) { lookAt(f); if (bubble.classList.contains('lb-show')) fit(bubble); } }, 950);
      // Corrigé → success puis retour à sa place.
      const onInput = () => { if (!problem(f) && filled(f) && !typoOf(f)) celebrate(); };
      f.addEventListener('input', onInput);
      f.addEventListener('change', onInput);
      targetCleanup = () => { f.removeEventListener('input', onInput); f.removeEventListener('change', onInput); };
    }
    say(data.text);
  }

  function canHelp(force) {
    return el && !el.hidden && !prefs.muted && !prefs.min && !clippyOn && !document.hidden && (force || Date.now() - lastAt >= LV().cool);
  }

  // Aide graduée : 1) Loby va désigner le champ, 2) une ligne d'indice, 3) l'explication si on la touche.
  function intervene(f, p, warn) {
    lastAt = Date.now();
    assist(warn ? 'warning' : 'helping', { target: f });
    current = { f, p, topic: topicOf(f, p), level: 1 };
    const hint = () => {
      if (!current || current.f !== f) return;
      if (Date.now() - lastKey < 1500) { hintT = setTimeout(hint, 700); return; } // jamais pendant la frappe
      sayHint(f, p);
      current.level = 2;
    };
    hintT = setTimeout(hint, warn ? 900 : p === 'typo' ? 700 : LV().hint);
    const giveUp = () => {
      if (!current || current.f !== f) return;
      if (focused === f) { giveUpT = setTimeout(giveUp, 4000); return; }
      release(); goHome(); settle();
    };
    giveUpT = setTimeout(giveUp, GIVE_UP);
  }

  // Refus (✕ ou Échap) : au deuxième, ce sujet est réduit au silence.
  function refuse() {
    if (!current) { hush(); return; }
    const t = current.topic;
    refusals[t] = (refusals[t] || 0) + 1;
    if (refusals[t] >= 2) silenced.add(t);
    release(); goHome(); settle();
  }

  function celebrate(text) {
    release();
    setState('success');
    if (text) say(text);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { hush(); goHome(); settle(); }, 1700);
  }

  /* ---------- Écoute de la page ---------- */
  function activity() {
    lastAct = Date.now();
    if (state === 'sleeping') settle();
  }

  function onFocus(e) {
    activity();
    if (!isField(e.target)) return;
    focused = e.target;
    if (state === 'idle') setState('observing');
    lookAt(focused);
  }

  // Problème à signaler : validité native d'abord, puis faute de frappe dans le domaine.
  const issue = (f) => problem(f) || (typoOf(f) ? 'typo' : null);

  function onBlur(e) {
    const f = e.target;
    if (f !== focused) return;
    focused = null;
    clearTimeout(pauseT);
    setTimeout(() => { if (!focused && state === 'observing') settle(); }, 60);
    if (el.contains(e.relatedTarget) || !document.hasFocus() || !isField(f)) return;
    const p = issue(f), lv = LV();
    // Bavarde : un mot d'encouragement quand le champ est bon.
    if (!p) {
      if (lv.praise && filled(f) && !current && canHelp()) { lastAt = Date.now(); say(T.good); clearTimeout(pageT); pageT = setTimeout(hush, 1800); }
      return;
    }
    // Faute de frappe : aide concrète, proposée à tous les niveaux (hors silence / sujet refusé deux fois).
    const typo = p === 'typo';
    if (silenced.has(topicOf(f, p)) || current || !canHelp(typo) || (!typo && !lv.blur)) return;
    clearTimeout(pendingT);
    if (state === 'idle' || state === 'observing') setState('thinking');
    pendingT = setTimeout(() => {
      if (focused === f || issue(f) !== p || current || !canHelp(typo)) { if (state === 'thinking') settle(); return; }
      intervene(f, p, false);
    }, lv.think);
  }

  // Bavarde : aide après une pause de frappe, sans attendre la sortie du champ.
  function onPause(f) {
    const p = issue(f);
    if (focused !== f || !p || p === 'need' || current || silenced.has(topicOf(f, p)) || !canHelp()) return;
    intervene(f, p, false);
  }

  /* ---------- Mode Clippy (comparaison) : interrompt pendant la frappe et se répète ---------- */
  function nag() {
    if (!clippyOn || el.hidden || !menu.hidden) return;
    lastNag = Date.now();
    release();
    setState('helping');
    if (focused) { flyTo(focused); spotOn(focused, false); } else goHome();
    say(T.nag[nagI++ % T.nag.length], false, { label: T.stop, run: () => clippy(false) }, true);
  }
  function clippy(on) {
    on = !!on;
    if (on === clippyOn) return;
    clippyOn = on;
    clearInterval(clippyT);
    if (on) {
      if (prefs.min) minimize(false);
      release();
      say(T.clippyOn, false, { label: T.stop, run: () => clippy(false) }, true);
      clippyT = setInterval(() => { if (Date.now() - lastNag > 5000) nag(); }, 6000);
    } else {
      release(); goHome(); settle();
      say(T.clippyOff, false, null, true);
      clearTimeout(pageT); pageT = setTimeout(hush, 2500);
    }
    if (!menu.hidden) menuText();
  }

  /* ---------- Réduire : Loby devient une pastille, un clic (ou Entrée) l'agrandit ---------- */
  function minimize(on) {
    on = on !== false;
    if (on) { clippy(false); release(); goHome(); closeMenu(); hush(); }
    prefs.min = on; save();
    el.classList.toggle('lb-min', on);
    el.setAttribute('aria-label', on ? T.restore : T.label);
    if (on) el.removeAttribute('aria-expanded'); else el.setAttribute('aria-expanded', String(!menu.hidden));
    settle();
  }

  function setLevel(n) {
    n = clamp(Math.round(+n) || 0, 0, 3);
    prefs.level = n; save();
    if (!menu.hidden) menuText();
    return n;
  }

  /* ---------- Arrivée sur une page importante ---------- */
  function page(d) {
    d = d || {};
    if (!el || el.hidden || prefs.muted || prefs.min || clippyOn) return false;
    const lv = LV(), name = String(d.name || '').trim(), key = name.toLowerCase();
    if (lv.page !== 'always') {
      try {
        const st = lv.page === 'once' ? localStorage : sessionStorage;
        const seen = JSON.parse(st.getItem(PKEY)) || [];
        if (seen.indexOf(key) >= 0) return false;
        seen.push(key); st.setItem(PKEY, JSON.stringify(seen));
      } catch (e) { /* stockage indisponible : on accueille quand même */ }
    }
    const known = T.pages[PAGE_ALIAS[key] || key];
    const hello = d.text || (known ? known[0] : T.welcome(name));
    const help = d.help || (known ? known[1] : T.pageHelp);
    const msg = lv.help && help ? hello + ' ' + help : hello;
    release(); goHome();
    lastAt = Date.now();
    setState('success');
    say(msg, true);
    clearTimeout(settleTimer); clearTimeout(pageT);
    settleTimer = setTimeout(settle, 1700);
    pageT = setTimeout(() => { if (btext.textContent === msg) hush(); }, clamp(msg.length * 70, 3500, 9000));
    return true;
  }
  const PAGE_ALIAS = { home: 'accueil', index: 'accueil', signup: 'inscription', register: 'inscription', login: 'connexion',
    signin: 'connexion', checkout: 'paiement', payment: 'paiement', 'تسجيل': 'inscription', 'دفع': 'paiement' };

  function onKey(e) {
    activity();
    // Alt+L : aller à Loby (ou au bouton d'action de sa bulle, ex. « Corriger »).
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyL' && el && !el.hidden) {
      e.preventDefault();
      if (action && bubble.classList.contains('lb-show')) actBtn.focus({ preventScroll: true });
      else el.focus({ preventScroll: true });
      return;
    }
    if (e.key === 'Escape') {
      if (menu && !menu.hidden) { closeMenu(true); return; }
      if (clippyOn) return clippy(false);
      if (current) return refuse();
      if (bubble.classList.contains('lb-show')) return hush();
    }
    if (isField(e.target) && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete')) {
      lastKey = Date.now();
      if (clippyOn) { if (lastKey - lastNag > 2500) setTimeout(nag, 300); return; } // Clippy : coupe la parole exprès
      if (!current) hush();
      const f = e.target, lv = LV();
      clearTimeout(pauseT);
      if (lv.pause) pauseT = setTimeout(() => onPause(f), lv.pause);
    }
  }

  function onType(e) { if (e.target === focused) lookAt(focused); }

  // Envoi : tout est bon → joie ; sinon avertir sur le premier champ à revoir.
  function onSubmit(e) {
    const form = e.target;
    if (!form.elements) return;
    clearTimeout(pendingT);
    const bad = Array.prototype.filter.call(form.elements, (f) => isField(f) && problem(f));
    if (!bad.length) {
      // Pas d'erreur bloquante, mais une adresse probablement mal tapée : on la propose avant de se réjouir.
      const t = Array.prototype.find.call(form.elements, (f) => isField(f) && typoOf(f) && !silenced.has(topicOf(f, 'typo')));
      if (t && canHelp(true)) return intervene(t, 'typo', false);
      if (!prefs.muted && !prefs.min) celebrate(T.sent);
      return;
    }
    const f = bad.find((x) => !silenced.has(topicOf(x, problem(x))));
    if (f && canHelp(true)) intervene(f, problem(f), true);
  }

  // Clic sur Loby : explication si elle aide, sinon le petit menu.
  function onPoke(e) {
    if (e.target.closest('.lb-bubble, .lb-menu')) return;
    activity();
    if (prefs.min) { minimize(false); return; }
    if (current && current.level < 3 && !prefs.muted) {
      clearTimeout(hintT);
      current.level = 3;
      say(whyFor(current.f, current.p), true);
      return;
    }
    if (menu.hidden) openMenu(); else closeMenu();
  }

  function onOutside(e) {
    if (menu && !menu.hidden && !el.contains(e.target)) closeMenu();
  }

  let raf = 0;
  function onViewport() {
    activity();
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      spotPlace();
      if (target) flyTo(target);
      if (bubble.classList.contains('lb-show')) fit(bubble);
    });
  }

  let lastMove = 0;
  function onPointer() { const n = Date.now(); if (n - lastMove > 1000) { lastMove = n; activity(); } }

  setInterval(() => {
    if (el && !el.hidden && !clippyOn && state !== 'sleeping' && !current && Date.now() - lastAct > LV().sleep) {
      release(); goHome(); closeMenu(); setState('sleeping');
    }
  }, 5000);

  /* ---------- Montage ---------- */
  // Langue : ?lang= (tests) → <html lang> → langue du navigateur → fr.
  const pick = (v) => { v = String(v || '').slice(0, 2).toLowerCase(); return I18N[v] ? v : null; };
  function urlLang() {
    try { return pick(new URLSearchParams(location.search).get('lang')); } catch (e) { return null; }
  }
  function autoLang() {
    const q = urlLang();
    if (q) return q;
    const h = pick(document.documentElement.lang);
    if (h) return h;
    const nav = navigator.languages || [navigator.language];
    for (let i = 0; i < nav.length; i++) { const n = pick(nav[i]); if (n) return n; }
    return 'fr';
  }

  function setLang(lang) {
    lang = pick(lang) || autoLang();
    T = I18N[lang];
    el.lang = lang;
    el.dir = lang === 'ar' ? 'rtl' : 'ltr';
    el.setAttribute('aria-label', prefs.min ? T.restore : T.label);
    bubble.querySelector('.lb-x').setAttribute('aria-label', T.close);
    if (!menu.hidden) menuText();
    // Sans position imposée : en bas à droite en LTR, en bas à gauche en RTL.
    if (!el._fixedPos) {
      el.dataset.pos = lang === 'ar' ? 'bottom-left' : 'bottom-right';
      homeFace = /left/.test(el.dataset.pos) ? 1 : -1;
      if (!away) setFace(homeFace);
      else if (target) flyTo(target);
    }
    if (current && bubble.classList.contains('lb-show')) { if (current.level === 3) say(whyFor(current.f, current.p), true); else sayHint(current.f, current.p); }
    if (lang !== curLang) { curLang = lang; document.dispatchEvent(new CustomEvent('loby:lang', { detail: lang })); }
    return lang;
  }
  let curLang = null;

  function init(opts) {
    opts = opts || {};
    if (el) { if (opts.lang) setLang(opts.lang); return api; }
    el = document.createElement('div');
    el.className = 'loby';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-expanded', 'false');
    el.dataset.state = 'idle';
    el.innerHTML = `<div class="lb-move">${SVG}` +
      '<div class="lb-bubble"><span class="lb-text"></span><button type="button" class="lb-act" hidden></button><button type="button" class="lb-x">×</button></div>' +
      '<div class="lb-menu" role="dialog" hidden>' +
        '<button type="button" data-act="min"></button><button type="button" data-act="mute"></button>' +
        '<label class="lb-lvl"><span class="lb-lvl-t"></span><input type="range" min="0" max="3" step="1"><output class="lb-lvl-v"></output></label>' +
        '<button type="button" data-act="clippy" aria-pressed="false"></button>' +
      '</div></div><div class="lb-live" role="status" aria-live="polite" aria-atomic="true"></div>';
    move = el.firstChild;
    bubble = el.querySelector('.lb-bubble');
    btext = bubble.firstChild;
    actBtn = bubble.querySelector('.lb-act');
    menu = el.querySelector('.lb-menu');
    range = menu.querySelector('input');
    live = el.querySelector('.lb-live');
    if (opts.position) { el._fixedPos = true; el.dataset.pos = opts.position; }
    // ?lang= (tests) l'emporte ; sinon la langue passée à init, sinon détection.
    setLang(urlLang() || opts.lang);
    document.body.appendChild(el);
    // À la maison, Loby regarde vers la page.
    homeFace = /left/.test(el.dataset.pos) ? 1 : -1;
    setFace(homeFace);
    if (prefs.hidden) el.hidden = true;
    if (prefs.min) minimize(true);
    settle();

    el.addEventListener('click', onPoke);
    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); onPoke(e); }
    });
    bubble.querySelector('.lb-x').addEventListener('click', () => { if (clippyOn) hush(); else refuse(); }); // en Clippy, × ne suffit pas : il revient
    actBtn.addEventListener('click', () => { const a = action; if (a) a.run(); });
    menu.addEventListener('click', (e) => {
      const act = e.target.dataset && e.target.dataset.act;
      if (!act) return;
      closeMenu(true);
      if (act === 'mute') api.mute(!prefs.muted);
      if (act === 'min') minimize(true);
      if (act === 'clippy') clippy(!clippyOn);
    });
    range.addEventListener('input', () => { setLevel(range.value); });
    // Le menu se ferme quand le focus le quitte (Tab au-delà du dernier réglage).
    el.addEventListener('focusout', (e) => { if (!menu.hidden && !el.contains(e.relatedTarget) && e.relatedTarget) closeMenu(); });

    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onBlur);
    document.addEventListener('input', onType);
    document.addEventListener('keyup', onType);
    document.addEventListener('click', onType);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('pointerdown', (e) => { activity(); onOutside(e); });
    document.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('touchstart', activity, { passive: true });
    addEventListener('scroll', onViewport, { passive: true, capture: true });
    addEventListener('resize', onViewport);
    glance();
    return api;
  }

  // notify(event, data) — events : help, warn, success, think, sleep, wake, idle
  function notify(event, data) {
    if (!el) return;
    activity();
    switch (event) {
      case 'page':    return page(data);
      case 'help':    return prefs.muted ? undefined : assist('helping', data);
      case 'warn':    return prefs.muted ? undefined : assist('warning', data);
      case 'success': return celebrate(data && data.text);
      case 'think':   release(); return setState('thinking');
      case 'sleep':   release(); goHome(); return setState('sleeping');
      case 'wake':
      case 'idle':    release(); goHome(); return settle();
    }
  }

  const api = {
    init,
    setLang(l) { return el ? setLang(l) : null; },
    get lang() { return curLang; },
    notify,
    setState,
    setLevel(n) { return setLevel(n); },
    get level() { return prefs.level; },
    clippy(on) { if (el) clippy(on !== false); },
    minimize(on) { if (el) minimize(on); },
    // mute() / mute(true) : silence ; mute(false) : réactiver. Mémorisé.
    mute(on) {
      if (!el) return;
      prefs.muted = on !== false; save();
      if (prefs.muted) clippy(false);
      release(); goHome(); closeMenu(); hush();
      settle();
    },
    hide() { if (el) { clippy(false); hush(); release(); goHome(); closeMenu(); el.hidden = true; prefs.hidden = true; save(); } },
    show() { if (el) { el.hidden = false; prefs.hidden = false; save(); settle(); } },
  };
  window.Loby = api;

  // Intégration en deux lignes : montage automatique si la page n'appelle pas init().
  function auto() { if (!el && document.body) init({}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else setTimeout(auto, 0);
})(window, document);
