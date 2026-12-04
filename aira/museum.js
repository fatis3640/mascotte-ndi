/*!
 * AÏRA × MUSEUM 2046 — le pont.
 * Le musée reste intact : ce fichier lit ses données (salles, pièces, années, visites)
 * et transmet ses vrais événements à AÏRA via Aira.notify().
 * Chargé après js/core/main.js et aira/aira.js (defer).
 */
(function (M, A) {
  'use strict';
  if (!M || !M.data || !M.i18n || !A) return;

  const page = document.body.dataset.page;
  const d = M.data;
  const LG = ['fr', 'en', 'ar'];
  const T = (fr, en, ar) => ({ fr, en, ar });
  const per = (fn) => ({ fr: fn('fr'), en: fn('en'), ar: fn('ar') });
  const K = (key) => { const e = M.i18n.entry(key) || [key]; return { en: e[0], ar: e[1] || e[0], fr: e[2] || e[0] }; };
  const Q = { fr: ['« ', ' »'], en: ['“', '”'], ar: ['«', '»'] };
  const q = (l, s) => Q[l][0] + s + Q[l][1];
  const nav = (p) => `.site-header a[href$="${p === 'home' ? 'index.html' : p + '.html'}"]`;
  const IMAG = T('futur imaginé', 'imagined future', 'مستقبل متخيَّل');
  const REAL = T('histoire documentée', 'documented history', 'تاريخ موثَّق');

  /* ------------------------------------------------------------- lieux : pages */
  const PAGES = {
    home: ['nav.home',
      T('Bienvenue au Museum 2046 ! Fais défiler : chaque geste t’avance dans le temps, de 2006 à 2046.', 'Welcome to Museum 2046! Scroll: every move takes you forward in time, from 2006 to 2046.', 'مرحبًا بك في متحف 2046! مرّر الصفحة: كل حركة تتقدّم بك في الزمن، من 2006 إلى 2046.'),
      T('L’accueil est un voyage en 3D : le défilement fait avancer les années, puis le hall ouvre les sept salles.', 'The home page is a 3D journey: scrolling moves the years forward, then the lobby opens the seven halls.', 'الصفحة الرئيسية رحلة ثلاثية الأبعاد: التمرير يقدّم السنوات، ثم تفتح الردهة القاعات السبع.')],
    explore: ['nav.explore',
      T('Le plan du musée : repère les salles avant d’y entrer.', 'The museum map: spot the halls before you step in.', 'مخطط المتحف: تعرّف على القاعات قبل دخولها.'),
      T('Ici, chiffres, plan 3D et chemins de visite résument tout le musée.', 'Here, figures, a 3D plan and visit paths sum up the whole museum.', 'هنا تلخّص الأرقام والمخطط ثلاثي الأبعاد ومسارات الزيارة المتحف كله.')],
    halls: ['nav.halls',
      T('Sept salles thématiques t’attendent. Choisis-en une pour commencer.', 'Seven themed halls await. Pick one to begin.', 'سبع قاعات موضوعية بانتظارك. اختر واحدة لتبدأ.'),
      T('Chaque salle regroupe des réussites réelles (2006–2026) et des futurs imaginés (2027–2046).', 'Each hall gathers real achievements (2006–2026) and imagined futures (2027–2046).', 'تجمع كل قاعة إنجازات حقيقية (2006–2026) ومستقبلات متخيَّلة (2027–2046).')],
    exhibitions: ['nav.achievements',
      T('Toutes les réussites en un lieu : cherche, filtre, trie.', 'Every achievement in one place: search, filter, sort.', 'كل الإنجازات في مكان واحد: ابحث وصفِّ ورتّب.'),
      T('Les filtres (domaine, statut, année) se combinent ; l’adresse de la page les garde.', 'Filters (field, status, year) combine; the page address keeps them.', 'تتجمّع المرشحات (المجال، الحالة، السنة)، ويحفظها عنوان الصفحة.')],
    timeline: ['nav.timeline',
      T('La ligne du temps : choisis une année, je te dis ce qui s’y passe.', 'The timeline: pick a year and I’ll tell you what happens in it.', 'الخط الزمني: اختر سنة وسأخبرك بما يحدث فيها.'),
      T('Les flèches du clavier changent d’année. Après 2026, tout est fiction, toujours signalée.', 'Arrow keys change the year. After 2026 everything is fiction, always labelled.', 'تغيّر أسهم لوحة المفاتيح السنة. بعد 2026 كل شيء خيال، موسوم دائمًا.')],
    'guided-tours': ['nav.tours',
      T('Cinq visites guidées, étape par étape. Laquelle te tente ?', 'Five guided tours, step by step. Which one tempts you?', 'خمس جولات إرشادية خطوة بخطوة. أيّها تغريك؟'),
      T('Une visite enchaîne des pièces choisies ; les flèches ← → avancent ou reculent.', 'A tour links chosen pieces; the ← → arrows move forward or back.', 'تربط الجولة قطعًا مختارة؛ والسهمان ← → للتقدّم أو الرجوع.')],
    collections: ['nav.collections',
      T('Le cabinet des curiosités : les réussites les plus inattendues.', 'The cabinet of curiosities: the most unexpected achievements.', 'خزانة العجائب: أكثر الإنجازات غرابة.'),
      T('Ces pièces insolites viennent de toutes les salles.', 'These unusual pieces come from every hall.', 'تأتي هذه القطع الغريبة من كل القاعات.')],
    temporary: ['nav.temporary',
      T('Les expositions éphémères : en cours, à venir ou passées.', 'Temporary exhibitions: on now, coming soon or past.', 'المعارض المؤقتة: الجارية والقادمة والسابقة.'),
      T('Chaque exposition a ses dates ; son statut change avec le calendrier.', 'Each exhibition has its dates; its status follows the calendar.', 'لكل معرض تواريخه، وتتغيّر حالته مع التقويم.')],
    'future-lab': ['nav.future',
      T('Le Labo du futur : propose ton invention pour 2046 !', 'The Future Lab: submit your invention for 2046!', 'مختبر المستقبل: اقترح اختراعك لعام 2046!'),
      T('Quatre champs, puis ton idée rejoint le mur de 2046. Elle reste sur cet appareil.', 'Four fields, then your idea joins the 2046 wall. It stays on this device.', 'أربعة حقول، ثم تنضم فكرتك إلى جدار 2046. وتبقى على هذا الجهاز.')],
    about: ['nav.about',
      T('Les coulisses du musée : sources, méthode et part de fiction.', 'Behind the museum: sources, method and how much is fiction.', 'كواليس المتحف: المصادر والمنهج ونصيب الخيال.'),
      T('Chaque pièce réelle a une source ; chaque pièce imaginée est marquée comme telle.', 'Every real piece has a source; every imagined one is marked as such.', 'لكل قطعة حقيقية مصدر، وكل قطعة متخيَّلة موسومة بذلك.')],
  };
  const places = {};
  Object.keys(PAGES).forEach((id) => {
    const [key, intro, explain] = PAGES[id];
    places[id] = { title: K(key), intro, explain, link: nav(id) };
  });

  /* ---------------------------------------------------- lieux : les 7 salles */
  const exTitle = (e) => per((l) => e[l].name);
  const exLink = (e) => `a[href*="id=${e.id}"]`;
  d.halls.forEach((h) => {
    const list = d.byHall(h.id);
    const imagined = list.filter((e) => e.status === 'imagined').length;
    places['hall:' + h.id] = {
      title: per((l) => h[l].name),
      intro: per((l) => ({
        fr: `Salle ${q(l, h.fr.name)} : ${h.fr.tagline}.`,
        en: `${q(l, h.en.name)} hall: ${h.en.tagline}.`,
        ar: `قاعة ${q(l, h.ar.name)}: ${h.ar.tagline}.`,
      })[l]),
      fact: h.fact ? per((l) => ({ fr: 'Le savais-tu ? ', en: 'Did you know? ', ar: 'هل تعلم؟ ' })[l] + `${h.fact.value}${h.fact.suffix} : ${h.fact.label[l]}.`) : null,
      explain: per((l) => h[l].desc + ' ' + ({
        fr: `${list.length} pièces ici, dont ${imagined} imaginées.`,
        en: `${list.length} pieces here, ${imagined} of them imagined.`,
        ar: `هنا ${list.length} قطعة، منها ${imagined} متخيَّلة.`,
      })[l]),
      link: `a[href*="hall=${h.id}"]`,
      exhibits: list.map((e) => ({ id: e.id, title: exTitle(e), sel: exLink(e) })),
    };
  });

  const tasks = {
    idea: {
      title: T('Proposer ton invention pour 2046', 'Submit your invention for 2046', 'اقترح اختراعك لعام 2046'),
      place: 'future-lab', sel: '#f-name', link: nav('future-lab'),
    },
  };

  /* ------------------------------------------------------ langue partagée */
  const lang = () => document.documentElement.lang;
  A.init({ lang: lang(), places, order: d.halls.map((h) => 'hall:' + h.id), tasks, end: nav('guided-tours') });
  if (A.lang && A.lang !== lang()) A.setLang(lang());
  M.on('lang', (e) => A.setLang(e.detail.lang));
  document.addEventListener('aira:lang', (e) => { if (LG.indexOf(e.detail) >= 0 && e.detail !== lang()) M.i18n.setLang(e.detail); });

  /* ------------------------------------------------- entrée dans le lieu */
  const param = M.param;
  if (page === 'halls' && d.hall(param('hall'))) {
    A.notify('room_entered', { room: 'hall:' + param('hall') });
  } else if (page === 'exhibit' && d.get(param('id'))) {
    const e = d.get(param('id'));
    const id = 'ex:' + e.id;
    const tag = e.status === 'imagined' ? IMAG : REAL;
    A.configure({ places: { [id]: {
      title: exTitle(e),
      intro: per((l) => `${q(l, e[l].name)} (${e.year}, ${tag[l]}) — ${e[l].summary}`),
      explain: per((l) => `${e[l].problem} ${e[l].impact}`),
      link: '#story',
    } } });
    A.notify('exhibit_viewed', { id: e.id, title: exTitle(e) });
    A.notify('page_changed', { page: id });
  } else if (page === 'guided-tours' && d.tour && d.tour(param('tour'))) {
    const t = d.tour(param('tour'));
    const id = 'tour:' + t.id;
    A.configure({ places: { [id]: {
      title: per((l) => t[l].name),
      intro: per((l) => ({
        fr: `Visite ${q(l, t.fr.name)} : ${t.stops.length} étapes. Les flèches ← → te font avancer.`,
        en: `${q(l, t.en.name)} tour: ${t.stops.length} stops. The ← → arrows move you along.`,
        ar: `جولة ${q(l, t.ar.name)}: ${t.stops.length} محطات. السهمان ← → يحرّكانك.`,
      })[l]),
      explain: places['guided-tours'].explain,
      link: '.tour__controls',
    } } });
    A.notify('page_changed', { page: id });
  } else if (page === 'timeline' && param('year')) {
    /* l’année demandée dans l’adresse est le lieu d’entrée : géré par l’événement « year » */
  } else if (places[page]) {
    A.notify('page_changed', { page });
  }

  /* ------------------------------------------------ année choisie (chronologie) */
  let lastYear = null, yearT = 0;
  const born = Date.now();
  M.on('year', (ev) => {
    const { year, status, events } = ev.detail;
    if (year === lastYear) return;                                   // re-rendu (langue, mouvement) : pas une nouvelle entrée
    const initial = lastYear === null;
    lastYear = year;
    if (initial && !param('year') && Date.now() - born < 2000) return; // l’année par défaut n’est pas un choix du visiteur
    clearTimeout(yearT);
    yearT = setTimeout(() => {                                       // flèches maintenues : une seule annonce
      const id = 'year:' + year;
      const tag = status === 'imagined' ? IMAG : REAL;
      const names = (l) => events.slice(0, 3).map((x) => q(l, (x[l] && x[l].name) || x.en.name)).join(', ');
      A.configure({ places: { [id]: {
        title: T(String(year), String(year), String(year)),
        intro: per((l) => ({
          fr: `${year}, ${tag.fr} : ${events.length} jalon(s)` + (events.length ? `, dont ${names(l)}.` : '.'),
          en: `${year}, ${tag.en}: ${events.length} milestone(s)` + (events.length ? `, including ${names(l)}.` : '.'),
          ar: `${year}، ${tag.ar}: ${events.length} محطة` + (events.length ? `، منها ${names(l)}.` : '.'),
        })[l]),
        explain: places.timeline.explain,
        link: '#year-events',
      } } });
      A.notify('page_changed', { page: id });
    }, M.reducedMotion() ? 0 : 450);
  });

  /* ------------------------------------------- Labo du futur : erreur / réussite */
  M.on('lab', (ev) => {
    const x = ev.detail;
    if (x.ok) return A.notify('task_completed', { task: 'idea' });
    if (x.storage) return A.notify('action_failed', { reason: 'generic', label: T('ton idée', 'your idea', 'فكرتك'), message: K('lab.error.storage') });
    A.notify('action_failed', {
      field: '#f-' + x.field,
      reason: x.length ? 'too_short' : 'required',
      label: K('lab.f.' + x.field), min: x.min, length: x.length,
    });
  });

  /* ------------------------------------------------- fin d’une visite guidée */
  M.on('tourDone', (ev) => {
    const t = d.tour && d.tour(ev.detail.tour);
    if (t) A.notify('task_completed', { task: 'tour:' + t.id, title: per((l) => t[l].name) });
  });
})(window.MUSEUM, window.Aira);
