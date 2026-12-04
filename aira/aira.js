/*!
 * AÏRA — la fée du temps, guide du Museum 2046.
 * Intégration (2 lignes) :
 *   <link rel="stylesheet" href="aira/aira.css">
 *   <script src="aira/aira.js"></script>
 * Puis : Aira.notify('page_changed' | 'room_entered' | 'task_completed' | 'action_failed' | 'user_idle' | 'help_requested', data)
 * Architecture : Prefs → Core (logique, sans DOM) → Context (écoute la page) → UI (SVG, bulle, menu, halo).
 * Le Core ne connaît aucun contenu : les lieux, objets et missions arrivent par Aira.configure().
 */
(function (window, document) {
  'use strict';
  if (window.Aira) return;

  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const reduced = () => mq.matches;
  const LANGS = ['fr', 'en', 'ar'];
  const PERSONAS = ['gentle', 'explorer', 'playful'];

  /* =====================================================================
     1. PREFERENCES — seul état persistant (localStorage). Aucune donnée perso.
     ===================================================================== */
  const Prefs = (() => {
    const KEY = 'aira:prefs', MET = 'aira:met';
    const DEF = { muted: false, min: false, level: 1, clippy: false, persona: 'gentle', lang: null };
    const subs = [];
    let p = Object.assign({}, DEF, read());
    clean();
    function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function write() { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* stockage indisponible */ } }
    function clean() {
      p.muted = !!p.muted; p.min = !!p.min;
      p.clippy = !!p.clippy && !p.muted;          // le silence l'emporte toujours sur Clippy
      p.level = [0, 1, 2].indexOf(p.level) < 0 ? 1 : p.level;
      if (PERSONAS.indexOf(p.persona) < 0) p.persona = 'gentle';
      if (LANGS.indexOf(p.lang) < 0) p.lang = null;
    }
    return {
      get: (k) => p[k],
      all: () => Object.assign({}, p),
      set(k, v) {
        if (!(k in DEF)) return;
        const before = Object.assign({}, p);
        p[k] = v; clean();
        const changed = Object.keys(DEF).filter((x) => before[x] !== p[x]);
        if (!changed.length) return;
        write();
        changed.forEach((x) => subs.forEach((f) => f(x, p[x])));
      },
      on(f) { subs.push(f); },
      met() { try { return localStorage.getItem(MET) === '1'; } catch (e) { return false; } },
      setMet(v) { try { if (v) localStorage.setItem(MET, '1'); else localStorage.removeItem(MET); } catch (e) { /* */ } },
    };
  })();

  /* =====================================================================
     Textes (fr / en / ar) + variantes de personnalité (mots seulement)
     ===================================================================== */
  const I18N = {
    fr: {
      ui: {
        open: 'AÏRA, fée du temps : ouvrir l’aide', restore: 'AÏRA est réduite : la restaurer', close: 'Fermer le message',
        menu: 'AÏRA : aide et réglages', helpT: 'Comment puis-je t’aider ?', setT: 'Réglages',
        mute: 'Silence', min: 'Réduire', level: 'Présence', levels: ['Discrète', 'Équilibrée', 'Bavarde'],
        clippy: 'Mode Clippy', clippyNo: 'Mode Clippy (désactivé par le silence)', persona: 'Personnalité',
        personas: { gentle: 'Compagne douce', explorer: 'Exploratrice curieuse', playful: 'Fée espiègle' },
        lang: 'Langue', go: 'Y aller', show: 'Montrer le champ', later: 'Plus tard', stop: 'Arrêter Clippy',
        skip: 'Passer', ring: 'AÏRA montre ceci', bubble: 'Message d’AÏRA', back: 'Retour', langNow: (n) => `Langue : ${n}, changer`, presV: (n) => `Présence : ${n}`,
      },
      help: { guide: 'Guide-moi', explain: 'Explique ce lieu', where: 'Où suis-je ?', next: 'Et ensuite ?', assist: 'Aide-moi' },
      first: 'Bonjour ! Je suis AÏRA, fée du temps venue de 2046. Je peux te guider dans le musée… ou rester discrète : c’est toi qui décides.',
      roomBack: (t) => `De retour dans « ${t} ».`,
      idle: 'Prends ton temps. Une idée, si tu veux :',
      done: (t) => `Bravo, « ${t} » est réussi !`,
      then: 'Ensuite :',
      exhibit: (t) => `« ${t} » : belle découverte.`,
      roomDone: (t) => `Tu as tout vu dans « ${t} ».`,
      farewell: (r, e) => `Merci pour ce voyage : ${r} salle(s) et ${e} objet(s) découverts. À bientôt… en 2046 !`,
      field: 'ce champ',
      fail: {
        required: (l) => `« ${l} » est vide.`, too_short: (l) => `« ${l} » est trop court.`,
        out_of_range: (l) => `« ${l} » est hors de la plage prévue.`, pattern: (l) => `« ${l} » n’a pas le bon format.`,
        mismatch: (l) => `« ${l} » ne correspond pas.`, generic: (l) => `Un souci avec « ${l} ».`,
      },
      fix: {
        required: () => 'Remplis-le, puis réessaie.',
        too_short: (d) => `Il faut au moins ${d.min} caractères` + (d.length != null ? ` (il y en a ${d.length}).` : '.'),
        out_of_range: (d) => `Choisis une valeur entre ${d.min} et ${d.max}.`,
        pattern: (d) => d.example ? `Format attendu : ${d.example}.` : 'Respecte le format indiqué.',
        mismatch: () => 'Vérifie la valeur, puis réessaie.', generic: () => 'Corrige-le, puis réessaie.',
      },
      where: (c, p, n, t) => `Tu es dans « ${c} ».` + (p ? ` Avant : « ${p} ».` : '') + (t ? ` Salles visitées : ${n} sur ${t}.` : ''),
      whereStart: 'Tu es à l’entrée du musée.',
      explainNone: 'Ici, rien de plus à raconter. Essaie « Et ensuite ? ».',
      again: 'Rappel : ',
      next: {
        exhibit: (t) => `Découvre « ${t} », juste ici.`, task: (t) => `Lance la mission « ${t} ».`,
        room: (t) => `Visite la salle « ${t} ».`, end: 'Tu as tout exploré ! Tu peux terminer la visite quand tu veux.',
        left: (r, k) => `Il reste ${r} salle(s) et ${k} mission(s).`,
      },
      assist: 'Astuces : Tab pour avancer, Entrée pour ouvrir, Échap pour me faire taire, Alt+A pour me retrouver.',
      assistTask: (t) => `Pour « ${t} », remplis le formulaire : je te dirai précisément ce qui coince.`,
      muted: 'Silence : plus aucun message automatique. Clique sur moi quand tu veux.',
      unmuted: 'Me revoilà, tout en douceur.',
      clippyOn: 'Mode Clippy ! On dirait que vous visitez un musée. Voulez-vous de l’aide ?',
      clippyNag: ['On dirait que vous regardez un écran ! Besoin d’aide ?', 'Saviez-vous que je sais aider ? Si, si.', 'Toujours là ! Au cas où.', 'Vous avez bougé la souris ! C’était voulu ?'],
      clippyRoom: (t) => `Il semble que vous entriez dans « ${t} » ! Voulez-vous que je vous la lise en entier ?`,
      clippyOff: 'Ouf. Fin du mode Clippy.',
      clippyMuted: 'Le mode Clippy attendra : ton silence passe avant tout.',
    },
    en: {
      ui: {
        open: 'AÏRA, time fairy: open help', restore: 'AÏRA is minimized: restore her', close: 'Close message',
        menu: 'AÏRA: help and settings', helpT: 'How can I help?', setT: 'Settings',
        mute: 'Silence', min: 'Minimize', level: 'Presence', levels: ['Reserved', 'Balanced', 'Chatty'],
        clippy: 'Clippy mode', clippyNo: 'Clippy mode (off while silenced)', persona: 'Personality',
        personas: { gentle: 'Gentle companion', explorer: 'Curious explorer', playful: 'Playful fairy' },
        lang: 'Language', go: 'Go there', show: 'Show the field', later: 'Later', stop: 'Stop Clippy',
        skip: 'Skip', ring: 'AÏRA points at this', bubble: 'Message from AÏRA', back: 'Back', langNow: (n) => `Language: ${n}, change`, presV: (n) => `Presence: ${n}`,
      },
      help: { guide: 'Guide me', explain: 'Explain this place', where: 'Where am I?', next: 'What next?', assist: 'Help me' },
      first: 'Hello! I’m AÏRA, a time fairy from 2046. I can guide you through the museum… or stay quiet: your call.',
      roomBack: (t) => `Back in “${t}”.`,
      idle: 'Take your time. An idea, if you like:',
      done: (t) => `Well done, “${t}” complete!`,
      then: 'Next:',
      exhibit: (t) => `“${t}”: nice find.`,
      roomDone: (t) => `You’ve seen everything in “${t}”.`,
      farewell: (r, e) => `Thank you for the journey: ${r} room(s) and ${e} object(s) discovered. See you… in 2046!`,
      field: 'this field',
      fail: {
        required: (l) => `“${l}” is empty.`, too_short: (l) => `“${l}” is too short.`,
        out_of_range: (l) => `“${l}” is out of range.`, pattern: (l) => `“${l}” has the wrong format.`,
        mismatch: (l) => `“${l}” doesn’t match.`, generic: (l) => `Something’s wrong with “${l}”.`,
      },
      fix: {
        required: () => 'Fill it in, then try again.',
        too_short: (d) => `At least ${d.min} characters needed` + (d.length != null ? ` (you have ${d.length}).` : '.'),
        out_of_range: (d) => `Pick a value between ${d.min} and ${d.max}.`,
        pattern: (d) => d.example ? `Expected format: ${d.example}.` : 'Follow the format shown.',
        mismatch: () => 'Check the value, then try again.', generic: () => 'Fix it, then try again.',
      },
      where: (c, p, n, t) => `You’re in “${c}”.` + (p ? ` Before: “${p}”.` : '') + (t ? ` Rooms visited: ${n} of ${t}.` : ''),
      whereStart: 'You’re at the museum entrance.',
      explainNone: 'Nothing more to tell here. Try “What next?”.',
      again: 'Reminder: ',
      next: {
        exhibit: (t) => `Discover “${t}”, right here.`, task: (t) => `Start the “${t}” mission.`,
        room: (t) => `Visit the “${t}” room.`, end: 'You’ve explored everything! End the visit whenever you like.',
        left: (r, k) => `${r} room(s) and ${k} mission(s) left.`,
      },
      assist: 'Tips: Tab to move, Enter to open, Esc to quiet me, Alt+A to find me.',
      assistTask: (t) => `For “${t}”, fill in the form: I’ll tell you exactly what’s wrong.`,
      muted: 'Silence: no more automatic messages. Click me whenever you want.',
      unmuted: 'I’m back, gently.',
      clippyOn: 'Clippy mode! It looks like you’re visiting a museum. Would you like help?',
      clippyNag: ['It looks like you’re looking at a screen! Need help?', 'Did you know I can help? I really can.', 'Still here! Just in case.', 'You moved the mouse! Was that on purpose?'],
      clippyRoom: (t) => `It looks like you’re entering “${t}”! Shall I read the whole room to you?`,
      clippyOff: 'Phew. Clippy mode off.',
      clippyMuted: 'Clippy mode will wait: your silence comes first.',
    },
    ar: {
      ui: {
        open: 'آيرا، جنية الزمن: افتح المساعدة', restore: 'آيرا مصغّرة: استعدها', close: 'أغلق الرسالة',
        menu: 'آيرا: المساعدة والإعدادات', helpT: 'كيف أساعدك؟', setT: 'الإعدادات',
        mute: 'صمت', min: 'تصغير', level: 'الحضور', levels: ['متحفّظة', 'متوازنة', 'ثرثارة'],
        clippy: 'وضع Clippy', clippyNo: 'وضع Clippy (معطّل أثناء الصمت)', persona: 'الشخصية',
        personas: { gentle: 'رفيقة لطيفة', explorer: 'مستكشفة فضولية', playful: 'جنية مرحة' },
        lang: 'اللغة', go: 'اذهب إليه', show: 'أرني الحقل', later: 'لاحقًا', stop: 'أوقف Clippy',
        skip: 'تخطَّ', ring: 'آيرا تشير إلى هذا', bubble: 'رسالة من آيرا', back: 'رجوع', langNow: (n) => `اللغة: ${n}، تغيير`, presV: (n) => `الحضور: ${n}`,
      },
      help: { guide: 'أرشديني', explain: 'اشرحي هذا المكان', where: 'أين أنا؟', next: 'ماذا بعد؟', assist: 'ساعديني' },
      first: 'مرحبًا! أنا آيرا، جنية الزمن القادمة من 2046. أستطيع إرشادك في المتحف… أو البقاء هادئة: القرار لك.',
      roomBack: (t) => `عدتَ إلى «${t}».`,
      idle: 'خذ وقتك. فكرة إن أردت:',
      done: (t) => `أحسنت، «${t}» تمّت بنجاح!`,
      then: 'الخطوة التالية:',
      exhibit: (t) => `«${t}»: اكتشاف جميل.`,
      roomDone: (t) => `رأيت كل شيء في «${t}».`,
      farewell: (r, e) => `شكرًا على هذه الرحلة: ${r} قاعة و${e} معروضات اكتشفتها. إلى اللقاء… في 2046!`,
      field: 'هذا الحقل',
      fail: {
        required: (l) => `«${l}» فارغ.`, too_short: (l) => `«${l}» قصير جدًا.`,
        out_of_range: (l) => `«${l}» خارج المجال المسموح.`, pattern: (l) => `صيغة «${l}» غير صحيحة.`,
        mismatch: (l) => `«${l}» غير مطابق.`, generic: (l) => `هناك مشكلة في «${l}».`,
      },
      fix: {
        required: () => 'املأه ثم أعد المحاولة.',
        too_short: (d) => `يلزم ${d.min} حرفًا على الأقل` + (d.length != null ? ` (لديك ${d.length}).` : '.'),
        out_of_range: (d) => `اختر قيمة بين ${d.min} و${d.max}.`,
        pattern: (d) => d.example ? `الصيغة المطلوبة: ${d.example}.` : 'اتبع الصيغة المعروضة.',
        mismatch: () => 'تحقق من القيمة ثم أعد المحاولة.', generic: () => 'صحّحه ثم أعد المحاولة.',
      },
      where: (c, p, n, t) => `أنت في «${c}».` + (p ? ` قبلها: «${p}».` : '') + (t ? ` القاعات التي زرتها: ${n} من ${t}.` : ''),
      whereStart: 'أنت عند مدخل المتحف.',
      explainNone: 'لا مزيد لأحكيه هنا. جرّب «ماذا بعد؟».',
      again: 'تذكير: ',
      next: {
        exhibit: (t) => `اكتشف «${t}» هنا.`, task: (t) => `ابدأ مهمة «${t}».`,
        room: (t) => `زُر قاعة «${t}».`, end: 'استكشفت كل شيء! يمكنك إنهاء الزيارة متى شئت.',
        left: (r, k) => `بقيت ${r} قاعة و${k} مهمة.`,
      },
      assist: 'نصائح: Tab للتنقل، Entrée للفتح، Échap لإسكاتي، Alt+A للعثور عليّ.',
      assistTask: (t) => `لإتمام «${t}» املأ النموذج: سأخبرك بدقة أين المشكلة.`,
      muted: 'صمت: لا رسائل تلقائية بعد الآن. انقر عليّ متى شئت.',
      unmuted: 'عدتُ، بهدوء.',
      clippyOn: 'وضع Clippy! يبدو أنك تزور متحفًا. هل تريد مساعدة؟',
      clippyNag: ['يبدو أنك تنظر إلى شاشة! تحتاج مساعدة؟', 'هل تعلم أنني أستطيع المساعدة؟ حقًا.', 'ما زلت هنا! للاحتياط.', 'حرّكت الفأرة! هل كان ذلك عمدًا؟'],
      clippyRoom: (t) => `يبدو أنك تدخل «${t}»! هل أقرأ لك القاعة كاملة؟`,
      clippyOff: 'أُف. انتهى وضع Clippy.',
      clippyMuted: 'وضع Clippy سينتظر: صمتك أولًا.',
    },
  };
  // Les personnalités ne changent que les mots, jamais le comportement.
  const PERSONA = {
    explorer: {
      fr: {
        first: 'Salut ! AÏRA, exploratrice temporelle en mission depuis 2046. On fouille le musée ensemble ? Seulement si tu veux.',
        idle: 'Une piste à explorer ?', done: (t) => `Mission « ${t} » accomplie ! Une trouvaille pour les archives.`,
        exhibit: (t) => `Trouvaille notée : « ${t} ».`, roomBack: (t) => `On repasse par « ${t} » : j’adore revisiter.`,
        farewell: (r, e) => `Carnet de bord : ${r} salle(s), ${e} trouvaille(s). Expédition réussie, à la prochaine !`,
      },
      en: {
        first: 'Hi! AÏRA, time explorer on a mission from 2046. Shall we search the museum together? Only if you want.',
        idle: 'A lead to explore?', done: (t) => `Mission “${t}” accomplished! One for the archives.`,
        exhibit: (t) => `Find logged: “${t}”.`, roomBack: (t) => `Back through “${t}”: I love a second look.`,
        farewell: (r, e) => `Logbook: ${r} room(s), ${e} find(s). Expedition complete, see you next time!`,
      },
      ar: {
        first: 'أهلًا! أنا آيرا، مستكشفة زمنية في مهمة من 2046. نستكشف المتحف معًا؟ فقط إن أردت.',
        idle: 'هل نتبع أثرًا جديدًا؟', done: (t) => `مهمة «${t}» أُنجزت! اكتشاف جديد للأرشيف.`,
        exhibit: (t) => `سجّلت الاكتشاف: «${t}».`, roomBack: (t) => `نمرّ مجددًا بـ«${t}»: أحب إعادة الاستكشاف.`,
        farewell: (r, e) => `دفتر الرحلة: ${r} قاعة و${e} اكتشافات. رحلة ناجحة، إلى المرة القادمة!`,
      },
    },
    playful: {
      fr: {
        first: 'Pouf ! AÏRA, fée du temps, en direct de 2046. J’ai un peu raté mon atterrissage… je te guide quand même ?',
        idle: 'Je ne m’ennuie pas, je médite en 4D. Une idée :', done: (t) => `Youpi ! « ${t} » réussi : mes ailes en frétillent.`,
        exhibit: (t) => `Oh, « ${t} » ! Je l’ai vu naître… enfin, presque.`, roomBack: (t) => `Re-bonjour « ${t} » ! Il n’a pas pris une ride.`,
        farewell: (r, e) => `${r} salle(s), ${e} merveille(s)… Je file avant que mon horloge sonne. Rendez-vous en 2046 !`,
      },
      en: {
        first: 'Poof! AÏRA, time fairy, live from 2046. I slightly missed my landing… shall I guide you anyway?',
        idle: 'I’m not bored, I’m meditating in 4D. An idea:', done: (t) => `Yay! “${t}” done: my wings are fluttering.`,
        exhibit: (t) => `Oh, “${t}”! I saw it being born… well, almost.`, roomBack: (t) => `Hello again, “${t}”! Not a day older.`,
        farewell: (r, e) => `${r} room(s), ${e} marvel(s)… I must fly before my clock chimes. See you in 2046!`,
      },
      ar: {
        first: 'بوف! أنا آيرا، جنية الزمن، مباشرة من 2046. أخطأت الهبوط قليلًا… هل أرشدك مع ذلك؟',
        idle: 'لست أشعر بالملل، أنا أتأمل في البعد الرابع. فكرة:', done: (t) => `يا سلام! «${t}» نجحت: جناحاي يرفرفان فرحًا.`,
        exhibit: (t) => `أوه، «${t}»! رأيته يولد… تقريبًا.`, roomBack: (t) => `مرحبًا مجددًا يا «${t}»! لم تكبر يومًا.`,
        farewell: (r, e) => `${r} قاعة و${e} عجائب… سأطير قبل أن ترنّ ساعتي. موعدنا في 2046!`,
      },
    },
  };

  /* =====================================================================
     2. CORE — états, anti-dérangement, mémoire de visite, choix des messages.
        Ne touche jamais au DOM : passe par `ui` et `ctx` (injectés).
     ===================================================================== */
  // Chaque niveau change réellement le comportement :
  //  intro : message d'entrée de lieu · fact : anecdote en plus · revisit : mot au retour dans une salle
  //  exhibit : réaction à chaque objet · roomDone : salle terminée → étape suivante · next : propose la suite
  //  idle : délai d'inactivité avant suggestion (0 = jamais) · cool : écart mini entre 2 messages automatiques
  const LEVELS = [
    { intro: false, fact: false, revisit: false, exhibit: false, roomDone: false, next: false, idle: 0, cool: 30000, ttl: 5000 },
    { intro: true, fact: false, revisit: false, exhibit: false, roomDone: true, next: true, idle: 45000, cool: 9000, ttl: 8000 },
    { intro: true, fact: true, revisit: true, exhibit: true, roomDone: true, next: true, idle: 25000, cool: 3500, ttl: 10000 },
  ];
  // Types de messages automatiques qu'un double refus fait taire pour la session.
  const DISMISSABLE = ['intro', 'idle', 'exhibit', 'revisit', 'roomDone'];

  const Core = (() => {
    const JKEY = 'aira:journey';
    let cfg = { places: {}, order: [], tasks: {}, end: null };
    let ui = null, ctx = null, lang = 'fr';
    let state = 'calm', stT = 0, lastAuto = -Infinity, queued = null, failure = null;
    let resting = false, nagI = 0, lastNag = 0;
    let J = loadJ();

    /* --- mémoire de visite : session uniquement, identifiants de lieux/objets, rien de personnel --- */
    function blank() { return { place: null, prev: null, visited: [], exhibits: [], tasks: [], explained: [], said: [], titles: {}, dismissed: {}, silenced: [] }; }
    function loadJ() { try { return Object.assign(blank(), JSON.parse(sessionStorage.getItem(JKEY)) || {}); } catch (e) { return blank(); } }
    function saveJ() { try { sessionStorage.setItem(JKEY, JSON.stringify(J)); } catch (e) { /* */ } }
    const add = (arr, v) => { if (v == null || arr.indexOf(v) >= 0) return false; arr.push(v); return true; };
    const has = (arr, v) => arr.indexOf(v) >= 0;

    /* --- textes --- */
    function t(key) {
      const args = [].slice.call(arguments, 1);
      const per = PERSONA[Prefs.get('persona')];
      let v = per && per[lang] && per[lang][key];
      if (v === undefined) v = key.split('.').reduce((o, k) => (o ? o[k] : undefined), I18N[lang]);
      return typeof v === 'function' ? v.apply(null, args) : (v == null ? '' : v);
    }
    const L = (v) => (v == null ? '' : typeof v === 'string' ? v : (v[lang] || v.fr || v.en || ''));
    const lv = () => LEVELS[Prefs.get('level')];
    const place = (id) => cfg.places[id || J.place] || null;
    const title = (id) => { id = id || J.place; return L((place(id) || {}).title) || J.titles[id] || id || ''; };
    const quiet = () => Prefs.get('muted') || Prefs.get('min') || ui.hidden();
    const emit = (n, d) => { try { document.dispatchEvent(new CustomEvent(n, { detail: d })); } catch (e) { /* */ } };

    /* --- états --- */
    function setState(s, hold) {
      clearTimeout(stT);
      state = s;
      ui.state(s);
      emit('aira:state', { state: s });
      if (hold) stT = setTimeout(() => setState(resting ? 'resting' : 'calm'), hold);
    }

    /* --- parole : toute intervention passe par ici (anti-dérangement) --- */
    // o : kind, important (contourne le délai mini), fresh (réaction directe à un geste de l'utilisateur : pas de délai), user (réponse à une demande), actions, state, hold, ttl
    function speak(text, o) {
      o = o || {};
      if (!text) return false;
      if (!o.user) {
        if (quiet() || has(J.silenced, o.kind)) return false;
        if (!o.important && !o.fresh && Date.now() - lastAuto < lv().cool) return false;
        // L'utilisateur tape ou a le menu ouvert : on garde le message pour plus tard (jamais d'interruption).
        if (!o.important && ctx.busy()) { queued = { text, o, at: Date.now() }; return 'queued'; }
        lastAuto = Date.now();
      }
      queued = null;
      if (o.state) setState(o.state, o.hold);
      const acts = o.actions || [];
      ui.say(text, acts, o.kind || 'info', o.ttl || Math.max(lv().ttl, text.length * 70) + (acts.length ? 6000 : 0));
      emit('aira:said', { kind: o.kind || 'info', user: !!o.user, text });
      return true;
    }
    function flush() {
      if (!queued || ctx.busy()) return;
      const q = queued; queued = null;
      if (Date.now() - q.at < 20000) speak(q.text, q.o);
    }

    /* --- suite logique de la visite (sert à « Guide-moi », « Et ensuite ? », inactivité, réussite) --- */
    function nextStep() {
      const pl = place();
      if (pl && pl.exhibits) {
        const e = pl.exhibits.find((x) => !has(J.exhibits, x.id));
        if (e) return { text: t('next.exhibit', L(e.title)), sel: e.sel };
      }
      const open = Object.keys(cfg.tasks).filter((k) => !has(J.tasks, k));
      const here = open.find((k) => cfg.tasks[k].place === J.place);
      if (here) return { text: t('next.task', L(cfg.tasks[here].title)), sel: cfg.tasks[here].sel };
      const room = cfg.order.find((id) => !has(J.visited, id));
      if (room) return { text: t('next.room', title(room)), sel: (place(room) || {}).link };
      if (open.length) return { text: t('next.task', L(cfg.tasks[open[0]].title)), sel: cfg.tasks[open[0]].link };
      return { text: t('next.end'), sel: cfg.end };
    }
    const goAct = (n) => (n && n.sel && ui.exists(n.sel) ? [{ label: t('ui.go'), run: () => ui.activate(n.sel) }] : []);
    function point(sel, mode) { if (sel && ui.ring(sel, mode || 'guide')) { ui.point(sel); return true; } return false; }

    /* --- premier contact : une seule fois, passable --- */
    function firstVisit(force) {
      if (Prefs.get('muted') || ui.hidden()) return false;
      if (Prefs.met() && !force) return false;
      Prefs.setMet(true);
      if (Prefs.get('min')) Prefs.set('min', false);
      ui.portal(() => speak(t('first'), {
        kind: 'first', important: true, state: 'welcome', hold: 2600, ttl: 18000,
        actions: [{ label: t('help.guide'), run: help.guide }, { label: t('ui.later'), run: () => {} }],
      }));
      return true;
    }

    /* --- changement de lieu (page ou salle) --- */
    function enter(id, isRoom, d) {
      if (!id) return;
      ui.unring(); failure = null; ctx.unwatch();
      if (id !== J.place) { J.prev = J.place; J.place = id; }
      if (d.title) J.titles[id] = L(d.title);
      const firstTime = isRoom && add(J.visited, id);
      saveJ();
      if (firstVisit(false)) return;
      const pl = place(id);
      if (clippyActive()) {
        if (isRoom) speak(t('clippyRoom', title(id)), { kind: 'clippy', important: true, state: 'welcome', hold: 1600, actions: clippyActs() });
        return;
      }
      const key = 'intro:' + id;
      if (!has(J.said, key)) {
        if (!lv().intro || !pl || !pl.intro) return;
        let msg = L(pl.intro);
        if (lv().fact && pl.fact) msg += ' ' + L(pl.fact);
        if (speak(msg, { kind: 'intro', fresh: true, state: 'welcome', hold: 1800 })) { add(J.said, key); saveJ(); }
      } else if (isRoom && !firstTime && lv().revisit) {
        speak(t('roomBack', title(id)), { kind: 'revisit', fresh: true, state: 'welcome', hold: 1200 });
      }
    }

    function exhibit(d) {
      if (!d.id || !add(J.exhibits, d.id)) return;
      saveJ();
      const pl = place();
      const known = pl && pl.exhibits && pl.exhibits.find((x) => x.id === d.id);
      const name = L(d.title) || L(known && known.title) || d.id;
      const all = pl && pl.exhibits && pl.exhibits.length && pl.exhibits.every((x) => has(J.exhibits, x.id));
      // Objet clé (d.note) : AÏRA le retient et propose la suite, dès le niveau « Équilibrée ».
      if (d.note && lv().next) {
        const n = d.next ? { text: L(d.next.text), sel: d.next.target } : nextStep();
        return speak(L(d.note) + ' ' + t('then') + ' ' + n.text, { kind: 'note', fresh: true, state: 'happy', hold: 1800, actions: goAct(n) });
      }
      if (all && lv().roomDone) {
        const n = nextStep();
        return speak(t('roomDone', title()) + ' ' + t('then') + ' ' + n.text, { kind: 'roomDone', fresh: true, state: 'happy', hold: 1600, actions: goAct(n) });
      }
      if (lv().exhibit) speak(t('exhibit', name), { kind: 'exhibit', fresh: true, state: 'happy', hold: 1200 });
    }

    function completed(d) {
      add(J.tasks, d.task); saveJ();
      failure = null; ctx.unwatch(); ui.unring();
      const name = L(d.title) || L((cfg.tasks[d.task] || {}).title) || d.task || '';
      let msg = t('done', name), acts = [];
      if (lv().next) {
        const n = d.next ? { text: L(d.next.text), sel: d.next.target } : nextStep();
        msg += ' ' + t('then') + ' ' + n.text;
        acts = goAct(n);
      }
      setState('happy', 2600);
      speak(msg, { kind: 'done', important: true, actions: acts });
    }

    function failMsg() {
      const d = failure, l = L(d.label) || t('field');
      return t('fail.' + d.reason, l) + ' ' + (d.message ? L(d.message) : t('fix.' + d.reason, d)) + (d.fix && d.fix.text ? ' ' + L(d.fix.text) : '');
    }
    // d.fix = { label, text, run } : correction sûre proposée par la page ; elle ne s'applique qu'après un clic.
    const showAct = () => {
      const a = [];
      if (failure && failure.fix && typeof failure.fix.run === 'function') {
        const f = failure.fix;
        a.push({ label: L(f.label) || t('ui.show'), run: () => { f.run(); fieldEdited(); emit('aira:fixed', { field: failure && failure.field }); } });
      }
      if (failure && failure.field && ui.exists(failure.field)) a.push({ label: t('ui.show'), run: () => ui.focus(failure.field) });
      return a;
    };
    function failed(d) {
      failure = Object.assign({}, d, { reason: I18N.fr.fail[d.reason] ? d.reason : 'generic' });
      setState('worried', 20000);
      if (quiet()) return;                         // silence : ni message ni halo, juste le visage
      if (d.field) { point(d.field, 'warn'); ctx.watch(d.field, fieldEdited); }
      speak(failMsg(), { kind: 'fail', important: true, actions: showAct(), ttl: 14000 });
    }
    // L'utilisateur modifie le champ fautif : on retire le halo sans prétendre que c'est corrigé.
    function fieldEdited() {
      ui.unring();
      if (ui.kind() === 'fail') ui.hush();
      if (state === 'worried') setState('calm');
    }

    function idle(d) {
      if (!lv().idle && !d.force) return;
      if (ctx.reading()) return;                   // ne coupe jamais une lecture
      const key = 'idle:' + (J.place || '-');
      if (has(J.said, key)) return;                // jamais deux fois au même endroit
      const n = nextStep();
      if (speak(t('idle') + ' ' + n.text, { kind: 'idle', actions: goAct(n) })) { add(J.said, key); saveJ(); }
    }

    function farewell() {
      ui.unring(); failure = null; ctx.unwatch();
      setState('farewell', 4200);
      speak(t('farewell', J.visited.length, J.exhibits.length), { kind: 'farewell', important: true, ttl: 10000 });
    }

    /* --- aide à la demande (menu) : visage pensif, puis réponse réelle --- */
    function think(then) {
      if (reduced()) return then();
      setState('thinking');
      setTimeout(then, 650);
    }
    const ask = { user: true, kind: 'help' };
    const help = {
      guide() {
        think(() => {
          const n = nextStep();
          point(n.sel);
          speak(n.text, Object.assign({ state: 'guiding', hold: 6000, actions: goAct(n) }, ask));
        });
      },
      explain() {
        think(() => {
          const pl = place();
          if (!pl || !pl.explain) return speak(t('explainNone'), Object.assign({ state: 'calm' }, ask));
          const again = !add(J.explained, J.place);
          saveJ();
          speak((again ? t('again') : '') + L(pl.explain), Object.assign({ state: 'calm' }, ask));
        });
      },
      where() {
        think(() => {
          if (!J.place) return speak(t('whereStart'), Object.assign({ state: 'calm' }, ask));
          const pl = place();
          if (pl && pl.link) point(pl.link);
          const more = pl && pl.explain ? [{ label: t('help.explain'), run: help.explain }] : [];
          speak(t('where', title(), J.prev && title(J.prev), J.visited.length, cfg.order.length), Object.assign({ state: pl && pl.link ? 'guiding' : 'calm', hold: 4000, actions: more }, ask));
        });
      },
      next() {
        think(() => {
          const n = nextStep();
          const rooms = cfg.order.filter((id) => !has(J.visited, id)).length;
          const tasks = Object.keys(cfg.tasks).filter((k) => !has(J.tasks, k)).length;
          speak(n.text + (rooms + tasks ? ' ' + t('next.left', rooms, tasks) : ''), Object.assign({ state: 'calm', actions: goAct(n) }, ask));
        });
      },
      assist() {
        think(() => {
          if (failure) {
            if (failure.field) point(failure.field, 'warn');
            return speak(failMsg(), { user: true, kind: 'fail', state: 'worried', hold: 8000, actions: showAct() });
          }
          const ks = Object.keys(cfg.tasks).filter((x) => cfg.tasks[x].place === J.place);
          const k = ks.find((x) => !has(J.tasks, x)) || ks[0];
          if (k) { point(cfg.tasks[k].sel); return speak(t('assistTask', L(cfg.tasks[k].title)), Object.assign({ state: 'guiding', hold: 5000 }, ask)); }
          speak(t('assist'), Object.assign({ state: 'calm' }, ask));
        });
      },
    };

    /* --- mode Clippy : volontairement envahissant… mais jamais pendant le silence, jamais sur le contenu --- */
    const clippyActive = () => Prefs.get('clippy') && !quiet();
    const clippyActs = () => [{ label: t('ui.stop'), run: () => Prefs.set('clippy', false) }];
    function clippyTick(idleFor) {
      if (!clippyActive() || ctx.typing() || ui.menuOpen() || ui.speaking() || ui.inPortal()) return;
      if (Date.now() - lastNag < 18000 || idleFor < 4000) return;
      lastNag = Date.now();
      const lines = t('clippyNag');
      speak(lines[nagI++ % lines.length], { kind: 'clippy', important: true, state: 'welcome', hold: 1400, actions: clippyActs(), ttl: 7000 });
    }

    /* --- repos sur longue inactivité --- */
    function rest() { resting = true; if (!ui.speaking() && !ui.menuOpen()) { ui.unring(); setState('resting'); } }
    function wake() { if (!resting) return; resting = false; if (state === 'resting') setState('calm'); }

    // × ou Échap : deux refus du même type de message automatique → ce type se tait pour la session.
    function dismiss() {
      const k = ui.kind();
      ui.hush();
      if (k !== 'fail') ui.unring();
      if (DISMISSABLE.indexOf(k) < 0) return;
      J.dismissed[k] = (J.dismissed[k] || 0) + 1;
      if (J.dismissed[k] >= 2) add(J.silenced, k);
      saveJ();
    }

    function onPref(k, v) {
      if (k === 'muted') {
        queued = null;
        if (v) { ui.unring(); ctx.unwatch(); }
        setState(resting ? 'resting' : 'calm');
        speak(t(v ? 'muted' : 'unmuted'), { user: true, kind: 'pref', ttl: 4500 });
      } else if (k === 'clippy') {
        lastNag = Date.now();
        if (v) speak(t('clippyOn'), { user: true, kind: 'clippy', state: 'welcome', hold: 1400, actions: clippyActs(), ttl: 8000 });
        else if (!Prefs.get('muted')) { if (ui.kind() === 'clippy') ui.hush(); speak(t('clippyOff'), { user: true, kind: 'pref', ttl: 3000 }); }
      } else if (k === 'min') {
        queued = null;
        ui.minimize(v);
      }
    }

    function handle(ev, d) {
      d = d || {};
      switch (ev) {
        case 'first_visit': return firstVisit(!!d.force);
        case 'page_changed': return enter(d.page || d.id, false, d);
        case 'room_entered': return enter(d.room || d.id, true, d);
        case 'exhibit_viewed': return exhibit(d);
        case 'task_completed': return completed(d);
        case 'action_failed': return failed(d);
        case 'user_idle': return idle(d);
        case 'help_requested':
          if (d.topic && help[d.topic]) return help[d.topic]();
          return ui.openMenu();
        case 'visit_ended': return farewell();
        default: if (window.console) console.warn('[AÏRA] événement inconnu :', ev);
      }
    }

    return {
      bind(u, c) { ui = u; ctx = c; Prefs.on(onPref); },
      configure(c) {
        c = c || {};
        ['places', 'tasks'].forEach((k) => { if (c[k]) cfg[k] = Object.assign({}, cfg[k], c[k]); });
        if (c.order) cfg.order = c.order.slice();
        if ('end' in c) cfg.end = c.end;
      },
      setLang(l) { lang = l; },
      t, handle, help, flush, clippyTick, rest, wake, dismiss, setState,
      say(text) { speak(text, { user: true, kind: 'pref', ttl: 4500 }); },
      idleDelay: () => lv().idle,
      state: () => state,
      journey: () => JSON.parse(JSON.stringify({ place: J.place, prev: J.prev, visited: J.visited, exhibits: J.exhibits, tasks: J.tasks, explained: J.explained })),
      resetJourney() { J = blank(); saveJ(); },
    };
  })();

  /* =====================================================================
     4. UI — dessin SVG, bulle, menu, halo de désignation, portail.
     ===================================================================== */
  const star = (x, y, s) => `<path d="M${x} ${y - s} L${x + s * .28} ${y - s * .28} L${x + s} ${y} L${x + s * .28} ${y + s * .28} L${x} ${y + s} L${x - s * .28} ${y + s * .28} L${x - s} ${y} L${x - s * .28} ${y - s * .28}Z"/>`;
  const WING = `
    <path d="M57 72 C46 54,26 44,15 53 C8 61,20 76,55 77Z" fill="url(#ai-g-wing)" stroke="#c4faff" stroke-opacity=".75" stroke-width=".8"/>
    <path d="M57 80 C45 82,31 90,33 99 C37 106,51 96,57 84Z" fill="url(#ai-g-wing)" stroke="#c4faff" stroke-opacity=".6" stroke-width=".8"/>
    <path d="M21 58 A17 17 0 0 1 46 61" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".8" stroke-dasharray="1.2 2.6"/>
    <path d="M40 88 L48 85 M38 94 L46 89" stroke="#fff" stroke-opacity=".45" stroke-width=".7"/>
    <circle cx="25" cy="61" r="1.3" fill="#ffd36b"/>`;
  const SVG = `
<svg class="ai-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="ai-g-head" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f7feff"/><stop offset=".65" stop-color="#d4f5fb"/><stop offset="1" stop-color="#9edcec"/></radialGradient>
    <linearGradient id="ai-g-wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ff6ff" stop-opacity=".85"/><stop offset=".55" stop-color="#3fd9cf" stop-opacity=".4"/><stop offset="1" stop-color="#a98bff" stop-opacity=".7"/></linearGradient>
    <linearGradient id="ai-g-dress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22c4c6"/><stop offset="1" stop-color="#6b55f0"/></linearGradient>
    <linearGradient id="ai-g-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a387ff"/><stop offset="1" stop-color="#5136c9"/></linearGradient>
  </defs>
  <ellipse class="ai-glow" cx="60" cy="113" rx="15" ry="2.6"/>
  <g class="ai-float">
    <g class="ai-wings">
      <g class="ai-wl">${WING}</g>
      <g class="ai-wr"><g transform="matrix(-1 0 0 1 120 0)">${WING}</g></g>
    </g>
    <g class="ai-trail" fill="#8ff6ff"><circle cx="60" cy="101" r="1.4" opacity=".8"/><circle cx="57" cy="106" r="1" opacity=".55"/><circle cx="62.5" cy="110" r=".8" opacity=".35"/></g>
    <g class="ai-body">
      <path d="M53 65 C52 72,50 80,46 92 Q60 98 74 92 C70 80,68 72,67 65 Q60 68 53 65Z" fill="url(#ai-g-dress)"/>
      <path d="M48 90 Q60 95 72 90" fill="none" stroke="#ffd36b" stroke-width="1.1" stroke-opacity=".9"/>
      <g class="ai-arml"><path d="M54 70 L44 70" stroke="#2ab5c4" stroke-width="3.4" stroke-linecap="round"/><circle cx="42.6" cy="70" r="2.5" fill="#d4f5fb"/></g>
      <g class="ai-armr"><path d="M66 70 L76 70" stroke="#2ab5c4" stroke-width="3.4" stroke-linecap="round"/><circle cx="77.4" cy="70" r="2.5" fill="#d4f5fb"/></g>
      <circle class="ai-core-glow" cx="60" cy="80" r="7"/>
      <path class="ai-core" d="M60 73.5 L65 80 L60 87 L55 80Z" stroke="#fff" stroke-width=".7"/>
      <path d="M60 75.5 L62.6 80 L60 79 Z" fill="#fff" opacity=".75"/>
    </g>
    <g class="ai-head">
      <g class="ai-halo">
        <circle cx="60" cy="13" r="6.5" fill="#ffd36b" fill-opacity=".14" stroke="#ffd36b" stroke-width="1.3"/>
        <g class="ai-hm"><path d="M60 13 V8.3" stroke="#ffd36b" stroke-width="1.3" stroke-linecap="round"/></g>
        <g class="ai-hh"><path d="M60 13 L63.4 14.8" stroke="#ffd36b" stroke-width="1.6" stroke-linecap="round"/></g>
      </g>
      <path d="M41.5 43 L28.5 33.5 L40 54Z M78.5 43 L91.5 33.5 L80 54Z" fill="url(#ai-g-head)" stroke="#9edcec" stroke-width=".6"/>
      <circle cx="60" cy="46" r="21.5" fill="url(#ai-g-head)"/>
      <path d="M38.6 45 C37.5 28,51 21.5,62 23 C76 24,84 33,81.6 46 C77 38,70 33.5,62 35 C56 38.5,48 37.5,44.5 32.8 C42 37,40 41,38.6 45Z" fill="url(#ai-g-hair)"/>
      <path class="ai-clip" d="M71 25.5 H77.4 L74.2 30 L77.4 34.5 H71 L74.2 30Z" fill="#ffd36b" stroke="#b8862a" stroke-width=".5"/>
      <ellipse cx="47.5" cy="55" rx="3.2" ry="1.8" fill="#ff8fcf" opacity=".5"/>
      <ellipse cx="72.5" cy="55" rx="3.2" ry="1.8" fill="#ff8fcf" opacity=".5"/>
      <g class="ai-brw" stroke="#2a1f5c" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M47 43.5 L55 40.6"/><path d="M73 43.5 L65 40.6"/></g>
      <g class="ai-brt" stroke="#2a1f5c" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M47.5 41 Q51.5 37.8 55.5 40"/><path d="M65 42 L72.5 42"/></g>
      <g class="ai-eyes">
        <g class="ai-pupils">
          <ellipse cx="52" cy="49" rx="3.5" ry="4.5" fill="#201a4d"/><ellipse cx="68" cy="49" rx="3.5" ry="4.5" fill="#201a4d"/>
          <circle cx="53.3" cy="47.2" r="1.3" fill="#fff"/><circle cx="69.3" cy="47.2" r="1.3" fill="#fff"/>
          <circle cx="51" cy="51" r=".6" fill="#8ff6ff"/><circle cx="67" cy="51" r=".6" fill="#8ff6ff"/>
        </g>
      </g>
      <g class="ai-eh" stroke="#201a4d" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M48.5 50.5 Q52 45 55.5 50.5"/><path d="M64.5 50.5 Q68 45 71.5 50.5"/></g>
      <g class="ai-ec" stroke="#201a4d" stroke-width="2" stroke-linecap="round" fill="none"><path d="M48.5 49 Q52 52.6 55.5 49"/><path d="M64.5 49 Q68 52.6 71.5 49"/></g>
      <path class="ai-m ai-m-calm" d="M56.5 56.5 Q60 59.6 63.5 56.5" stroke="#201a4d" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      <path class="ai-m ai-m-open" d="M55.5 55.6 Q60 63.5 64.5 55.6Z" fill="#2a1b4f"/>
      <ellipse class="ai-m ai-m-o" cx="61.6" cy="58" rx="1.7" ry="2.1" fill="#2a1b4f"/>
      <path class="ai-m ai-m-worry" d="M56 58.6 Q58 56.4 60 58.6 Q62 60.8 64 58.6" stroke="#201a4d" stroke-width="1.5" stroke-linecap="round" fill="none"/>
      <g class="ai-shh"><rect x="58.7" y="50.5" width="3" height="10.5" rx="1.5" fill="#d4f5fb" stroke="#2ab5c4" stroke-width=".6"/><circle cx="60.2" cy="62.6" r="2.7" fill="#d4f5fb" stroke="#2ab5c4" stroke-width=".5"/></g>
    </g>
  </g>
  <g class="ai-spark" fill="#ffd36b">${star(24, 30, 4)}${star(97, 26, 3.4)}${star(101, 62, 3)}${star(17, 72, 2.6)}</g>
  <g class="ai-dots" fill="#c9b8ff"><circle cx="86" cy="24" r="1.7"/><circle cx="92" cy="18" r="2.1"/><circle cx="99" cy="12" r="2.5"/></g>
  <g class="ai-zz" fill="#c9d8ff" font-family="system-ui, sans-serif" font-weight="700"><text x="82" y="30" font-size="8">z</text><text x="82" y="30" font-size="10">z</text><text x="82" y="30" font-size="12">Z</text></g>
</svg>`;

  const UI = (() => {
    let root, btn, bubble, btext, acts, xBtn, menu, live, ring, skipBtn, trail, trailT = 0;
    let T = I18N.fr, kind = null, hideT = 0, hover = false, ringEl = null, ringT = 0, raf = 0;
    let portalCb = null, portalT = 0, blinkT = 0, built = false;
    const find = (s) => { try { return typeof s === 'string' ? document.querySelector(s) : s; } catch (e) { return null; } };
    const visible = (n) => !!(n && n.isConnected && n.getClientRects().length && !n.closest('[hidden], [inert]'));

    function build() {
      if (built) return;
      built = true;
      root = document.createElement('div');
      root.className = 'aira';
      root.dataset.state = 'calm';
      root.innerHTML =
        '<div class="aira-portal" aria-hidden="true"></div>' +
        '<button type="button" class="aira-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="aira-menu">' + SVG + '</button>' +
        '<button type="button" class="aira-skip" hidden></button>' +
        '<div class="aira-bubble" role="group"><p class="aira-text"></p><div class="aira-acts"></div>' +
          '<button type="button" class="aira-x"><span aria-hidden="true">×</span></button></div>' +
        '<div class="aira-menu" id="aira-menu" role="dialog" hidden>' +
          // Menu en orbite : 4 bulles d'aide, puis une seconde orbite pour les réglages.
          '<div class="aira-orbit" data-ring="help" role="group" aria-labelledby="aira-mt"><p class="aira-sr" id="aira-mt"></p>' +
            '<button type="button" class="aira-orb aira-orb-main" data-help="guide"></button>' +
            '<button type="button" class="aira-orb" data-help="where"></button>' +
            '<button type="button" class="aira-orb" data-help="next"></button>' +
            '<button type="button" class="aira-orb aira-orb-set" data-go="set" aria-controls="aira-set"><span class="aira-gear" aria-hidden="true"></span><span class="aira-ol"></span></button>' +
          '</div>' +
          '<div class="aira-orbit" data-ring="set" id="aira-set" role="group" aria-labelledby="aira-st" hidden><p class="aira-sr" id="aira-st"></p>' +
            '<button type="button" class="aira-orb aira-orb-back" data-go="help"></button>' +
            '<button type="button" class="aira-orb" data-pref="muted" aria-pressed="false"></button>' +
            '<button type="button" class="aira-orb" data-pref="min"></button>' +
            '<button type="button" class="aira-orb" data-pref="clippy" aria-pressed="false"></button>' +
            '<button type="button" class="aira-orb aira-orb-lang" data-pref="lang"></button>' +
            '<label class="aira-presence"><span class="aira-pl"></span><input type="range" min="0" max="2" step="1" data-pref="level"><span class="aira-pe" aria-hidden="true"><span></span><span></span></span></label>' +
          '</div>' +
        '</div>' +
        '<svg class="aira-trail" aria-hidden="true" focusable="false"><defs><linearGradient id="aira-tg" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd36b" stop-opacity=".2"/><stop offset=".5" stop-color="#5ff0ff"/><stop offset="1" stop-color="#b69cff"/></linearGradient></defs><path class="aira-tp"/><path class="aira-tf"/><circle class="aira-te" r="3.2"/></svg>' +
        '<div class="aira-live" role="status" aria-live="polite" aria-atomic="true"></div>';
      ring = document.createElement('div');
      ring.className = 'aira-ring';
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = '<span class="aira-ring-tag"></span>';
      btn = root.querySelector('.aira-btn');
      skipBtn = root.querySelector('.aira-skip');
      bubble = root.querySelector('.aira-bubble');
      btext = bubble.querySelector('.aira-text');
      acts = bubble.querySelector('.aira-acts');
      xBtn = bubble.querySelector('.aira-x');
      menu = root.querySelector('.aira-menu');
      live = root.querySelector('.aira-live');
      trail = root.querySelector('.aira-trail');
      document.body.appendChild(root);
      document.body.appendChild(ring);

      btn.addEventListener('click', () => {
        if (portalCb) return endPortal();
        if (root.classList.contains('is-min')) return Prefs.set('min', false);
        if (menu.hidden) openMenu(); else closeMenu(true);
      });
      skipBtn.addEventListener('click', endPortal);
      xBtn.addEventListener('click', () => Core.dismiss());
      bubble.addEventListener('pointerenter', () => { hover = true; });
      bubble.addEventListener('pointerleave', () => { hover = false; });
      menu.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.help) { closeMenu(true); Core.help[b.dataset.help](); return; }
        if (b.dataset.go) { showRing(b.dataset.go, true); return; }
        const k = b.dataset.pref;
        if (k === 'muted') Prefs.set('muted', !Prefs.get('muted'));
        if (k === 'min') { closeMenu(); Prefs.set('min', true); btn.focus({ preventScroll: true }); }
        if (k === 'clippy') {
          if (Prefs.get('muted')) { closeMenu(true); Core.say(Core.t('clippyMuted')); }
          else Prefs.set('clippy', !Prefs.get('clippy'));
        }
        if (k === 'lang') Prefs.set('lang', LANGS[(LANGS.indexOf(root.lang) + 1) % LANGS.length]);
      });
      menu.addEventListener('input', (e) => { if (e.target.dataset.pref === 'level') Prefs.set('level', +e.target.value); });
      // Clavier : flèches pour tourner autour d'AÏRA, Entrée pour choisir, Échap pour revenir.
      menu.addEventListener('keydown', (e) => {
        const ring = menu.querySelector('.aira-orbit:not([hidden])');
        const items = [...ring.querySelectorAll('button, input')];
        const i = items.indexOf(document.activeElement);
        if (i < 0) return;
        const rtl = root.dir === 'rtl', k = e.key;
        if (document.activeElement.type === 'range' && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
        let j = null;
        if (k === 'ArrowDown' || k === (rtl ? 'ArrowRight' : 'ArrowLeft')) j = (i + 1) % items.length;
        else if (k === 'ArrowUp' || k === (rtl ? 'ArrowLeft' : 'ArrowRight')) j = (i - 1 + items.length) % items.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = items.length - 1;
        if (j === null) return;
        e.preventDefault();
        items[j].focus({ preventScroll: true });
      });
      // Le menu se referme quand le focus le quitte.
      root.addEventListener('focusout', (e) => {
        if (!menu.hidden && e.relatedTarget && !root.contains(e.relatedTarget)) closeMenu();
      });
      addEventListener('scroll', placeRing, { passive: true, capture: true });
      document.addEventListener('focusin', () => { if (speaking()) setTimeout(keepClear, 60); });
      addEventListener('resize', placeRing);
      addEventListener('scroll', () => alignEl && placeAlign(), { passive: true, capture: true });
      addEventListener('resize', () => alignEl && placeAlign());
      Prefs.on(() => { if (!menu.hidden) syncMenu(); mood(); });
      mood();
      blink();
    }

    function setLang(lang) {
      T = I18N[lang];
      root.lang = lang;
      root.dir = lang === 'ar' ? 'rtl' : 'ltr';
      ring.dir = root.dir;
      label();
      bubble.setAttribute('aria-label', T.ui.bubble);
      xBtn.setAttribute('aria-label', T.ui.close);
      skipBtn.textContent = T.ui.skip;
      menu.setAttribute('aria-label', T.ui.menu);
      ring.firstChild.textContent = '✦';
      syncMenu();
      if (menu && !menu.hidden) { const r = menu.querySelector('.aira-orbit:not([hidden])'); if (r) placeOrbit(r); }
    }
    function label() { btn.setAttribute('aria-label', root.classList.contains('is-min') ? T.ui.restore : T.ui.open); }

    const LANG_NAME = { fr: 'Français', en: 'English', ar: 'العربية' };
    function syncMenu() {
      const p = Prefs.all();
      root.querySelector('#aira-mt').textContent = T.ui.helpT;
      root.querySelector('#aira-st').textContent = T.ui.setT;
      menu.querySelectorAll('[data-help]').forEach((b) => { b.textContent = T.help[b.dataset.help].replace(/ ([?!:])/g, ' $1'); });
      menu.querySelector('[data-go="set"] .aira-ol').textContent = T.ui.setT;
      menu.querySelector('[data-go="help"]').textContent = T.ui.back;
      const mute = menu.querySelector('[data-pref="muted"]');
      mute.textContent = T.ui.mute; mute.setAttribute('aria-pressed', String(p.muted));
      menu.querySelector('[data-pref="min"]').textContent = T.ui.min;
      const c = menu.querySelector('[data-pref="clippy"]');
      c.textContent = 'Clippy';
      c.setAttribute('aria-label', p.muted ? T.ui.clippyNo : T.ui.clippy);
      c.setAttribute('aria-pressed', String(p.clippy));
      c.setAttribute('aria-disabled', String(p.muted));
      const l = menu.querySelector('[data-pref="lang"]');
      l.textContent = root.lang === 'ar' ? 'ع' : root.lang.toUpperCase();
      l.setAttribute('aria-label', T.ui.langNow(LANG_NAME[root.lang]));
      const r = menu.querySelector('[data-pref="level"]');
      r.value = p.level;
      r.setAttribute('aria-valuetext', T.ui.levels[p.level]);
      r.setAttribute('aria-label', T.ui.level);
      menu.querySelector('.aira-pl').textContent = T.ui.presV(T.ui.levels[p.level]);
      const ends = menu.querySelectorAll('.aira-pe span');
      ends[0].textContent = T.ui.levels[0]; ends[1].textContent = T.ui.levels[2];
    }

    // Place les bulles en arc de cercle autour d'AÏRA, du côté libre de l'écran.
    function placeOrbit(ring) {
      const items = [...ring.querySelectorAll('.aira-orb')], n = items.length;
      const size = btn.getBoundingClientRect().width || 104, k = size / 104;
      const R = (n <= 4 ? 176 : 231) * k, side = root.dir === 'rtl' ? 1 : -1;
      items.forEach((b, i) => {
        const a = (n === 1 ? 0 : i / (n - 1)) * Math.PI / 2;
        b.style.setProperty('--x', (side * R * Math.sin(a)).toFixed(1) + 'px');
        b.style.setProperty('--y', (-R * Math.cos(a)).toFixed(1) + 'px');
        b.style.setProperty('--d', (i * 40) + 'ms');
      });
      ring.style.setProperty('--r', R.toFixed(1) + 'px');
      const pr = ring.querySelector('.aira-presence');
      if (pr) { pr.style.setProperty('--x', (side * 66 * k).toFixed(1) + 'px'); pr.style.setProperty('--y', (-80 * k).toFixed(1) + 'px'); }
    }
    function showRing(name, focus) {
      menu.querySelectorAll('.aira-orbit').forEach((r) => {
        const on = r.dataset.ring === name;
        r.hidden = !on;
        if (on) { placeOrbit(r); r.classList.remove('is-in'); void r.offsetWidth; r.classList.add('is-in'); }
      });
      menu.dataset.ring = name;
      if (focus) {
        const f = name === 'help' ? menu.querySelector(focus === 'back' ? '[data-go="set"]' : '[data-help]') : menu.querySelector('[data-pref="muted"]');
        f.focus({ preventScroll: true });
      }
    }
    // Échap : orbite des réglages → orbite d'aide → fermeture (focus rendu à AÏRA).
    function menuEsc() {
      if (menu.dataset.ring === 'set') { showRing('help', 'back'); return; }
      closeMenu(true);
    }

    function state(s) { root.dataset.state = s; }
    // Le corps montre les réglages : éclat des ailes = présence, ailes repliées + doigt sur la bouche = silence.
    function mood() { root.dataset.level = Prefs.get('level'); root.dataset.muted = Prefs.get('muted') ? '1' : '0'; }

    // Clignement occasionnel (signe de vie discret), jamais en mouvement réduit.
    function blink() {
      clearTimeout(blinkT);
      blinkT = setTimeout(() => {
        if (!reduced() && /^(calm|welcome|guiding)$/.test(root.dataset.state)) {
          root.classList.add('is-blink');
          setTimeout(() => root.classList.remove('is-blink'), 170);
        }
        blink();
      }, 3800 + Math.random() * 4200);
    }

    /* --- bulle --- */
    function say(text, actions, k, ttl) {
      closeMenu();
      kind = k;
      btext.textContent = text;
      acts.textContent = '';
      actions.forEach((a, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'aira-act' + (i ? ' aira-act2' : '');
        b.textContent = a.label;
        b.addEventListener('click', () => { hush(); a.run(); });
        acts.appendChild(b);
      });
      acts.hidden = !actions.length;
      bubble.dataset.kind = k;
      bubble.classList.remove('is-on');
      void bubble.offsetWidth;
      bubble.classList.add('is-on');
      live.textContent = '';
      setTimeout(() => { live.textContent = text; }, 60);
      clearTimeout(hideT);
      const check = () => {
        if (hover || bubble.contains(document.activeElement)) { hideT = setTimeout(check, 1500); return; }
        hush();
      };
      hideT = setTimeout(check, ttl);
      setTimeout(keepClear, 340);
    }
    // Ce qui compte (élément désigné ou champ actif) ne doit jamais rester sous la bulle ni sous AÏRA : on fait défiler la page.
    function keepClear() {
      const a = document.activeElement;
      const n = ringEl || (a && a !== document.body && !root.contains(a) && a.matches('input, textarea, select, button, a[href], [tabindex]') ? a : null);
      if (!n || !visible(n)) return;
      const r = n.getBoundingClientRect();
      // Caché par un élément de la page (en-tête collant…) : on le ramène au centre de l'écran.
      const over = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (over && over !== n && !n.contains(over) && !root.contains(over) && !over.contains(n)) {
        n.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
        return;
      }
      const blocks = [btn.getBoundingClientRect()];
      if (speaking()) blocks.push(bubble.getBoundingClientRect());
      const hit = blocks.filter((b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
      if (!hit.length) return;
      const top = Math.min.apply(null, hit.map((b) => b.top));
      const dy = r.bottom - top + 14;
      if (r.top - dy < 70) return;                  // pas de place au-dessus : on ne cache pas l'en-tête
      window.scrollBy({ top: dy, behavior: reduced() ? 'auto' : 'smooth' });
    }
    function hush() {
      clearTimeout(hideT);
      if (bubble.contains(document.activeElement)) btn.focus({ preventScroll: true });
      bubble.classList.remove('is-on');
      kind = null;
    }
    const speaking = () => bubble.classList.contains('is-on');

    /* --- menu --- */
    function openMenu() {
      if (root.classList.contains('is-min') || portalCb) return;
      hush();
      syncMenu();
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      showRing('help', true);
      requestAnimationFrame(() => menu.classList.add('is-on'));
    }
    function closeMenu(refocus) {
      if (!menu || menu.hidden) return;
      const inside = menu.contains(document.activeElement);
      menu.classList.remove('is-on');
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (refocus || inside) btn.focus({ preventScroll: true });
    }

    /* --- halo : entoure un vrai élément, sans jamais le couvrir --- */
    function ringOn(sel, mode) {
      const n = find(sel);
      if (!visible(n)) return false;
      ringEl = n;
      ring.dataset.mode = mode;
      const r = n.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) n.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
      placeRing();
      ring.classList.remove('is-on'); void ring.offsetWidth; ring.classList.add('is-on');
      setTimeout(keepClear, 420);
      trail.classList.remove('is-on', 'is-fade'); void trail.getBoundingClientRect(); trail.classList.add('is-on');
      clearTimeout(trailT); trailT = setTimeout(() => trail.classList.add('is-fade'), 4200);
      clearTimeout(ringT);
      if (mode !== 'warn') ringT = setTimeout(unring, 9000);
      return true;
    }
    function placeRing() {
      if (!ringEl) return;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!ringEl) return;
        if (!visible(ringEl)) { unring(); return; }
        const r = ringEl.getBoundingClientRect(), pad = 6;
        const br = parseFloat(getComputedStyle(ringEl).borderTopLeftRadius) || 0;
        Object.assign(ring.style, {
          left: (r.left - pad) + 'px', top: (r.top - pad) + 'px',
          width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px', borderRadius: (br + pad) + 'px',
        });
        drawTrail(r, pad + 5);
      });
    }
    function unring() { clearTimeout(ringT); clearTimeout(trailT); ringEl = null; ring.classList.remove('is-on'); trail.classList.remove('is-on', 'is-fade'); }
    // Trait de lumière d'AÏRA jusqu'au bord de l'élément désigné : il s'arrête au contour, sans jamais entrer dedans.
    function drawTrail(r, m) {
      const a = btn.getBoundingClientRect();
      const fx = a.left + a.width / 2, fy = a.top + a.height * .42;
      const L = r.left - m, R = r.right + m, T = r.top - m, B = r.bottom + m;
      const tx = Math.min(Math.max(fx, L), R), ty = Math.min(Math.max(fy, T), B);
      if (tx === fx && ty === fy) { trail.style.display = 'none'; return; }
      trail.style.display = '';
      const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy);
      const sx = fx + dx / d * a.width * .48, sy = fy + dy / d * a.height * .48;   // départ hors du corps d'AÏRA
      const cx = (sx + tx) / 2 - dy * .18, cy = (sy + ty) / 2 + dx * .18 - d * .08;
      const path = `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      trail.querySelector('.aira-tp').setAttribute('d', path);
      trail.querySelector('.aira-tf').setAttribute('d', path);
      const e = trail.querySelector('.aira-te'); e.setAttribute('cx', tx.toFixed(1)); e.setAttribute('cy', ty.toFixed(1));
      const g = trail.querySelector('linearGradient');
      g.setAttribute('x1', sx); g.setAttribute('y1', sy); g.setAttribute('x2', tx); g.setAttribute('y2', ty);
      trail.dataset.mode = ring.dataset.mode;
    }

    // Le bras et le regard d'AÏRA s'orientent vers la cible.
    function point(sel) {
      const n = find(sel);
      if (!visible(n)) return;
      const a = btn.getBoundingClientRect(), r = n.getBoundingClientRect();
      const dx = r.left + r.width / 2 - (a.left + a.width / 2), dy = r.top + r.height / 2 - (a.top + a.height * .58);
      const deg = Math.atan2(dy, dx) * 180 / Math.PI;
      const left = dx < 0;
      let rot = left ? deg - 180 : deg;
      rot = ((rot + 540) % 360) - 180;
      root.dataset.arm = left ? 'l' : 'r';
      root.style.setProperty('--pa', rot.toFixed(1) + 'deg');
      const d = Math.hypot(dx, dy) || 1;
      root.style.setProperty('--gx', (dx / d * 1.6).toFixed(2) + 'px');
      root.style.setProperty('--gy', (dy / d * 1.4).toFixed(2) + 'px');
    }

    function activate(sel) {
      const n = find(sel);
      if (!visible(n)) return;
      unring();
      n.focus({ preventScroll: true });
      if (n.matches('a[href], button, summary, [role="button"], [role="tab"]')) n.click();
      else n.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    }
    function focusEl(sel) {
      const n = find(sel);
      if (!visible(n)) return;
      n.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
      n.focus({ preventScroll: true });
    }

    /* --- portail du premier contact --- */
    function portal(cb) {
      portalCb = cb;
      closeMenu(); hush();
      if (reduced()) {
        root.classList.add('is-appear');
        setTimeout(() => root.classList.remove('is-appear'), 500);
        return endPortal();
      }
      skipBtn.hidden = false;
      root.classList.add('is-portal');
      portalT = setTimeout(endPortal, 1800);
    }
    function endPortal() {
      clearTimeout(portalT);
      root.classList.remove('is-portal');
      const focusWasSkip = document.activeElement === skipBtn;
      skipBtn.hidden = true;
      if (focusWasSkip) btn.focus({ preventScroll: true });
      const c = portalCb; portalCb = null;
      if (c) c();
    }

    // AÏRA se range à hauteur d'un élément (ex. le champ actif), seulement s'il y a la place à côté de lui.
    let alignEl = null, alignRaf = 0;
    function align(sel) { alignEl = sel ? find(sel) : null; placeAlign(); }
    function placeAlign() {
      if (alignRaf) return;
      alignRaf = requestAnimationFrame(() => {
        alignRaf = 0;
        const n = alignEl;
        if (!n || !visible(n) || root.classList.contains('is-min')) { root.style.bottom = ''; return; }
        const r = n.getBoundingClientRect(), size = btn.getBoundingClientRect().height;
        const free = root.dir === 'rtl' ? r.left : innerWidth - r.right;
        if (free < 400 || r.bottom < 0 || r.top > innerHeight) { root.style.bottom = ''; return; }
        // Assez haut pour que la bulle tienne au-dessus d'elle, jamais hors de l'écran.
        const top = Math.min(Math.max(r.top + r.height / 2 - size / 2, 250), innerHeight - size - 14);
        root.style.bottom = Math.round(innerHeight - top - size) + 'px';
      });
    }
    function minimize(on) {
      if (on) { closeMenu(); hush(); unring(); }
      root.classList.toggle('is-min', !!on);
      label();
      if (alignEl) placeAlign();
    }

    return {
      build, setLang, state, say, hush, speaking, openMenu, closeMenu, menuEsc, find,
      menuOpen: () => !!menu && !menu.hidden,
      kind: () => kind,
      exists: (s) => visible(find(s)),
      ring: ringOn, unring, point, activate, focus: focusEl, portal, minimize,
      skipPortal: endPortal, inPortal: () => !!portalCb,
      hidden: () => !root || root.hidden,
      owns: (n) => !!root && (root.contains(n) || ring.contains(n)),
      focusSelf: () => btn.focus({ preventScroll: true }), align,
      lang: () => root.lang,
    };
  })();

  /* =====================================================================
     3. CONTEXT ADAPTER — lit la page (activité, lecture, frappe, inactivité,
        champ fautif) et la traduit en signaux pour le Core.
     ===================================================================== */
  const Context = (() => {
    const REST = 150000;  // 2 min 30 sans activité → AÏRA se repose
    let lastAct = Date.now(), lastScroll = 0, lastKey = 0, lastMove = 0, idleFired = false, resting = false, overText = false, unwatchFn = null;
    const isField = (n) => !!(n && n.matches && n.matches('input, textarea, select, [contenteditable="true"]') && !UI.owns(n));

    function act() { lastAct = Date.now(); idleFired = false; if (resting) { resting = false; Core.wake(); } }
    const typing = () => Date.now() - lastKey < 2500 && isField(document.activeElement);
    function reading() {
      if (typing() || Date.now() - lastScroll < 8000 || overText) return true;
      try { if (String(window.getSelection() || '').trim()) return true; } catch (e) { /* */ }
      return false;
    }
    const busy = () => typing() || UI.menuOpen() || UI.inPortal();

    function watch(sel, cb) {
      unwatch();
      const n = UI.find(sel);
      if (!n) return;
      const h = () => { if (!n.validity || n.validity.valid) { unwatch(); cb(); } };
      n.addEventListener('input', h); n.addEventListener('change', h);
      unwatchFn = () => { n.removeEventListener('input', h); n.removeEventListener('change', h); };
    }
    function unwatch() { if (unwatchFn) unwatchFn(); unwatchFn = null; }

    function tick() {
      const idleFor = Date.now() - lastAct;
      Core.flush();
      const ms = Core.idleDelay();
      if (ms && !idleFired && idleFor > ms && !document.hidden) { idleFired = true; Core.handle('user_idle', { auto: true }); }
      if (!resting && idleFor > REST && !UI.speaking() && !UI.menuOpen()) { resting = true; Core.rest(); }
      Core.clippyTick(idleFor);
    }

    function onKey(e) {
      act();
      if (isField(e.target)) lastKey = Date.now();
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyA') { e.preventDefault(); UI.focusSelf(); return; }
      if (e.key !== 'Escape') return;
      if (UI.inPortal()) return UI.skipPortal();
      if (UI.menuOpen()) { e.preventDefault(); return UI.menuEsc(); }
      if (Prefs.get('clippy')) return Prefs.set('clippy', false);
      if (UI.speaking()) return Core.dismiss();
    }
    // Pointeur posé sur un bloc de texte = lecture probable : pas de suggestion d'inactivité.
    function onMove(e) {
      const t = e.target;
      overText = !!(t && t.closest && t.closest('p, blockquote, article, figcaption, dd, [data-aira-read]') && !UI.owns(t));
      const n = Date.now();
      if (n - lastMove < 400) return;
      lastMove = n;
      act();
    }
    function onDown(e) {
      act();
      if (UI.menuOpen() && !UI.owns(e.target)) UI.closeMenu();
    }

    function start() {
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerdown', onDown, true);
      document.addEventListener('touchstart', act, { passive: true });
      document.addEventListener('focusin', act);
      addEventListener('scroll', () => { lastScroll = Date.now(); act(); }, { passive: true, capture: true });
      setInterval(tick, 1000);
    }
    return { start, busy, reading, typing, watch, unwatch };
  })();

  /* =====================================================================
     API publique
     ===================================================================== */
  let booted = false, initLang = null;
  const pick = (v) => { v = String(v || '').slice(0, 2).toLowerCase(); return LANGS.indexOf(v) >= 0 ? v : null; };
  function urlLang() { try { return pick(new URLSearchParams(location.search).get('lang')); } catch (e) { return null; } }
  function resolveLang() {
    const c = Prefs.get('lang') || urlLang() || initLang || pick(document.documentElement.lang);
    if (c) return c;
    const nav = navigator.languages || [navigator.language];
    for (let i = 0; i < nav.length; i++) { const n = pick(nav[i]); if (n) return n; }
    return 'fr';
  }
  function applyLang() {
    const l = resolveLang();
    Core.setLang(l);
    UI.setLang(l);
    document.dispatchEvent(new CustomEvent('aira:lang', { detail: l }));
  }
  function boot() {
    if (booted || !document.body) return booted;
    booted = true;
    UI.build();
    Core.bind(UI, Context);
    Context.start();
    Prefs.on((k, v) => {
      if (k === 'lang') applyLang();
      document.dispatchEvent(new CustomEvent('aira:prefs', { detail: { key: k, value: v, prefs: Prefs.all() } }));
    });
    applyLang();
    if (Prefs.get('min')) UI.minimize(true);
    if (Prefs.get('muted')) Core.setState('calm');
    return true;
  }

  const api = {
    version: '1.0.0',
    // init({ lang, places, order, tasks, end, greet }) — greet:false si la page déclenche elle-même le premier contact.
    init(opts) {
      opts = opts || {};
      if (opts.lang) initLang = pick(opts.lang);
      Core.configure(opts);
      boot();
      if (opts.lang) applyLang();
      if (opts.greet !== false) setTimeout(() => Core.handle('first_visit'), 900);
      return api;
    },
    configure(c) { Core.configure(c); return api; },
    notify(event, data) { if (!boot()) return; return Core.handle(event, data); },
    help(name) { if (boot() && Core.help[name]) Core.help[name](); },
    open() { if (boot()) UI.openMenu(); },
    align(sel) { if (boot()) UI.align(sel); },
    mute(on) { Prefs.set('muted', on !== false); },
    minimize(on) { Prefs.set('min', on !== false); },
    setLevel(n) { Prefs.set('level', Math.round(+n)); return Prefs.get('level'); },
    setPersona(p) { Prefs.set('persona', p); return Prefs.get('persona'); },
    clippy(on) {
      on = on !== false;
      if (on && Prefs.get('muted')) { if (boot()) Core.say(Core.t('clippyMuted')); return false; }
      Prefs.set('clippy', on);
      return Prefs.get('clippy');
    },
    setLang(l) { Prefs.set('lang', pick(l)); return booted ? UI.lang() : pick(l); },
    get lang() { return booted ? UI.lang() : null; },
    get prefs() { return Prefs.all(); },
    get state() { return Core.state(); },
    get journey() { return Core.journey(); },
    resetJourney() { Core.resetJourney(); },
    resetFirstVisit() { Prefs.setMet(false); },
  };
  window.Aira = api;

  // Intégration en deux lignes : montage automatique si la page n'appelle pas init().
  function auto() { if (!booted) api.init({}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(auto, 0));
  else setTimeout(auto, 0);
})(window, document);
