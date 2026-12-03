/*!
 * Mascotte « Loby » — compagnon d'interface contextuel
 * Loby — Born in Code Lab, made to help.
 * Elle aide vraiment, et elle sait se taire.
 *
 * Intégration en une ligne :
 *   <script src="mascotte/mascotte.js" defer></script>
 * (le personnage, mascotte/loby.js + loby.css, est chargé tout seul)
 *
 * Licence MIT.
 */
(function (window, document) {
  'use strict';

  // Chargée deux fois ? On ne fait rien la seconde fois.
  if (window.Mascotte) return;

  /* =====================================================================
     0. Constantes
     ===================================================================== */
  const VERSION = '1.0.0';

  // Doit être lu immédiatement : currentScript vaut null plus tard.
  const SCRIPT = document.currentScript;

  // Les 12 expressions de Loby (dessinées et animées par mascotte/loby.js).
  const MOODS = Object.freeze(['calm', 'happy', 'excited', 'curious', 'surprised', 'thinking',
    'helpful', 'shy', 'tired', 'sleeping', 'hopeful', 'proud']);
  // Anciens noms d'humeur (API v1) : toujours acceptés.
  const MOOD_ALIASES = Object.freeze({
    idle: 'calm', talk: 'helpful', think: 'thinking', worried: 'surprised', sleep: 'sleeping',
  });
  // Enchaînements naturels : une émotion « événement » glisse vers la suivante.
  //   surprise d'une erreur → réfléchit à la solution ; hésitation → réflexion ;
  //   joie explosive → fierté posée.
  const MOOD_FOLLOW = Object.freeze({
    surprised: ['thinking', 1300], curious: ['thinking', 2600], excited: ['proud', 2400],
  });
  const THEMES = Object.freeze(['auto', 'light', 'dark']);
  // Niveaux d'aide : beaucoup / peu (seulement l'important) / seulement sur demande.
  const LEVELS = Object.freeze(['many', 'few', 'demand']);
  const RTL_LANGS = ['ar', 'he', 'fa', 'ur'];
  const POSITIONS = Object.freeze(['top-left', 'top-right', 'bottom-left', 'bottom-right']);
  // Nom de chaque langue dans sa propre langue (sélecteur du panneau).
  const LANG_NAMES = { fr: 'Français', en: 'English', ar: 'العربية' };

  const DEFAULTS = Object.freeze({
    mount: null,         // Élément (ou sélecteur) hôte : Loby s'affiche « en ligne » au lieu de flotter
    mood: 'calm',        // humeur de départ (une des 12 expressions)
    size: null,          // ex. '96px' ; sinon la valeur de --mscn-size dans le CSS
    theme: 'auto',       // 'auto' | 'light' | 'dark'
    lang: null,          // 'fr' | 'en' | 'ar' ; sinon <html lang>, puis la langue du navigateur
    level: 'many',       // 'many' | 'few' | 'demand'
    cooldown: 60000,     // délai minimal entre deux interventions spontanées (ms)
    persist: true,       // mémoriser les choix de l'utilisateur (localStorage)
    storageKey: 'mascotte:prefs:v1',
    strings: null,       // { fr: {...}, en: {...} } pour surcharger les textes
    onHelp: null,        // function(api) -> message affiché quand l'utilisateur clique sur Loby
    // --- Compréhension du contexte ---
    detectors: null,     // { formIdle, invalidInput, rageClick, firstVisit, tips, success, inactivity } : false pour désactiver
    idleDelay: 20000,    // inactivité sur un champ avant de proposer de l'aide (ms)
    tiredDelay: 60000,   // aucune activité sur la page → Loby bâille, sans rien dire (ms) ; 0 pour désactiver
    tipSelector: '[data-mascotte-tip]', // éléments porteurs d'une astuce de section
    tipDwell: 1200,      // temps de présence à l'écran avant l'astuce (ms) : pas de bavardage en plein défilement
    rules: null,         // [ { id, on, when, say, priority, mood, once, fallbackMood } ] : règles en plus
    disableRules: null,  // [ 'section-tip', … ] : règles intégrées à désactiver
    welcome: null,       // message de première visite personnalisé
    // --- Contrôle ---
    tour: null,          // [ { target: '#sel', text: '…' | {fr,en,ar}, mood? } ] : visite guidée
    shortcut: 'KeyN',    // Alt + cette touche (KeyboardEvent.code) ouvre l'aide ; false pour désactiver
    draggable: true,     // l'utilisateur peut déplacer Loby (mode flottant)
    position: 'auto',    // 'auto' (bas, côté fin de lecture) | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
    injectCSS: true,     // charger mascotte.css automatiquement
    cssHref: null,       // chemin explicite vers mascotte.css (sinon déduit du <script>)
    lobyHref: null,      // chemin explicite vers loby.js (sinon déduit du <script>)
    sketch: 'static',    // trait de Loby : 'boil' (crayonné vivant) | 'static' | 'none'
    debug: false,        // journalise les événements dans la console (console.info)
  });

  /* =====================================================================
     1. Textes de l'interface (trilingue)
     ===================================================================== */
  const I18N = {
    fr: {
      avatar: 'Loby, votre assistante : ouvrir l’aide',
      avatarAsleep: 'Loby dort : cliquer pour la réveiller',
      bubble: 'Message de Loby',
      close: 'Fermer',
      askHelp: 'Que puis-je faire pour vous ?',
      sleepAction: 'Dors, Loby',
      wakeMsg: 'Me revoilà ! Je reste discrète, promis.',
      // Règles
      welcome: 'Bonjour, je suis Loby ! Je reste discrète : je n’interviens que si je peux vraiment aider. Cliquez sur moi quand vous voulez.',
      gotIt: 'Compris',
      onlyOnDemand: 'Seulement si je demande',
      mute: 'Ne plus me dire ça',
      muted: 'D’accord, je n’en parlerai plus.',
      idleHint: 'Un indice pour « {label} » : {hint}',
      idleExample: 'Vous hésitez sur « {label} » ? Exemple attendu : {example}',
      idleGeneric: 'Vous hésitez sur « {label} » ? Prenez votre temps, et cliquez sur moi si quelque chose bloque.',
      emailAt: 'Il manque le « @ » dans l’adresse e-mail (ex. nom@exemple.fr).',
      emailDomain: 'Il manque la fin de l’adresse après le « @ » (ex. nom@exemple.fr).',
      emailTypo: 'Vouliez-vous dire {suggestion} ?',
      fixIt: 'Corriger',
      required: 'Le champ « {label} » est obligatoire.',
      tooShort: '« {label} » : au moins {min} caractères (vous en êtes à {n}).',
      pattern: 'Le format de « {label} » n’est pas reconnu. {hint}',
      range: '« {label} » doit être compris entre {min} et {max}.',
      generic: 'La valeur de « {label} » ne semble pas valide. {hint}',
      moreErrors: '{count} champs sont à vérifier au total.',
      goToField: 'Aller au champ',
      rageDisabled1: 'Ce bouton est inactif pour l’instant : il reste un champ à compléter.',
      rageDisabledN: 'Ce bouton est inactif pour l’instant : il reste {count} champs à compléter.',
      rageDisabled: 'Ce bouton est inactif pour l’instant.',
      rageGeneric: 'Ça ne réagit pas ? Cet élément n’est pas cliquable. Cliquez sur moi si vous cherchez quelque chose.',
      showMe: 'Me montrer',
      success: 'Bravo, c’est envoyé !',
      helpErrors1: 'Il reste un champ à corriger dans ce formulaire.',
      helpErrorsN: 'Il reste {count} champs à corriger dans ce formulaire.',
      // Réglages
      settings: 'Réglages',
      settingsTitle: 'Réglages de Loby',
      level: 'Quantité d’aide',
      levelMany: 'Beaucoup',
      levelFew: 'L’essentiel (erreurs, blocages)',
      levelDemand: 'Seulement si je demande',
      language: 'Langue',
      theme: 'Thème',
      themeAuto: 'Automatique',
      themeLight: 'Clair',
      themeDark: 'Sombre',
      motion: 'Réduire les animations',
      position: 'Position à l’écran',
      posTL: 'En haut à gauche',
      posTR: 'En haut à droite',
      posBL: 'En bas à gauche',
      posBR: 'En bas à droite',
      mutedRules: 'Sujets que j’évite',
      noneMuted: 'Aucun pour l’instant.',
      unmute: 'Réactiver',
      resetAll: 'Tout réinitialiser',
      resetDone: 'C’est fait : je repars de zéro.',
      // Visite guidée
      tour: 'Visite guidée',
      tourOffer: 'Visite guidée (30 s)',
      tourNext: 'Suivant ({i}/{n})',
      tourDone: 'Terminer',
      tourSkip: 'Passer la visite',
      // Noms des règles (panneau)
      'rule:welcome': 'Message de bienvenue',
      'rule:form-idle': 'Aide quand j’hésite sur un champ',
      'rule:invalid-input': 'Erreurs de saisie',
      'rule:rage-click': 'Clics sans effet',
      'rule:section-tip': 'Astuces de section',
      'rule:success': 'Félicitations',
    },
    en: {
      avatar: 'Loby, your assistant: open help',
      avatarAsleep: 'Loby is asleep: click to wake her up',
      bubble: 'Message from Loby',
      close: 'Close',
      askHelp: 'How can I help you?',
      sleepAction: 'Sleep, Loby',
      wakeMsg: 'I’m back! I’ll stay discreet, promise.',
      welcome: 'Hi, I’m Loby! I stay quiet and only step in when I can really help. Click me whenever you like.',
      gotIt: 'Got it',
      onlyOnDemand: 'Only when I ask',
      mute: 'Don’t tell me this again',
      muted: 'Okay, I won’t mention it again.',
      idleHint: 'A hint for “{label}”: {hint}',
      idleExample: 'Not sure about “{label}”? Expected format: {example}',
      idleGeneric: 'Not sure about “{label}”? Take your time, and click me if something is blocking you.',
      emailAt: 'The email address is missing an “@” (e.g. name@example.com).',
      emailDomain: 'The part after the “@” is missing (e.g. name@example.com).',
      emailTypo: 'Did you mean {suggestion}?',
      fixIt: 'Fix it',
      required: '“{label}” is required.',
      tooShort: '“{label}”: at least {min} characters (you have {n}).',
      pattern: 'The format of “{label}” isn’t recognised. {hint}',
      range: '“{label}” must be between {min} and {max}.',
      generic: 'The value of “{label}” doesn’t look valid. {hint}',
      moreErrors: '{count} fields need checking in total.',
      goToField: 'Go to field',
      rageDisabled1: 'This button is inactive for now: one field is still missing.',
      rageDisabledN: 'This button is inactive for now: {count} fields are still missing.',
      rageDisabled: 'This button is inactive for now.',
      rageGeneric: 'Nothing happening? This element isn’t clickable. Click me if you’re looking for something.',
      showMe: 'Show me',
      success: 'Well done, it’s sent!',
      helpErrors1: 'One field still needs fixing in this form.',
      helpErrorsN: '{count} fields still need fixing in this form.',
      settings: 'Settings',
      settingsTitle: 'Loby’s settings',
      level: 'Amount of help',
      levelMany: 'A lot',
      levelFew: 'Essentials only (errors, blockers)',
      levelDemand: 'Only when I ask',
      language: 'Language',
      theme: 'Theme',
      themeAuto: 'Automatic',
      themeLight: 'Light',
      themeDark: 'Dark',
      motion: 'Reduce animations',
      position: 'Position on screen',
      posTL: 'Top left',
      posTR: 'Top right',
      posBL: 'Bottom left',
      posBR: 'Bottom right',
      mutedRules: 'Topics I avoid',
      noneMuted: 'None for now.',
      unmute: 'Turn back on',
      resetAll: 'Reset everything',
      resetDone: 'Done: I’m starting fresh.',
      tour: 'Guided tour',
      tourOffer: 'Guided tour (30 s)',
      tourNext: 'Next ({i}/{n})',
      tourDone: 'Finish',
      tourSkip: 'Skip the tour',
      'rule:welcome': 'Welcome message',
      'rule:form-idle': 'Help when I hesitate on a field',
      'rule:invalid-input': 'Input errors',
      'rule:rage-click': 'Clicks with no effect',
      'rule:section-tip': 'Section tips',
      'rule:success': 'Congratulations',
    },
    ar: {
      avatar: 'لوبي، مساعدتك: افتح المساعدة',
      avatarAsleep: 'لوبي نائمة: انقر لإيقاظها',
      bubble: 'رسالة من لوبي',
      close: 'إغلاق',
      askHelp: 'كيف يمكنني مساعدتك؟',
      sleepAction: 'نامي يا لوبي',
      wakeMsg: 'عدتُ! سأبقى هادئة، أعدك.',
      welcome: 'مرحبًا، أنا لوبي! أبقى هادئة ولا أتدخل إلا إذا كان بإمكاني المساعدة حقًا. انقر عليّ متى شئت.',
      gotIt: 'فهمت',
      onlyOnDemand: 'فقط عندما أطلب',
      mute: 'لا تذكري هذا مجددًا',
      muted: 'حسنًا، لن أذكر ذلك مرة أخرى.',
      idleHint: 'تلميح لحقل « {label} »: {hint}',
      idleExample: 'هل تتردد في حقل « {label} »؟ مثال على المطلوب: {example}',
      idleGeneric: 'هل تتردد في حقل « {label} »؟ خذ وقتك، وانقر عليّ إذا واجهتك مشكلة.',
      emailAt: 'ينقص الرمز « @ » في عنوان البريد الإلكتروني (مثال: name@example.com).',
      emailDomain: 'ينقص الجزء الذي يأتي بعد « @ » (مثال: name@example.com).',
      emailTypo: 'هل تقصد {suggestion}؟',
      fixIt: 'تصحيح',
      required: 'حقل « {label} » إلزامي.',
      tooShort: '« {label} »: {min} أحرف على الأقل (لديك الآن {n}).',
      pattern: 'صيغة « {label} » غير صحيحة. {hint}',
      range: 'يجب أن تكون قيمة « {label} » بين {min} و{max}.',
      generic: 'قيمة « {label} » لا تبدو صحيحة. {hint}',
      moreErrors: 'عدد الحقول التي يجب مراجعتها: {count}.',
      goToField: 'الانتقال إلى الحقل',
      rageDisabled1: 'هذا الزر غير متاح حاليًا: بقي حقل واحد لإكماله.',
      rageDisabledN: 'هذا الزر غير متاح حاليًا: عدد الحقول المتبقية {count}.',
      rageDisabled: 'هذا الزر غير متاح حاليًا.',
      rageGeneric: 'لا يحدث شيء؟ هذا العنصر غير قابل للنقر. انقر عليّ إذا كنت تبحث عن شيء.',
      showMe: 'أرني',
      success: 'أحسنت، تم الإرسال!',
      helpErrors1: 'بقي حقل واحد يحتاج إلى تصحيح في هذا النموذج.',
      helpErrorsN: 'عدد الحقول التي تحتاج إلى تصحيح في هذا النموذج: {count}.',
      settings: 'الإعدادات',
      settingsTitle: 'إعدادات لوبي',
      level: 'مقدار المساعدة',
      levelMany: 'كثيرة',
      levelFew: 'الأساسي فقط (الأخطاء والعوائق)',
      levelDemand: 'فقط عندما أطلب',
      language: 'اللغة',
      theme: 'المظهر',
      themeAuto: 'تلقائي',
      themeLight: 'فاتح',
      themeDark: 'داكن',
      motion: 'تقليل الحركة',
      position: 'الموضع على الشاشة',
      posTL: 'أعلى اليسار',
      posTR: 'أعلى اليمين',
      posBL: 'أسفل اليسار',
      posBR: 'أسفل اليمين',
      mutedRules: 'مواضيع أتجنبها',
      noneMuted: 'لا شيء حاليًا.',
      unmute: 'إعادة التفعيل',
      resetAll: 'إعادة ضبط كل شيء',
      resetDone: 'تم: أبدأ من جديد.',
      tour: 'جولة تعريفية',
      tourOffer: 'جولة تعريفية (30 ثانية)',
      tourNext: 'التالي ({i}/{n})',
      tourDone: 'إنهاء',
      tourSkip: 'تخطي الجولة',
      'rule:welcome': 'رسالة الترحيب',
      'rule:form-idle': 'المساعدة عند التردد في حقل',
      'rule:invalid-input': 'أخطاء الإدخال',
      'rule:rage-click': 'نقرات بلا نتيجة',
      'rule:section-tip': 'نصائح الأقسام',
      'rule:success': 'التهاني',
    },
  };

  /* =====================================================================
     2. État interne
     ===================================================================== */
  const state = {
    ready: false,
    opts: Object.assign({}, DEFAULTS),
    prefs: {},           // choix de l'utilisateur (persistés)
    lang: 'fr',
    level: 'many',
    asleep: false,
    mood: 'calm',
    loby: null,          // instance du personnage (mascotte/loby.js)
    // DOM
    root: null, avatar: null, bubble: null, textEl: null, actionsEl: null, closeBtn: null, srEl: null,
    // Messages
    current: null,       // message affiché
    queue: [],           // messages forcés en attente
    lastAuto: -Infinity, // horodatage de la dernière intervention spontanée
    msgCount: 0,
    // Minuteries
    followTimer: 0, tiredTimer: 0, hideTimer: 0, moodTimer: 0, announceTimer: 0, nextTimer: 0,
    hovering: false,
    reducedMotion: false,
    // Contexte
    rules: [],           // règles actives (personnalisées d'abord, puis intégrées)
    shown: new Set(),    // règles déjà affichées pendant la session (clé règle|contexte)
    errorFields: new Set(), // champs actuellement signalés en erreur
    lastForm: null,      // dernier formulaire où l'utilisateur a travaillé
    lastSignal: null,
    idleTimer: 0, idleField: null, invalidBatch: [], invalidTimer: 0,
    clicks: [], tipTimers: new Map(), tipObserver: null,
    // Contrôle
    pos: 'auto',         // coin choisi par l'utilisateur
    still: false,        // animations réduites par choix de l'utilisateur
    tour: null,          // { steps, i } pendant une visite guidée
    spotlight: null,     // élément mis en lumière par la visite
    drag: null,          // geste de déplacement en cours
    justDragged: false,  // pour ignorer le « click » qui suit un déplacement
    panelEl: null,
    listeners: new Map(), // nom d'événement -> Set de callbacks
    cleanup: [],          // fonctions à appeler dans destroy()
  };

  /* =====================================================================
     3. Petits utilitaires
     ===================================================================== */
  function log() {
    if (state.opts.debug && window.console) {
      console.info.apply(console, ['[Mascotte]'].concat([].slice.call(arguments)));
    }
  }

  /** Ajoute un écouteur et enregistre son retrait pour destroy(). */
  function listen(target, type, fn, options) {
    target.addEventListener(type, fn, options);
    state.cleanup.push(() => target.removeEventListener(type, fn, options));
  }

  /** Écoute une media query (compatible avec les anciens Safari). */
  function watchMedia(query, fn) {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(query);
    const handler = () => fn(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else if (mq.addListener) mq.addListener(handler);
    state.cleanup.push(() => {
      if (mq.removeEventListener) mq.removeEventListener('change', handler);
      else if (mq.removeListener) mq.removeListener(handler);
    });
    handler();
  }

  /* --- Émetteur d'événements minimal --- */
  function on(name, fn) {
    if (typeof fn !== 'function') return api;
    if (!state.listeners.has(name)) state.listeners.set(name, new Set());
    state.listeners.get(name).add(fn);
    return api;
  }
  function off(name, fn) {
    const set = state.listeners.get(name);
    if (set) fn ? set.delete(fn) : set.clear();
    return api;
  }
  function emit(name, detail) {
    log('événement', name, detail === undefined ? '' : detail);
    const set = state.listeners.get(name);
    if (!set) return;
    set.forEach((fn) => {
      // Un callback défaillant ne doit jamais casser la mascotte.
      try { fn(detail); } catch (err) { if (state.opts.debug) console.warn('[Mascotte]', err); }
    });
  }

  /* --- Stockage sûr : localStorage peut lever une exception
         (Safari navigation privée, cookies bloqués, quota…) --- */
  const storage = {
    memory: {},
    read() {
      try {
        const raw = window.localStorage.getItem(state.opts.storageKey);
        const data = raw ? JSON.parse(raw) : {};
        return data && typeof data === 'object' ? data : {};
      } catch (err) {
        return Object.assign({}, this.memory);
      }
    },
    write(data) {
      this.memory = Object.assign({}, data);
      try { window.localStorage.setItem(state.opts.storageKey, JSON.stringify(data)); } catch (err) { /* repli mémoire */ }
    },
    clear() {
      this.memory = {};
      try { window.localStorage.removeItem(state.opts.storageKey); } catch (err) { /* rien */ }
    },
  };

  function savePref(key, value) {
    state.prefs[key] = value;
    if (state.opts.persist) storage.write(state.prefs);
  }

  /* --- Langue --- */
  function lookup(lang, key) {
    const custom = state.opts.strings || {};
    return (custom[lang] && custom[lang][key]) || (I18N[lang] && I18N[lang][key]) || '';
  }

  function t(key) {
    return lookup(state.lang, key) || lookup('fr', key) || key;
  }

  /** Langues disponibles (intégrées + ajoutées par l'intégrateur). */
  function availableLangs() {
    return Object.keys(Object.assign({}, I18N, state.opts.strings || {}));
  }

  /**
   * Isole un texte venant de la page (libellé, e-mail…) pour que
   * l'algorithme bidi ne le mélange pas avec une phrase arabe.
   */
  function iso(text) {
    return '⁨' + String(text) + '⁩';
  }

  /**
   * Construit un message multilingue { fr, en, ar } à partir d'une clé,
   * en remplaçant les {variables}. Une variable peut être une fonction(lang).
   */
  function fmt(key, vars) {
    const out = {};
    availableLangs().forEach((lang) => {
      const tpl = lookup(lang, key);
      if (!tpl) return;
      out[lang] = tpl.replace(/\{(\w+)\}/g, (m, k) => {
        const v = vars ? vars[k] : '';
        if (v == null) return '';
        return typeof v === 'function' ? v(lang) : String(v);
      }).replace(/\s{2,}/g, ' ').trim();
    });
    return out;
  }

  /** Concatène deux messages multilingues. */
  function joinText(a, b) {
    const out = {};
    Object.keys(a).forEach((lang) => { out[lang] = b && b[lang] ? a[lang] + ' ' + b[lang] : a[lang]; });
    return out;
  }

  /** Un texte peut être une chaîne, ou { fr: '…', en: '…', ar: '…' }. */
  function resolveText(value) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      return value[state.lang] || value.fr || value.en || value[Object.keys(value)[0]] || '';
    }
    return String(value);
  }

  function isSupportedLang(lang) {
    return !!lang && (Object.prototype.hasOwnProperty.call(I18N, lang) ||
      !!(state.opts.strings && state.opts.strings[lang]));
  }

  function detectLang() {
    const candidates = [
      state.prefs.lang,
      state.opts.lang,
      document.documentElement.getAttribute('lang'),
      navigator.language,
    ];
    for (let i = 0; i < candidates.length; i++) {
      const code = String(candidates[i] || '').slice(0, 2).toLowerCase();
      if (isSupportedLang(code)) return code;
    }
    return 'fr';
  }

  /* =====================================================================
     4. Le personnage : Loby
     ---------------------------------------------------------------------
     Le dessin et toutes ses animations vivent dans mascotte/loby.js
     (composant autonome, réutilisable seul). Le moteur ne fait que lui
     dire quelle expression prendre. Si la page n'a pas chargé loby.js,
     on le charge à côté de mascotte.js.
     ===================================================================== */
  const lobyWaiting = [];
  let lobyLoading = false;

  function guessLobyHref() {
    if (!SCRIPT || !SCRIPT.src) return null;
    const href = SCRIPT.src.replace(/mascotte(\.min)?\.js(\?.*)?$/, 'loby.js');
    return href === SCRIPT.src ? null : href;
  }

  /** Appelle fn(Loby) dès que le composant est disponible. */
  function whenLoby(fn) {
    if (window.Loby) { fn(window.Loby); return; }
    lobyWaiting.push(fn);
    if (lobyLoading) return;
    const href = state.opts.lobyHref || guessLobyHref();
    if (!href) { log('loby.js introuvable : indiquez lobyHref'); return; }
    lobyLoading = true;
    const s = document.createElement('script');
    s.src = href;
    s.onload = () => { while (lobyWaiting.length) lobyWaiting.shift()(window.Loby); };
    s.onerror = () => log('échec du chargement de', href);
    document.head.appendChild(s);
  }

  /** Nom canonique d'une humeur (accepte les anciens noms), ou null. */
  function moodName(mood) {
    if (MOOD_ALIASES[mood]) mood = MOOD_ALIASES[mood];
    return MOODS.indexOf(mood) !== -1 ? mood : null;
  }

  /** Mouvement réduit : préférence système OU choix de l'utilisateur. */
  function syncMotion() {
    if (state.loby) state.loby.configure({ reducedMotion: state.still ? true : 'auto' });
  }

  const CLOSE_ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
    '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  /* =====================================================================
     5. Chargement du CSS
     ===================================================================== */

  /** Déduit l'URL de mascotte.css à partir de celle du script. */
  function guessCSSHref() {
    if (!SCRIPT || !SCRIPT.src) return null;
    const href = SCRIPT.src.replace(/mascotte(\.min)?\.js(\?.*)?$/, 'mascotte.css');
    return href === SCRIPT.src ? null : href;
  }

  /** Injecte la feuille de style une seule fois. Résout quand elle est prête. */
  function ensureCSS() {
    return new Promise((resolve) => {
      if (!state.opts.injectCSS) return resolve();
      const already = document.querySelector('link[data-mascotte-css], link[href*="mascotte.css"]');
      if (already) return resolve();
      const href = state.opts.cssHref || guessCSSHref();
      if (!href) return resolve();
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-mascotte-css', '');
      link.onload = link.onerror = () => resolve();
      document.head.appendChild(link);
    });
  }

  /* =====================================================================
     6. Construction du DOM
     ---------------------------------------------------------------------
     Ordre du DOM = ordre de tabulation : avatar, puis bulle (actions,
     fermer). La bulle est placée visuellement au-dessus par le CSS.
     Une zone « live » invisible annonce les messages aux lecteurs
     d'écran, sans jamais voler le focus.
     ===================================================================== */
  function resolveMount(mount) {
    if (!mount) return null;
    if (typeof mount === 'string') return document.querySelector(mount);
    return mount.nodeType === 1 ? mount : null;
  }

  function build() {
    const host = resolveMount(state.opts.mount);
    const root = document.createElement('div');
    root.className = 'mscn ' + (host ? 'mscn--inline' : 'mscn--floating');
    root.setAttribute('data-theme', state.opts.theme);
    // Caché jusqu'à ce que le CSS soit chargé (évite un « flash » non stylé).
    root.style.visibility = 'hidden';

    root.innerHTML =
      '<button type="button" class="mscn-avatar" aria-expanded="false" aria-controls="mscn-bubble">' +
        '<span class="mscn-halo" aria-hidden="true"></span>' +
        '<span class="mscn-figure"></span>' +
      '</button>' +
      '<div class="mscn-bubble" id="mscn-bubble" role="group">' +
        '<p class="mscn-text"></p>' +
        '<div class="mscn-actions"></div>' +
        '<div class="mscn-panel" hidden></div>' +
        '<button type="button" class="mscn-close">' + CLOSE_ICON + '</button>' +
      '</div>' +
      '<div class="mscn-sr" role="status" aria-live="polite" aria-atomic="true"></div>';

    state.root = root;
    state.avatar = root.querySelector('.mscn-avatar');
    state.bubble = root.querySelector('.mscn-bubble');
    state.textEl = root.querySelector('.mscn-text');
    state.actionsEl = root.querySelector('.mscn-actions');
    state.closeBtn = root.querySelector('.mscn-close');
    state.srEl = root.querySelector('.mscn-sr');
    state.panelEl = root.querySelector('.mscn-panel');
    if (state.opts.size) root.style.setProperty('--mscn-size', state.opts.size);

    (host || document.body).appendChild(root);

    bindEvents();

    // Le personnage : Loby, non interactif ici (c'est le bouton-avatar qui
    // reçoit le clic, le clavier et le glisser ; on lui transmet les réactions).
    whenLoby((Loby) => {
      if (state.root !== root) return;
      state.loby = Loby.create(root.querySelector('.mscn-figure'), {
        state: state.mood,
        interactive: false,
        sketch: state.opts.sketch,
        reducedMotion: state.still ? true : 'auto',
      });
      if (!state.asleep) state.loby.enter();
    });

    ensureCSS().then(() => {
      if (state.root === root) root.style.visibility = '';
    });
  }

  function bindEvents() {
    listen(state.avatar, 'click', onAvatarClick);
    listen(state.closeBtn, 'click', () => hide('close'));

    // Survol ou focus dans la bulle : on met le minuteur en pause
    // (WCAG 2.2.1 — l'utilisateur a le temps de lire).
    listen(state.bubble, 'mouseenter', () => { state.hovering = true; clearTimeout(state.hideTimer); });
    listen(state.bubble, 'mouseleave', () => { state.hovering = false; resumeHide(); });
    listen(state.bubble, 'focusin', () => clearTimeout(state.hideTimer));
    listen(state.bubble, 'focusout', () => setTimeout(resumeHide, 0));

    // Échap ferme la bulle, où que soit le focus.
    // Alt + N (configurable) : ouvrir l'aide depuis n'importe où.
    listen(document, 'keydown', (e) => {
      if ((e.key === 'Escape' || e.key === 'Esc') && state.current) { hide('escape'); return; }
      if (state.opts.shortcut && e.altKey && !e.ctrlKey && !e.metaKey && e.code === state.opts.shortcut) {
        e.preventDefault();
        state.avatar.focus();
        if (state.asleep) wake();
        if (!state.current) openHelp();
      }
    });

    if (state.root.classList.contains('mscn--floating') && state.opts.draggable) setupDrag();
  }

  /* --- Déplacement : glisser Loby, elle s'aimante au coin le plus proche --- */
  function setupDrag() {
    const avatar = state.avatar;
    listen(avatar, 'pointerdown', (e) => {
      if (e.button > 0) return;
      const rect = state.root.getBoundingClientRect();
      state.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - rect.left, dy: e.clientY - rect.top, moving: false };
    });
    listen(avatar, 'pointermove', (e) => {
      const d = state.drag;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moving) {
        // Seuil de 6 px : en dessous, c'est un simple clic.
        if (Math.abs(e.clientX - d.x) < 6 && Math.abs(e.clientY - d.y) < 6) return;
        d.moving = true;
        try { avatar.setPointerCapture(e.pointerId); } catch (err) { /* ancien navigateur */ }
        if (state.current) hide('drag');
        state.root.classList.add('is-dragging');
      }
      const w = state.root.offsetWidth;
      const h = state.root.offsetHeight;
      const left = Math.min(Math.max(e.clientX - d.dx, 0), window.innerWidth - w);
      const top = Math.min(Math.max(e.clientY - d.dy, 0), window.innerHeight - h);
      const s = state.root.style;
      s.inset = 'auto';
      s.right = 'auto';
      s.bottom = 'auto';
      s.left = left + 'px';
      s.top = top + 'px';
    });
    const end = (e) => {
      const d = state.drag;
      if (!d || d.id !== e.pointerId) return;
      state.drag = null;
      if (!d.moving) return;
      state.justDragged = true;
      setTimeout(() => { state.justDragged = false; }, 50);
      const rect = state.root.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const corner = (cy < window.innerHeight / 2 ? 'top' : 'bottom') + '-' + (cx < window.innerWidth / 2 ? 'left' : 'right');
      setPosition(corner, rect);
    };
    listen(avatar, 'pointerup', end);
    listen(avatar, 'pointercancel', end);
  }

  /** Applique un coin. `from` (rect) permet d'animer le trajet (technique FLIP). */
  function setPosition(pos, from) {
    if (POSITIONS.indexOf(pos) === -1 && pos !== 'auto') return api;
    state.pos = pos;
    const root = state.root;
    if (root) {
      ['inset', 'left', 'top', 'right', 'bottom', 'transform', 'transition'].forEach((p) => { root.style[p] = ''; });
      root.classList.remove('is-dragging');
      root.setAttribute('data-pos', pos);
      if (from && !state.reducedMotion && !state.still) {
        const to = root.getBoundingClientRect();
        root.style.transform = 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)';
        void root.offsetWidth;
        root.style.transition = 'transform .35s cubic-bezier(.34,1.56,.64,1)';
        root.style.transform = '';
        setTimeout(() => { if (state.root) state.root.style.transition = ''; }, 400);
      }
    }
    savePref('pos', pos);
    emit('position', pos);
    return api;
  }

  /** Animations réduites par choix de l'utilisateur (en plus du réglage système). */
  function setStill(still) {
    state.still = !!still;
    if (state.root) state.root.classList.toggle('mscn--still', state.still);
    syncMotion();
    savePref('still', state.still);
    emit('motion', { reduced: state.still });
    return api;
  }

  /** Met à jour tous les libellés selon la langue et l'état. */
  function refreshLabels() {
    if (!state.root) return;
    const dir = RTL_LANGS.indexOf(state.lang) !== -1 ? 'rtl' : 'ltr';
    state.root.setAttribute('lang', state.lang);
    state.root.setAttribute('dir', dir);
    state.avatar.setAttribute('aria-label', state.asleep ? t('avatarAsleep') : t('avatar'));
    state.bubble.setAttribute('aria-label', t('bubble'));
    state.closeBtn.setAttribute('aria-label', t('close'));
    state.closeBtn.setAttribute('title', t('close'));
    state.root.classList.toggle('is-asleep', state.asleep);
    if (state.opts.shortcut) {
      state.avatar.setAttribute('aria-keyshortcuts', 'Alt+' + state.opts.shortcut.replace(/^Key|^Digit/, ''));
    }
  }

  /* =====================================================================
     7. Humeurs
     ---------------------------------------------------------------------
     Une humeur = une des 12 expressions de Loby. Clignements, regard,
     respiration et transitions sont gérés par le personnage lui-même.
     ===================================================================== */
  function setMood(input) {
    const mood = moodName(input);
    if (!mood) {
      log('humeur inconnue ignorée :', input);
      return api;
    }
    if (!state.root) { state.opts.mood = mood; return api; }

    const previous = state.mood;
    clearTimeout(state.followTimer);
    state.mood = mood;
    if (previous !== mood) state.moodAt = Date.now();
    state.root.setAttribute('data-mood', mood);
    // Même humeur : Loby rejoue elle-même les expressions « événement »
    // (un deuxième « bravo » doit se voir), sinon elle ne bouge pas.
    if (state.loby) state.loby.set(mood, { keepPoint: true });

    const follow = MOOD_FOLLOW[mood];
    if (follow && !state.asleep) {
      state.followTimer = setTimeout(() => { if (state.mood === mood) setMood(follow[0]); }, follow[1]);
    }
    if (previous !== mood) emit('mood', { mood, previous });
    return api;
  }

  /** Humeur « au repos » : endormie, ou simplement calme. */
  function restMood() {
    clearTimeout(state.moodTimer);
    setMood(state.asleep ? 'sleeping' : 'calm');
  }

  /* =====================================================================
     8. Messages : say(), bulle, file d'attente
     ===================================================================== */

  /**
   * Normalise l'entrée de say() en message complet.
   *  say('Bonjour')
   *  say({ fr: 'Bonjour', en: 'Hello', ar: 'مرحبًا' })
   *  say({ text: '…', mood: 'happy', actions: [...] })
   */
  function normalize(input, options) {
    const isMsg = input && typeof input === 'object' && 'text' in input;
    const msg = Object.assign(
      {
        id: null,
        text: '',
        mood: null,         // humeur pendant le message (sinon « parle » puis repos)
        actions: [],        // [{ label, onClick(api), primary, keepOpen }]
        duration: null,     // ms ; null = calculée selon la longueur ; 0 = reste ouverte
        priority: 'normal', // 'low' | 'normal' | 'high'
        force: false,       // ignorer le gouverneur (ex. visite guidée)
        source: 'app',      // 'app' | 'rule' | 'user'
      },
      isMsg ? input : { text: input },
      options || {}
    );
    if (!msg.id) msg.id = 'msg-' + (++state.msgCount);
    if (!Array.isArray(msg.actions)) msg.actions = [];
    return msg;
  }

  /** Le niveau d'aide autorise-t-il un message de cette priorité ? */
  function levelAllows(priority) {
    if (state.level === 'many') return true;
    if (state.level === 'few') return priority === 'high';
    return false; // 'demand' : seulement quand l'utilisateur demande
  }

  /**
   * Le gouverneur anti-Clippy : Loby a-t-elle le droit de parler ?
   * Renvoie true, ou { reason, wait? } expliquant le refus.
   */
  function gate(msg) {
    if (!state.ready) return { reason: 'not-ready' };
    if (msg.source === 'user') return true; // l'utilisateur a demandé : on répond toujours
    if (msg.force) return true;
    if (state.asleep) return { reason: 'asleep' };
    if (!levelAllows(msg.priority)) return { reason: 'level' };
    if (state.current) return { reason: 'busy' };
    const wait = state.lastAuto + state.opts.cooldown - Date.now();
    if (wait > 0) return { reason: 'cooldown', wait: Math.ceil(wait) };
    return true;
  }

  /**
   * Fait parler Loby. Renvoie true si le message est affiché (ou mis en
   * file d'attente), false s'il a été refusé par le gouverneur.
   */
  function say(input, options) {
    const msg = normalize(input, options);
    if (!resolveText(msg.text)) return false;

    const verdict = gate(msg);
    if (verdict !== true) {
      emit('blocked', Object.assign({ id: msg.id }, verdict));
      return false;
    }

    if (msg.source !== 'user' && !msg.force) state.lastAuto = Date.now();

    if (state.current) {
      if (msg.source === 'user') {
        show(msg); // l'utilisateur passe avant tout
      } else {
        // Message forcé : on attend la fin du message en cours.
        state.queue.push(msg);
        if (state.queue.length > 5) state.queue.shift();
      }
      return true;
    }
    show(msg);
    return true;
  }

  /** Durée d'affichage par défaut : assez pour lire, sans s'éterniser. */
  function readingTime(msg, text) {
    if (msg.duration != null) return msg.duration;
    const base = 4000 + text.length * 60;
    const withActions = msg.actions.length ? 8000 : 0;
    return Math.min(Math.max(base + withActions, 5000), 20000);
  }

  function renderActions(msg) {
    state.actionsEl.textContent = '';
    msg.actions.forEach((action) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mscn-btn' + (action.primary ? ' mscn-btn--primary' : '') +
        (action.link ? ' mscn-btn--link' : '');
      btn.textContent = resolveText(action.label);
      btn.addEventListener('click', () => {
        let keep = !!action.keepOpen;
        if (typeof action.onClick === 'function') {
          try { if (action.onClick(api) === false) keep = true; } catch (err) { log(err); }
        }
        emit('action', { id: msg.id, label: resolveText(action.label) });
        if (!keep && state.current === msg) hide('action');
      });
      state.actionsEl.appendChild(btn);
    });
    state.actionsEl.hidden = msg.actions.length === 0;
  }

  /** Annonce aux lecteurs d'écran (vider puis remplir pour forcer la lecture). */
  function announce(text) {
    clearTimeout(state.announceTimer);
    state.srEl.textContent = '';
    state.announceTimer = setTimeout(() => { if (state.srEl) state.srEl.textContent = text; }, 60);
  }

  function show(msg) {
    clearTimeout(state.hideTimer);
    clearTimeout(state.moodTimer);
    clearTimeout(state.nextTimer);

    // Un message hors visite interrompt la visite en cours.
    if (state.tour && !msg.tourStep) endTour(false);

    const text = resolveText(msg.text);
    state.current = msg;
    state.textEl.textContent = text;
    renderActions(msg);
    state.panelEl.hidden = !msg.panel;
    state.root.classList.toggle('has-panel', !!msg.panel);
    if (msg.panel) renderPanel();

    state.root.classList.add('is-open');
    state.avatar.setAttribute('aria-expanded', 'true');
    announce(text);

    // Ouverture demandée par l'utilisateur (réglages, visite) : le focus
    // entre dans la bulle. Jamais pour un message spontané.
    if (msg.focus) {
      setTimeout(() => {
        if (state.current !== msg) return;
        const target = state.bubble.querySelector(
          msg.panel ? '.mscn-panel input, .mscn-panel select, .mscn-panel button' : '.mscn-actions .mscn-btn');
        if (target) target.focus();
      }, 30);
    }

    // Humeur : celle demandée, sinon « serviable » le temps de dire la phrase.
    const mood = moodName(msg.mood);
    if (mood) {
      setMood(mood);
    } else {
      setMood('helpful');
      state.moodTimer = setTimeout(restMood, Math.min(3200, 900 + text.length * 40));
    }
    // Loby regarde (et, si elle aide, montre du doigt) l'élément concerné.
    const about = msg.field || (msg.tourStep && state.spotlight) || null;
    if (state.loby && about && about.nodeType === 1 && document.contains(about)) {
      if (state.mood === 'helpful') setTimeout(() => state.loby && state.current === msg && state.loby.point(about), 60);
      else state.loby.lookAt(about, 3000);
    }

    msg._duration = readingTime(msg, text);
    resumeHide();
    emit('show', { id: msg.id, text, source: msg.source });
  }

  /** (Re)lance la fermeture automatique, sauf si survol/focus dans la bulle. */
  function resumeHide() {
    clearTimeout(state.hideTimer);
    const msg = state.current;
    if (!msg || !msg._duration || state.hovering) return;
    if (state.bubble.contains(document.activeElement)) return;
    state.hideTimer = setTimeout(() => hide('timeout'), msg._duration);
  }

  /**
   * Ferme la bulle.
   * reason : 'close' | 'escape' (rejet explicite), 'timeout', 'action',
   *          'sleep', 'replace', 'api'.
   */
  function hide(reason) {
    const msg = state.current;
    if (!msg) return api;
    clearTimeout(state.hideTimer);
    state.current = null;

    const focusWasInside = state.root.contains(document.activeElement) &&
      document.activeElement !== state.avatar;

    state.root.classList.remove('is-open');
    state.avatar.setAttribute('aria-expanded', 'false');
    if (focusWasInside) state.avatar.focus(); // ne jamais perdre le focus clavier
    if (msg.tourStep && state.tour) endTour(false); // ✕ ou Échap pendant la visite = on arrête
    restMood();

    emit('hide', { id: msg.id, rule: msg.rule || null, reason: reason || 'api' });
    if (reason === 'close' || reason === 'escape') {
      emit('dismiss', { id: msg.id, rule: msg.rule || null, source: msg.source });
      if (msg.rule) countDismiss(msg.rule);
    }

    if (state.queue.length && !state.asleep) {
      const next = state.queue.shift();
      state.nextTimer = setTimeout(() => { if (!state.current) show(next); }, 350);
    }
    return api;
  }

  /* =====================================================================
     9. Outils pour comprendre la page
     ===================================================================== */
  const TEXT_TYPES = ['text', 'email', 'password', 'search', 'tel', 'url', 'number', 'date', 'datetime-local', 'month', 'week', 'time'];

  /** Loby ne s'occupe jamais d'elle-même ni des zones marquées data-mascotte-ignore. */
  function ignored(el) {
    return !el || el.nodeType !== 1 || (state.root && state.root.contains(el)) ||
      !!(el.closest && el.closest('[data-mascotte-ignore]'));
  }

  function isField(el) {
    return !!el && el.nodeType === 1 && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) &&
      ['hidden', 'submit', 'button', 'reset', 'image'].indexOf(el.type) === -1;
  }

  function isTextField(el) {
    return isField(el) && (el.tagName === 'TEXTAREA' || TEXT_TYPES.indexOf(el.type) !== -1);
  }

  function cleanText(s, max) {
    s = String(s || '').replace(/\s+/g, ' ').replace(/[*:]+\s*$/, '').trim();
    return max && s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function textOfIds(ids) {
    return String(ids || '').split(/\s+/).map((id) => {
      const n = id && document.getElementById(id);
      return n ? n.textContent : '';
    }).join(' ');
  }

  /** Nom lisible d'un champ, comme le lirait un lecteur d'écran. */
  function fieldLabel(el) {
    let txt = el.getAttribute('aria-label') || textOfIds(el.getAttribute('aria-labelledby'));
    if (!cleanText(txt) && el.labels && el.labels.length) {
      // On ne garde que le texte propre du <label>, sans ses sous-éléments d'aide.
      const label = el.labels[0].cloneNode(true);
      label.querySelectorAll('input, select, textarea, small, .hint, [aria-hidden="true"]').forEach((n) => n.remove());
      txt = label.textContent;
    }
    if (!cleanText(txt)) txt = el.getAttribute('placeholder') || el.name || el.id || '';
    return cleanText(txt, 60);
  }

  /** Indice disponible pour un champ : data-mascotte-hint > aria-describedby > title. */
  function fieldHint(el) {
    return cleanText(el.getAttribute('data-mascotte-hint') ||
      textOfIds(el.getAttribute('aria-describedby')) || el.getAttribute('title') || '', 160);
  }

  function fieldKey(el) {
    return el.id || el.name || fieldLabel(el);
  }

  function invalidFieldsOf(form) {
    return [].filter.call(form.elements || [], (f) => isField(f) && f.willValidate && !f.validity.valid);
  }

  /** Amène le focus (et le regard) sur un champ. */
  function focusField(el) {
    if (!el || !document.contains(el)) return;
    try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
    if (el.scrollIntoView) {
      el.scrollIntoView({ block: 'center', behavior: state.reducedMotion ? 'auto' : 'smooth' });
    }
  }

  /* --- Fautes de frappe courantes dans les e-mails --- */
  const MAIL_DOMAINS = ['gmail.com', 'hotmail.com', 'hotmail.fr', 'outlook.com', 'outlook.fr', 'live.fr',
    'yahoo.com', 'yahoo.fr', 'icloud.com', 'orange.fr', 'free.fr', 'sfr.fr', 'laposte.net', 'wanadoo.fr', 'protonmail.com'];

  function distance(a, b) {
    // Distance de Levenshtein (petites chaînes : version simple suffisante).
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return row[b.length];
  }

  function suggestDomain(domain) {
    domain = domain.toLowerCase();
    if (MAIL_DOMAINS.indexOf(domain) !== -1) return null;
    let best = null;
    let bestD = 3;
    MAIL_DOMAINS.forEach((d) => {
      const dist = distance(domain, d);
      if (dist > 0 && dist < bestD) { best = d; bestD = dist; }
    });
    return best;
  }

  /**
   * Diagnostique un champ. Renvoie null s'il va bien, sinon
   * { kind, … } décrivant le problème.
   *  onSubmit : true quand l'utilisateur tente d'envoyer (on signale
   *  alors aussi les champs obligatoires vides).
   */
  function diagnose(el, onSubmit) {
    const value = String(el.value || '').trim();
    if (el.type === 'email' && value) {
      const at = value.lastIndexOf('@');
      if (at < 1) return { kind: 'email-at' };
      const domain = value.slice(at + 1);
      if (!domain || domain.indexOf('.') < 1 || /\.$/.test(domain)) return { kind: 'email-domain' };
      const fix = suggestDomain(domain);
      if (fix) return { kind: 'email-typo', suggestion: value.slice(0, at + 1) + fix, soft: true };
    }
    const v = el.validity;
    if (!v || v.valid) return null;
    if (v.valueMissing) return onSubmit ? { kind: 'required' } : null;
    if (v.tooShort) return { kind: 'too-short', min: el.minLength, n: value.length };
    if (v.rangeUnderflow || v.rangeOverflow) return { kind: 'range', min: el.min, max: el.max };
    if (v.patternMismatch) return { kind: 'pattern' };
    return { kind: 'generic' };
  }

  /* =====================================================================
     10. Détecteurs : ils observent et émettent des « signaux »
     ---------------------------------------------------------------------
     Un signal = un fait observé (« le champ e-mail est invalide »).
     Les règles (section 11) décident ensuite s'il faut parler.
     ===================================================================== */

  /** Point d'entrée unique : détecteurs internes, API et événements DOM. */
  function signal(name, ctx) {
    if (!state.ready || !name) return api;
    ctx = ctx || {};
    state.lastSignal = { name, at: Date.now() };
    emit('signal', { name, ctx });
    runRules(name, ctx);
    return api;
  }

  /** Réaction silencieuse : une expression, sans bulle (pas de bavardage). */
  function react(mood, ms) {
    mood = moodName(mood);
    if (!state.root || state.asleep || !mood) return api;
    setMood(mood);
    clearTimeout(state.moodTimer);
    state.moodTimer = setTimeout(() => {
      // Retour à l'humeur du message ouvert, sinon au repos.
      if (state.current && state.current.mood) setMood(state.current.mood);
      else restMood();
    }, ms || 1800);
    return api;
  }

  function detectorOn(name) {
    const d = state.opts.detectors || {};
    return d[name] !== false;
  }

  function setupDetectors() {
    // Suivi du formulaire en cours (pour l'aide contextuelle).
    listen(document, 'focusin', (e) => {
      if (ignored(e.target)) return;
      const form = e.target.form || (e.target.closest && e.target.closest('form'));
      if (form) state.lastForm = form;
    }, true);

    // Événement DOM générique : document.dispatchEvent(new CustomEvent('mascotte:signal',
    //   { detail: { name: 'success', message: '…' } }))  — fonctionne même sans référence à l'API.
    listen(document, 'mascotte:signal', (e) => {
      const d = e.detail || {};
      if (d.name) signal(d.name, d);
    });

    if (detectorOn('formIdle')) setupFormIdle();
    if (detectorOn('invalidInput')) setupInvalidInput();
    if (detectorOn('rageClick')) setupRageClick();
    if (detectorOn('success')) setupSuccess();
    if (detectorOn('tips')) setupTips();
    if (detectorOn('firstVisit')) setupFirstVisit();
    if (detectorOn('inactivity')) setupInactivity();
  }

  /* --- 10.0 Inactivité : personne ne bouge → Loby bâille (sans rien dire) ---
     Elle reprend son calme au premier geste. Jamais pendant un message,
     une visite guidée, ni quand elle dort. */
  function setupInactivity() {
    if (!(state.opts.tiredDelay > 0)) return;
    let last = 0;
    const arm = () => {
      clearTimeout(state.tiredTimer);
      state.tiredTimer = setTimeout(() => {
        if (state.asleep || state.current || state.tour || document.hidden) { arm(); return; }
        setMood('tired');
        signal('inactivity', {});
      }, state.opts.tiredDelay);
    };
    const activity = () => {
      // (petit délai de grâce : le geste qui la fatigue ne la réveille pas aussitôt)
      if (state.mood === 'tired' && !state.asleep && Date.now() - state.moodAt > 1500) restMood();
      const t = Date.now();
      if (t - last < 1000) return; // inutile de réarmer à chaque pixel
      last = t;
      arm();
    };
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'].forEach((type) => {
      listen(window, type, activity, { passive: true, capture: true });
    });
    arm();
    state.cleanup.push(() => clearTimeout(state.tiredTimer));
  }

  /* --- 10.1 Hésitation : focus dans un champ, aucune saisie pendant idleDelay --- */
  function setupFormIdle() {
    const clearIdle = () => { clearTimeout(state.idleTimer); state.idleField = null; };
    const armIdle = (field) => {
      clearTimeout(state.idleTimer);
      state.idleField = field;
      state.idleTimer = setTimeout(() => {
        if (document.activeElement !== field || document.hidden) return;
        const problem = diagnose(field, false);
        signal('form-idle', {
          field,
          key: fieldKey(field),
          label: fieldLabel(field),
          hint: fieldHint(field),
          example: cleanText(field.getAttribute('placeholder'), 80),
          empty: !String(field.value || '').trim(),
          problem,
        });
      }, state.opts.idleDelay);
    };
    listen(document, 'focusin', (e) => {
      if (!ignored(e.target) && isTextField(e.target)) armIdle(e.target); else clearIdle();
    }, true);
    listen(document, 'focusout', (e) => { if (e.target === state.idleField) clearIdle(); }, true);
    const activity = (e) => { if (e.target === state.idleField) armIdle(state.idleField); };
    listen(document, 'input', activity, true);
    listen(document, 'keydown', activity, true);
    state.cleanup.push(clearIdle);
  }

  /* --- 10.2 Erreur de saisie : à la sortie du champ, ou à l'envoi --- */
  function setupInvalidInput() {
    // « change » = l'utilisateur a fini de modifier le champ (pas pendant la frappe).
    listen(document, 'change', (e) => {
      const el = e.target;
      if (ignored(el) || !isField(el)) return;
      const problem = diagnose(el, false);
      if (problem) reportInvalid(el, problem, { count: 1, onSubmit: false });
    }, true);

    // « invalid » : déclenché par l'envoi ou par checkValidity(). On regroupe
    // les champs fautifs d'un même envoi et on ne parle que du premier.
    listen(document, 'invalid', (e) => {
      const el = e.target;
      if (ignored(el) || !isField(el)) return;
      if (state.invalidBatch.indexOf(el) === -1) state.invalidBatch.push(el);
      clearTimeout(state.invalidTimer);
      state.invalidTimer = setTimeout(() => {
        const batch = state.invalidBatch;
        state.invalidBatch = [];
        const first = batch[0];
        if (!first) return;
        const problem = diagnose(first, true) || { kind: 'generic' };
        reportInvalid(first, problem, { count: batch.length, onSubmit: true });
      }, 30);
    }, true);

    // Champ corrigé : petite réaction de joie, sans bulle, et on retire
    // le message qui le concernait.
    listen(document, 'input', (e) => {
      const el = e.target;
      if (!state.errorFields.has(el)) return;
      if (el.validity && el.validity.valid && !diagnose(el, false)) {
        state.errorFields.delete(el);
        if (state.current && state.current.field === el) hide('fixed');
        react('happy', 1600);
        emit('signal', { name: 'input-fixed', ctx: { field: el } });
      }
    }, true);
  }

  function reportInvalid(el, problem, extra) {
    if (!problem.soft) state.errorFields.add(el);
    signal('invalid-input', Object.assign({
      field: el,
      key: fieldKey(el) + ':' + problem.kind + ':' + String(el.value || '').trim(),
      label: fieldLabel(el),
      hint: fieldHint(el),
      kind: problem.kind,
      problem,
    }, extra));
  }

  /* --- 10.3 Clics de rage : ≥ 4 clics en 1,2 s au même endroit --- */
  function setupRageClick() {
    listen(document, 'pointerdown', (e) => {
      if (e.button > 0 || ignored(e.target)) return;
      const now = Date.now();
      const x = e.clientX;
      const y = e.clientY;
      state.clicks = state.clicks.filter((c) => now - c.t < 1200 && Math.abs(c.x - x) < 40 && Math.abs(c.y - y) < 40);
      state.clicks.push({ t: now, x, y });
      if (state.clicks.length < 4) return;
      state.clicks = [];

      const hit = document.elementFromPoint(x, y) || e.target;
      const el = (hit.closest && hit.closest('button, a, input, select, textarea, label, [role="button"], [tabindex]')) || hit;
      const disabled = !!el.disabled || el.getAttribute('aria-disabled') === 'true';
      const form = el.form || (el.closest && el.closest('form'));
      signal('rage-click', {
        target: el,
        key: disabled ? 'disabled' : 'generic',
        disabled,
        form,
        invalidFields: form ? invalidFieldsOf(form) : [],
      });
    }, true);
  }

  /* --- 10.4 Succès : envoi d'un formulaire valide --- */
  function setupSuccess() {
    listen(document, 'submit', (e) => {
      const form = e.target;
      if (ignored(form)) return;
      // Avec novalidate, le navigateur ne vérifie rien : on le fait
      // (checkValidity déclenche les événements « invalid » observés plus haut).
      if (!form.checkValidity()) return;
      if (form.getAttribute('data-mascotte-success') === 'manual') return; // l'app signalera elle-même
      signal('success', { form, message: form.getAttribute('data-mascotte-success') || null });
    }, true);
  }

  /* --- 10.5 Nouvelle section : astuce data-mascotte-tip, après un temps de présence --- */
  function tipOf(el) {
    const ds = el.dataset;
    const base = ds.mascotteTip || '';
    const out = {};
    availableLangs().forEach((lang) => {
      const v = ds['mascotteTip' + lang.charAt(0).toUpperCase() + lang.slice(1)] || base;
      if (v) out[lang] = v;
    });
    return out;
  }

  function setupTips() {
    if (!('IntersectionObserver' in window)) return;
    const elements = document.querySelectorAll(state.opts.tipSelector);
    if (!elements.length) return;
    state.tipObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        // « Vraiment regardée » : 60 % visible, ou la moitié de l'écran pour les grandes sections.
        const seen = entry.isIntersecting && (entry.intersectionRatio >= 0.6 ||
          entry.intersectionRect.height >= window.innerHeight * 0.5);
        clearTimeout(state.tipTimers.get(el));
        if (!seen) return;
        state.tipTimers.set(el, setTimeout(() => {
          signal('section-enter', { el, key: el.id || el.getAttribute('data-mascotte-tip'), tip: tipOf(el) });
        }, state.opts.tipDwell));
      });
    }, { threshold: [0, 0.3, 0.6, 1] });
    elements.forEach((el) => state.tipObserver.observe(el));
    state.cleanup.push(() => {
      state.tipObserver.disconnect();
      state.tipTimers.forEach(clearTimeout);
      state.tipTimers.clear();
    });
  }

  /* --- 10.6 Première visite --- */
  function setupFirstVisit() {
    if (state.prefs.visited) return;
    savePref('visited', true);
    // Tant que l'accueil n'a pas eu lieu, les astuces de section attendent.
    state.welcomePending = true;
    const timer = setTimeout(() => {
      state.welcomePending = false;
      signal('first-visit', {});
    }, 1500);
    state.cleanup.push(() => clearTimeout(timer));
  }

  /* =====================================================================
     11. Règles : d'un signal à une intervention
     ---------------------------------------------------------------------
     Une règle = { id, on, when?, say, priority?, mood?, once?, fallbackMood? }
       on           : nom du signal écouté
       when(ctx)    : condition facultative
       say(ctx,api) : message (chaîne, {fr,en,ar} ou objet message), ou null
       once         : ne la dire qu'une fois par contexte et par session (défaut true)
       fallbackMood : si le gouverneur refuse la parole, simple expression silencieuse
     Une règle ignorée deux fois (bouton ✕ ou Échap) se tait d'elle-même.
     ===================================================================== */
  const BUILTIN_RULES = [
    {
      id: 'welcome',
      on: 'first-visit',
      priority: 'normal',
      mood: 'happy',
      say: () => ({
        text: state.opts.welcome || fmt('welcome'),
        duration: 0, // reste ouverte : c'est la présentation (fermeture d'un geste)
        actions: (hasTour() ? [{ label: fmt('tourOffer'), primary: true, onClick: () => startTour() }] : [])
          .concat([
            { label: fmt('gotIt'), primary: !hasTour() },
            { label: fmt('onlyOnDemand'), onClick: () => setLevel('demand') },
          ]),
      }),
      muteable: false,
    },
    {
      id: 'form-idle',
      on: 'form-idle',
      priority: 'normal',
      mood: 'curious',        // penche la tête… puis réfléchit avec vous (MOOD_FOLLOW)
      fallbackMood: 'curious',
      when: (ctx) => ctx.empty || !!ctx.problem,
      say: (ctx) => {
        const label = iso(ctx.label);
        const text = ctx.hint ? fmt('idleHint', { label, hint: ctx.hint })
          : ctx.example ? fmt('idleExample', { label, example: iso(ctx.example) })
          : fmt('idleGeneric', { label });
        return { text, field: ctx.field };
      },
    },
    {
      id: 'invalid-input',
      on: 'invalid-input',
      priority: 'high',
      mood: 'surprised',      // sursaute… puis cherche la solution (MOOD_FOLLOW)
      fallbackMood: 'surprised',
      say: (ctx) => {
        const p = ctx.problem;
        const label = iso(ctx.label);
        const hint = ctx.hint || '';
        const field = ctx.field;
        const keys = {
          'email-at': ['emailAt'],
          'email-domain': ['emailDomain'],
          'email-typo': ['emailTypo', { suggestion: iso(p.suggestion) }],
          required: ['required', { label }],
          'too-short': ['tooShort', { label, min: p.min, n: p.n }],
          range: ['range', { label, min: p.min, max: p.max }],
          pattern: ['pattern', { label, hint }],
          generic: ['generic', { label, hint }],
        };
        const k = keys[p.kind] || keys.generic;
        let text = fmt(k[0], k[1]);
        if (ctx.count > 1) text = joinText(text, fmt('moreErrors', { count: ctx.count }));

        const actions = [];
        if (p.kind === 'email-typo') {
          actions.push({
            label: fmt('fixIt'),
            primary: true,
            onClick: () => {
              field.value = p.suggestion;
              field.dispatchEvent(new Event('input', { bubbles: true }));
              field.dispatchEvent(new Event('change', { bubbles: true }));
              focusField(field);
              react('proud', 1800);
            },
          });
        } else if (document.activeElement !== field) {
          actions.push({ label: fmt('goToField'), primary: true, onClick: () => focusField(field) });
        }
        return { text, actions, field, mood: p.kind === 'email-typo' ? 'thinking' : 'surprised' };
      },
    },
    {
      id: 'rage-click',
      on: 'rage-click',
      priority: 'high',
      mood: 'surprised',
      fallbackMood: 'surprised',
      once: false,
      say: (ctx) => {
        if (ctx.disabled) {
          const n = ctx.invalidFields.length;
          const text = n === 0 ? fmt('rageDisabled') : n === 1 ? fmt('rageDisabled1') : fmt('rageDisabledN', { count: n });
          const actions = n ? [{ label: fmt('showMe'), primary: true, onClick: () => focusField(ctx.invalidFields[0]) }] : [];
          return { text, actions };
        }
        return { text: fmt('rageGeneric') };
      },
    },
    {
      id: 'section-tip',
      on: 'section-enter',
      priority: 'low',
      mood: 'helpful',
      // Pas d'astuce avant l'accueil : la présentation passe en premier.
      when: (ctx) => !state.welcomePending && Object.keys(ctx.tip || {}).length > 0,
      say: (ctx) => ctx.tip,
    },
    {
      id: 'success',
      on: 'success',
      priority: 'high',
      mood: 'excited',      // explose de joie, puis se pose, fière (MOOD_FOLLOW)
      fallbackMood: 'excited',
      once: false,
      muteable: false,
      say: (ctx) => ({ text: ctx.message || fmt('success'), duration: 4000 }),
    },
  ];

  function setupRules() {
    const disabled = state.opts.disableRules || [];
    const custom = Array.isArray(state.opts.rules) ? state.opts.rules : [];
    state.rules = [];
    // Règles personnalisées d'abord : elles passent avant les règles intégrées.
    custom.forEach(addRule);
    BUILTIN_RULES.forEach((r) => { if (disabled.indexOf(r.id) === -1) state.rules.push(r); });
  }

  /** Ajoute (ou remplace) une règle. Les règles ajoutées passent en priorité. */
  function addRule(rule) {
    if (!rule || !rule.id || !rule.on) return api;
    state.rules = state.rules.filter((r) => r.id !== rule.id);
    state.rules.unshift(rule);
    return api;
  }

  function removeRule(id) {
    state.rules = state.rules.filter((r) => r.id !== id);
    return api;
  }

  function isMuted(id) {
    return !!(state.prefs.muted && state.prefs.muted[id]);
  }

  function muteRule(id, auto) {
    savePref('muted', Object.assign({}, state.prefs.muted, { [id]: true }));
    emit('rule-muted', { id, auto: !!auto });
    return api;
  }

  function unmuteRule(id) {
    const muted = Object.assign({}, state.prefs.muted);
    const dismissed = Object.assign({}, state.prefs.dismissed);
    delete muted[id];
    delete dismissed[id];
    savePref('muted', muted);
    savePref('dismissed', dismissed);
    emit('rule-unmuted', { id });
    return api;
  }

  /** Loby apprend à se taire : 2 rejets explicites d'une même règle = silence. */
  function countDismiss(id) {
    const dismissed = Object.assign({}, state.prefs.dismissed);
    dismissed[id] = (dismissed[id] || 0) + 1;
    savePref('dismissed', dismissed);
    const rule = state.rules.find((r) => r.id === id);
    if (dismissed[id] >= 2 && rule && rule.muteable !== false && !isMuted(id)) muteRule(id, true);
  }

  function runRules(name, ctx) {
    for (let i = 0; i < state.rules.length; i++) {
      const rule = state.rules[i];
      if (rule.on !== name) continue;
      const outcome = runRule(rule, ctx);
      log('règle', rule.id, '→', outcome);
      if (outcome === 'shown' || outcome === 'blocked') return; // une seule intervention par signal
    }
  }

  function runRule(rule, ctx) {
    if (isMuted(rule.id)) return 'muted';
    const key = rule.id + '|' + (ctx.key || '');
    if (rule.once !== false && state.shown.has(key)) return 'seen';
    try {
      if (rule.when && !rule.when(ctx, api)) return 'skip';
      let msg = typeof rule.say === 'function' ? rule.say(ctx, api) : rule.say;
      if (!msg) return 'skip';
      const isMsg = typeof msg === 'object' && 'text' in msg;
      msg = normalize(isMsg ? msg : { text: msg }, {
        source: 'rule',
        priority: (isMsg && msg.priority) || rule.priority || 'normal',
        mood: (isMsg && msg.mood) || rule.mood || null,
      });
      msg.rule = rule.id;
      if (rule.muteable !== false) {
        msg.actions = msg.actions.concat({
          label: fmt('mute'),
          link: true,
          onClick: () => {
            muteRule(rule.id);
            say(fmt('muted'), { source: 'user', duration: 3500 });
          },
        });
      }
      if (say(msg)) {
        state.shown.add(key);
        return 'shown';
      }
      if (rule.fallbackMood) react(rule.fallbackMood);
      return 'blocked';
    } catch (err) {
      log('erreur dans la règle', rule.id, err);
      return 'error';
    }
  }

  /* =====================================================================
     12. Contrôle par l'utilisateur
     ===================================================================== */
  function onAvatarClick() {
    if (state.justDragged) return; // fin d'un déplacement, pas un clic
    if (state.asleep) {
      wake();
      say(t('wakeMsg'), { source: 'user', mood: 'happy' });
      return;
    }
    // Une petite réaction de Loby à chaque clic (rebond, mèche, cœur).
    if (state.loby) state.loby.poke();
    if (state.current) { hide('close'); return; }
    openHelp();
  }

  /**
   * L'utilisateur demande de l'aide : on répond toujours, et en
   * fonction du contexte (formulaire en cours, erreurs restantes…).
   */
  function openHelp() {
    emit('help', { lastSignal: state.lastSignal ? state.lastSignal.name : null });
    let msg = null;
    if (typeof state.opts.onHelp === 'function') {
      try { msg = state.opts.onHelp(api, contextSnapshot()); } catch (err) { log(err); }
    }
    if (!msg) msg = contextualHelp();
    say(normalize(msg, { source: 'user' }));
  }

  /** Ce que Loby sait de la situation, transmis aux règles et à onHelp. */
  function contextSnapshot() {
    const form = state.lastForm && document.contains(state.lastForm) ? state.lastForm : null;
    return {
      form,
      invalidFields: form ? invalidFieldsOf(form) : [],
      lastSignal: state.lastSignal,
      lang: state.lang,
    };
  }

  /** Aide par défaut : la plus utile possible selon le contexte. */
  function contextualHelp() {
    const ctx = contextSnapshot();
    const base = [];
    if (hasTour()) base.push({ label: fmt('tour'), onClick: () => startTour() });
    base.push({ label: fmt('settings'), onClick: () => openSettings() });
    base.push({ label: fmt('sleepAction'), onClick: () => sleep() });
    const fields = ctx.invalidFields;
    if (fields.length) {
      return {
        text: fields.length === 1 ? fmt('helpErrors1') : fmt('helpErrorsN', { count: fields.length }),
        mood: 'thinking',
        actions: [{ label: fmt('showMe'), primary: true, onClick: () => focusField(fields[0]) }].concat(base),
      };
    }
    return { text: fmt('askHelp'), actions: base };
  }

  /* --- Panneau de réglages (dans la bulle, contrôles natifs = clavier gratuit) --- */
  function openSettings() {
    say({ text: fmt('settingsTitle'), panel: true, duration: 0, focus: true, source: 'user' });
    emit('settings');
    return api;
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function make(tag, attrs, text) {
    const node = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (attrs[k] === true) node.setAttribute(k, '');
      else if (attrs[k] !== false && attrs[k] != null) node.setAttribute(k, attrs[k]);
    });
    if (text != null) node.textContent = text;
    return node;
  }

  /** Groupe de boutons radio : fieldset + legend, comme un formulaire natif. */
  function radioGroup(key, legend, options, value, onChange, cls) {
    const fs = make('fieldset', { class: 'mscn-field' + (cls ? ' ' + cls : '') });
    fs.appendChild(make('legend', null, legend));
    options.forEach((o) => {
      const label = make('label', { class: 'mscn-choice' });
      const input = make('input', { type: 'radio', name: 'mscn-' + key, value: o[0], 'data-k': key + ':' + o[0] });
      input.checked = o[0] === value;
      input.addEventListener('change', () => { if (input.checked) onChange(o[0]); });
      label.appendChild(input);
      label.appendChild(make('span', null, o[1]));
      fs.appendChild(label);
    });
    return fs;
  }

  function selectField(key, label, options, value, onChange) {
    const wrap = make('div', { class: 'mscn-field' });
    const id = 'mscn-' + key;
    wrap.appendChild(make('label', { for: id, class: 'mscn-label' }, label));
    const select = make('select', { id, class: 'mscn-select', 'data-k': key });
    options.forEach((o) => {
      const opt = make('option', { value: o[0], lang: o[2] || null }, o[1]);
      opt.selected = o[0] === value;
      select.appendChild(opt);
    });
    select.addEventListener('change', () => onChange(select.value));
    wrap.appendChild(select);
    return wrap;
  }

  function renderPanel() {
    const p = state.panelEl;
    const active = document.activeElement;
    const focusKey = p.contains(active) ? active.getAttribute('data-k') : null;
    p.textContent = '';

    p.appendChild(radioGroup('level', t('level'),
      LEVELS.map((l) => [l, t('level' + cap(l))]), state.level, setLevel));

    const row = make('div', { class: 'mscn-row' });
    row.appendChild(selectField('lang', t('language'),
      availableLangs().map((l) => [l, LANG_NAMES[l] || l, l]), state.lang, setLang));
    row.appendChild(selectField('theme', t('theme'),
      THEMES.map((x) => [x, t('theme' + cap(x))]), state.opts.theme, setTheme));
    p.appendChild(row);

    const motion = make('label', { class: 'mscn-choice mscn-switch' });
    const box = make('input', { type: 'checkbox', 'data-k': 'still' });
    box.checked = state.still;
    box.addEventListener('change', () => setStill(box.checked));
    motion.appendChild(box);
    motion.appendChild(make('span', null, t('motion')));
    p.appendChild(motion);

    // Position : alternative au glisser-déposer (WCAG 2.5.7).
    if (state.root.classList.contains('mscn--floating')) {
      const current = state.pos === 'auto'
        ? (state.root.getAttribute('dir') === 'rtl' ? 'bottom-left' : 'bottom-right') : state.pos;
      p.appendChild(radioGroup('pos', t('position'), [
        ['top-left', t('posTL')], ['top-right', t('posTR')],
        ['bottom-left', t('posBL')], ['bottom-right', t('posBR')],
      ], current, (v) => setPosition(v), 'mscn-grid'));
    }

    // Ce que Loby a appris à taire.
    const muted = state.rules.filter((r) => isMuted(r.id));
    const fs = make('fieldset', { class: 'mscn-field' });
    fs.appendChild(make('legend', null, t('mutedRules')));
    if (!muted.length) fs.appendChild(make('p', { class: 'mscn-note' }, t('noneMuted')));
    muted.forEach((r) => {
      const line = make('div', { class: 'mscn-muted' });
      line.appendChild(make('span', null, resolveText(r.name) || t('rule:' + r.id)));
      const b = make('button', { type: 'button', class: 'mscn-btn mscn-btn--small', 'data-k': 'unmute:' + r.id }, t('unmute'));
      b.addEventListener('click', () => { unmuteRule(r.id); renderPanel(); });
      line.appendChild(b);
      fs.appendChild(line);
    });
    p.appendChild(fs);

    const actions = make('div', { class: 'mscn-actions' });
    const sleepBtn = make('button', { type: 'button', class: 'mscn-btn', 'data-k': 'sleep' }, t('sleepAction'));
    sleepBtn.addEventListener('click', () => sleep());
    const resetBtn = make('button', { type: 'button', class: 'mscn-btn', 'data-k': 'reset' }, t('resetAll'));
    resetBtn.addEventListener('click', () => {
      resetAll();
      say(fmt('resetDone'), { source: 'user', mood: 'happy', duration: 3500 });
    });
    actions.appendChild(sleepBtn);
    actions.appendChild(resetBtn);
    p.appendChild(actions);

    // Après un changement de langue, le focus reste sur le même contrôle.
    if (focusKey) {
      const again = p.querySelector('[data-k="' + focusKey + '"]');
      if (again) again.focus();
    }
  }

  /* --- Visite guidée : courte, sautable, déclenchée seulement si l'utilisateur l'accepte --- */
  function hasTour() {
    return Array.isArray(state.opts.tour) && state.opts.tour.length > 0;
  }

  function startTour(steps) {
    steps = (Array.isArray(steps) ? steps : state.opts.tour || []).filter((s) => s && s.text);
    if (!steps.length) return api;
    if (state.asleep) wake();
    state.tour = { steps, i: -1 };
    emit('tour-start', { steps: steps.length });
    tourGo(0);
    return api;
  }

  function clearSpotlight() {
    if (state.spotlight) state.spotlight.classList.remove('mscn-spotlight');
    state.spotlight = null;
  }

  function tourGo(i) {
    const tour = state.tour;
    if (!tour) return;
    const step = tour.steps[i];
    const last = i === tour.steps.length - 1;
    tour.i = i;

    clearSpotlight();
    const target = typeof step.target === 'string' ? document.querySelector(step.target) : step.target;
    if (target && target.nodeType === 1) {
      target.classList.add('mscn-spotlight');
      state.spotlight = target;
      target.scrollIntoView({ block: 'center', behavior: state.reducedMotion || state.still ? 'auto' : 'smooth' });
    }

    const actions = [{
      label: last ? fmt('tourDone') : fmt('tourNext', { i: i + 1, n: tour.steps.length }),
      primary: true,
      onClick: () => { if (last) endTour(true); else tourGo(i + 1); },
    }];
    if (!last) actions.push({ label: fmt('tourSkip'), link: true, onClick: () => endTour(false) });

    say({ text: step.text, mood: step.mood || null, actions, duration: 0, focus: true, source: 'user', tourStep: true });
    emit('tour-step', { index: i, total: tour.steps.length });
  }

  function endTour(completed) {
    if (!state.tour) return;
    clearSpotlight();
    state.tour = null;
    savePref('toured', true);
    emit('tour-end', { completed: !!completed });
    if (completed) react('proud', 2200);
  }

  function sleep() {
    if (state.asleep) return api;
    state.asleep = true;
    state.queue = [];
    hide('sleep');
    restMood();
    refreshLabels();
    savePref('asleep', true);
    emit('sleep');
    return api;
  }

  function wake() {
    if (!state.asleep) return api;
    state.asleep = false;
    restMood();
    refreshLabels();
    savePref('asleep', false);
    emit('wake');
    return api;
  }

  function setLevel(level) {
    if (LEVELS.indexOf(level) === -1) return api;
    state.level = level;
    savePref('level', level);
    emit('level', level);
    return api;
  }

  function setLang(lang) {
    lang = String(lang || '').slice(0, 2).toLowerCase();
    if (!isSupportedLang(lang)) return api;
    state.lang = lang;
    savePref('lang', lang);
    refreshLabels();
    // Le message affiché change de langue s'il est multilingue.
    if (state.current) {
      state.textEl.textContent = resolveText(state.current.text);
      renderActions(state.current);
      if (state.current.panel) renderPanel();
    }
    emit('lang', lang);
    return api;
  }

  function setTheme(theme) {
    if (THEMES.indexOf(theme) === -1) return api;
    state.opts.theme = theme;
    if (state.root) state.root.setAttribute('data-theme', theme);
    savePref('theme', theme);
    emit('theme', theme);
    return api;
  }

  /** Oublie toutes les préférences de l'utilisateur. */
  /**
   * Oublie tout ce que l'utilisateur a choisi ou appris à Loby,
   * et revient à la configuration du site.
   */
  function resetAll() {
    storage.clear();
    state.prefs = {};
    state.shown.clear();
    state.lastAuto = -Infinity;
    state.level = LEVELS.indexOf(state.opts.level) !== -1 ? state.opts.level : 'many';
    state.lang = detectLang();
    state.opts.theme = state.siteTheme || 'auto';
    state.still = false;
    state.pos = POSITIONS.indexOf(state.opts.position) !== -1 ? state.opts.position : 'auto';
    if (state.root) {
      state.root.setAttribute('data-theme', state.opts.theme);
      state.root.classList.remove('mscn--still');
      syncMotion();
      state.root.setAttribute('data-pos', state.pos);
      ['inset', 'left', 'top', 'right', 'bottom'].forEach((p) => { state.root.style[p] = ''; });
    }
    if (state.asleep) { state.asleep = false; restMood(); }
    refreshLabels();
    emit('reset');
    return api;
  }

  /* =====================================================================
     13. Cycle de vie
     ===================================================================== */
  function init(options) {
    options = options || {};
    if (state.ready) return configure(options);

    state.opts = Object.assign({}, DEFAULTS, options);
    state.prefs = state.opts.persist ? storage.read() : {};

    // Les choix de l'utilisateur l'emportent sur la configuration du site.
    state.lang = detectLang();
    state.level = LEVELS.indexOf(state.prefs.level) !== -1 ? state.prefs.level
      : (LEVELS.indexOf(state.opts.level) !== -1 ? state.opts.level : 'many');
    state.asleep = state.prefs.asleep === true;
    if (THEMES.indexOf(state.opts.theme) === -1) state.opts.theme = 'auto';
    state.siteTheme = state.opts.theme; // valeur du site, pour « Tout réinitialiser »
    if (THEMES.indexOf(state.prefs.theme) !== -1) state.opts.theme = state.prefs.theme;
    state.pos = POSITIONS.indexOf(state.prefs.pos) !== -1 ? state.prefs.pos
      : (POSITIONS.indexOf(state.opts.position) !== -1 ? state.opts.position : 'auto');
    state.still = state.prefs.still === true;

    state.ready = true;
    build();
    state.root.setAttribute('data-pos', state.pos);
    state.root.classList.toggle('mscn--still', state.still);
    refreshLabels();

    watchMedia('(prefers-reduced-motion: reduce)', (reduce) => {
      state.reducedMotion = reduce;
    });

    if (state.asleep) setMood('sleeping');
    else setMood(moodName(state.opts.mood) || 'calm');

    setupRules();
    setupDetectors();

    log('prête — version', VERSION, '| langue', state.lang, '| niveau', state.level);
    emit('ready');
    return api;
  }

  /** Change des options après l'initialisation. */
  function configure(options) {
    options = options || {};
    if (typeof options.debug === 'boolean') state.opts.debug = options.debug;
    if (typeof options.cooldown === 'number' && options.cooldown >= 0) state.opts.cooldown = options.cooldown;
    if (typeof options.idleDelay === 'number' && options.idleDelay > 0) state.opts.idleDelay = options.idleDelay;
    if (Array.isArray(options.rules)) options.rules.forEach(addRule);
    if (Array.isArray(options.tour)) state.opts.tour = options.tour;
    if (options.position) setPosition(options.position);
    if (typeof options.onHelp === 'function') state.opts.onHelp = options.onHelp;
    if (options.strings) state.opts.strings = options.strings;
    if (options.size && state.root) state.root.style.setProperty('--mscn-size', options.size);
    if (options.theme) setTheme(options.theme);
    if (options.lang) setLang(options.lang);
    if (options.level) setLevel(options.level);
    if (options.mood) setMood(options.mood);
    return api;
  }

  function destroy() {
    [state.followTimer, state.tiredTimer, state.hideTimer, state.moodTimer, state.announceTimer, state.nextTimer,
      state.idleTimer, state.invalidTimer].forEach(clearTimeout);
    state.errorFields.clear();
    state.invalidBatch = [];
    state.clicks = [];
    state.cleanup.forEach((fn) => fn());
    state.cleanup = [];
    if (state.root && state.root.parentNode) state.root.parentNode.removeChild(state.root);
    Object.assign(state, {
      root: null, avatar: null, bubble: null, textEl: null, actionsEl: null, closeBtn: null, srEl: null,
      current: null, queue: [], ready: false, mood: 'calm', hovering: false,
    });
    if (state.loby) { state.loby.destroy(); state.loby = null; }
    emit('destroy');
    return api;
  }

  /* =====================================================================
     14. API publique
     ===================================================================== */
  const api = {
    version: VERSION,
    moods: MOODS,
    levels: LEVELS,
    init,
    configure,
    destroy,
    say,
    hide: () => hide('api'),
    help: openHelp,
    sleep,
    wake,
    setMood,
    getMood: () => state.mood,
    setLevel,
    setLang,
    setTheme,
    resetPrefs: resetAll,
    // Contrôle
    settings: openSettings,
    tour: startTour,
    endTour: () => { endTour(false); hide('api'); return api; },
    setPosition: (pos) => setPosition(pos),
    setReducedMotion: setStill,
    // Contexte et règles
    signal,
    react,
    addRule,
    removeRule,
    muteRule: (id) => muteRule(id, false),
    unmuteRule,
    getRules: () => state.rules.map((r) => ({
      id: r.id, on: r.on, priority: r.priority || 'normal',
      muted: isMuted(r.id), dismissed: (state.prefs.dismissed || {})[r.id] || 0,
    })),
    getState: () => ({
      lang: state.lang,
      level: state.level,
      asleep: state.asleep,
      theme: state.opts.theme,
      mood: state.mood,
      speaking: !!state.current,
      position: state.pos,
      reducedMotion: state.still || state.reducedMotion,
      touring: !!state.tour,
      cooldownLeft: Math.max(0, Math.ceil(state.lastAuto + state.opts.cooldown - Date.now())),
    }),
    on,
    off,
    art,
    get element() { return state.root; },
    get loby() { return state.loby; },   // le personnage (poke, point, lookAt, flash…)
  };

  /**
   * Illustration de Loby (décorative, aria-hidden), pour un écran vide,
   * une page d'accueil, une galerie… Elle s'anime mais ne parle jamais.
   *   const fig = Mascotte.art('happy', { size: '120px' });
   *   fig.setAttribute('data-mood', 'sleeping'); // changer d'expression
   * Options : size, theme, track (suivre le pointeur, défaut true), sketch.
   */
  function art(mood, options) {
    options = options || {};
    if (!state.ready) ensureCSS();
    const wrap = document.createElement('span');
    wrap.className = 'mscn mscn--art';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.setAttribute('data-mood', moodName(mood) || 'calm');
    wrap.setAttribute('data-theme', options.theme || state.opts.theme || 'auto');
    if (options.size) wrap.style.setProperty('--mscn-size', options.size);
    wrap.innerHTML = '<span class="mscn-figure"></span>';
    whenLoby((Loby) => {
      const loby = Loby.create(wrap.firstChild, {
        state: moodName(wrap.getAttribute('data-mood')) || 'calm',
        interactive: false,
        fidget: false,
        track: options.track !== false,
        sketch: options.sketch || 'none',
        reducedMotion: state.still ? true : 'auto',
      });
      wrap.loby = loby;
      // L'API historique change l'expression par l'attribut data-mood.
      new MutationObserver(() => {
        const m = moodName(wrap.getAttribute('data-mood'));
        if (m) loby.set(m);
      }).observe(wrap, { attributes: true, attributeFilter: ['data-mood'] });
    });
    return wrap;
  }

  window.Mascotte = api;

  /* =====================================================================
     15. Initialisation automatique
     ---------------------------------------------------------------------
     Par défaut, Loby démarre toute seule avec les attributs data-* du
     <script> (data-lang, data-level, data-theme, data-cooldown…).
     Ajoutez data-auto="false" pour l'initialiser vous-même avec
     Mascotte.init({...}). Un appel explicite à init() est prioritaire.
     ===================================================================== */
  function readScriptOptions() {
    const ds = (SCRIPT && SCRIPT.dataset) || {};
    const opts = {};
    ['theme', 'mood', 'size', 'mount', 'lang', 'level'].forEach((k) => { if (ds[k]) opts[k] = ds[k]; });
    if (ds.cooldown && !isNaN(+ds.cooldown)) opts.cooldown = +ds.cooldown * 1000; // en secondes
    if (ds.idle && !isNaN(+ds.idle)) opts.idleDelay = +ds.idle * 1000;             // en secondes
    if (ds.persist === 'false') opts.persist = false;
    if (ds.debug === 'true') opts.debug = true;
    return opts;
  }

  if (!SCRIPT || SCRIPT.getAttribute('data-auto') !== 'false') {
    const autoStart = () => { if (!state.ready) init(readScriptOptions()); };
    if (document.readyState === 'complete') {
      setTimeout(autoStart, 0);
    } else {
      // DOMContentLoaded ou load : le premier qui arrive (autoStart est idempotent).
      document.addEventListener('DOMContentLoaded', autoStart, { once: true });
      window.addEventListener('load', autoStart, { once: true });
    }
  }
})(window, document);
