/* Temporary exhibitions and extra timeline milestones.
   Exhibition dates belong to this museum's own programme; their status
   (open / upcoming / ended) is computed from the visitor's current date. */
(function (M) {
  M.data.temporary = [
    {
      id: 'twenty-nights', start: '2026-12-03', end: '2026-12-31', model: 'crystal', color: '#0ea5e9',
      exhibits: ['ips-cells', 'm-pesa', 'curiosity', 'sdgs', 'black-hole', 'artemis-ii'],
      en: { name: 'Twenty Years, One Night', theme: 'Two decades of making, 2006–2026', desc: 'Opened for the 20th edition of La Nuit de l’Info: a short exhibition on what people built over twenty years, often late at night.' },
      ar: { name: 'عشرون عاماً في ليلة', theme: 'عقدان من الصناعة 2006–2026', desc: 'معرض قصير افتُتح بمناسبة النسخة العشرين من La Nuit de l’Info حول ما بناه الناس خلال عشرين عاماً، وكثيراً ما سهروا من أجله.' },
      fr: { name: 'Vingt ans, une nuit', theme: 'Deux décennies de création, 2006–2026', desc: 'Ouverte pour la 20ᵉ édition de La Nuit de l’Info : une exposition éphémère sur ce qui s’est construit en vingt ans, souvent tard dans la nuit.' }
    },
    {
      id: 'water-from-air', start: '2026-11-01', end: '2027-06-30', model: 'drop', color: '#10b981',
      exhibits: ['yaghi-mof', 'great-green-wall', 'water-libraries', 'green-corridor', 'high-seas'],
      en: { name: 'Water from Thin Air', theme: 'Water, soil and the desert', desc: 'From a Nobel-winning crystal to imagined village water libraries: how dry lands might drink again.' },
      ar: { name: 'ماء من الهواء', theme: 'الماء والتربة والصحراء', desc: 'من بلورة نالت نوبل إلى مكتبات ماء قروية متخيلة: كيف قد ترتوي الأراضي الجافة من جديد.' },
      fr: { name: 'De l’eau tirée de l’air', theme: 'L’eau, le sol et le désert', desc: 'D’un cristal nobélisé aux bibliothèques d’eau imaginées : comment les terres arides pourraient boire à nouveau.' }
    },
    {
      id: 'happy-accidents', start: '2027-01-15', end: '2027-04-15', model: 'bacteria', color: '#8b6cf0',
      exhibits: ['plastic-eater', 'wombat-cubes', 'tardigrades', 'foldscope', 'xenobots'],
      en: { name: 'Happy Accidents', theme: 'Serendipity and curious science', desc: 'Chance favours the curious: finds nobody expected and questions that sounded silly until they were answered.' },
      ar: { name: 'صدف سعيدة', theme: 'المصادفة والعلم الفضولي', desc: 'الحظ يحالف الفضوليين: اكتشافات لم يتوقعها أحد، وأسئلة بدت سخيفة حتى أُجيب عنها.' },
      fr: { name: 'Heureux hasards', theme: 'Sérendipité et science curieuse', desc: 'Le hasard sourit aux curieux : des trouvailles inattendues et des questions jugées farfelues jusqu’à leur réponse.' }
    },
    {
      id: 'access-for-all', start: '2026-09-01', end: '2026-11-30', model: 'eye', color: '#f97352',
      exhibits: ['disability-rights', 'be-my-eyes', 'touch-language', 'sight-lens', 'babel-garden'],
      en: { name: 'Open to All', theme: 'Accessibility as invention', desc: 'The ideas that let more people see, hear, move, learn and take part.' },
      ar: { name: 'مفتوح للجميع', theme: 'إمكانية الوصول بوصفها اختراعاً', desc: 'أفكار أتاحت لمزيد من الناس أن يروا ويسمعوا ويتحركوا ويتعلموا ويشاركوا.' },
      fr: { name: 'Ouvert à toutes et tous', theme: 'L’accessibilité comme invention', desc: 'Les idées qui permettent à davantage de personnes de voir, entendre, bouger, apprendre et participer.' }
    }
  ];

  /* milestones that complete the 2006–2046 line: [year, domain, model, [title,text] en, ar, fr] */
  const events = [
    [2009, 'space', 'telescope', ['Kepler starts hunting planets', 'NASA’s Kepler telescope launches; it will reveal thousands of worlds around other stars.'], ['كبلر يبدأ صيد الكواكب', 'يُطلق تلسكوب Kepler التابع لـNASA، وسيكشف آلاف العوالم حول نجوم أخرى.'], ['Kepler part à la chasse aux planètes', 'Le télescope Kepler de la NASA est lancé ; il révélera des milliers de mondes autour d’autres étoiles.']],
    [2010, 'health', 'cell', ['A cell with a synthetic genome', 'The J. Craig Venter Institute boots a bacterium running a chemically synthesised genome.'], ['خلية بجينوم اصطناعي', 'يشغّل معهد J. Craig Venter بكتيريا تعمل بجينوم مصنّع كيميائياً.'], ['Une cellule à génome synthétique', 'L’institut J. Craig Venter fait fonctionner une bactérie dotée d’un génome synthétisé chimiquement.']],
    [2011, 'health', 'shield', ['Rinderpest is eradicated', 'The cattle plague is declared gone: only the second disease ever wiped out, after smallpox.'], ['القضاء على طاعون البقر', 'يُعلن زوال طاعون الماشية: ثاني مرض فقط يُمحى بعد الجدري.'], ['La peste bovine éradiquée', 'La maladie est déclarée disparue : la deuxième seulement jamais éliminée, après la variole.']],
    [2013, 'space', 'satellite', ['A probe in interstellar space', 'NASA confirms that Voyager 1, launched in 1977, has entered the space between the stars.'], ['مسبار في الفضاء بين النجوم', 'تؤكد NASA أن Voyager 1 المنطلقة عام 1977 دخلت الفضاء بين النجوم.'], ['Une sonde dans l’espace interstellaire', 'La NASA confirme que Voyager 1, lancée en 1977, a atteint l’espace entre les étoiles.']],
    [2017, 'health', 'cell', ['Living cells become medicine', 'The first CAR-T therapy, re-engineered immune cells against leukaemia, is approved in the United States.'], ['خلايا حية تصير دواءً', 'تُعتمد في الولايات المتحدة أول معالجة CAR-T: خلايا مناعية معاد هندستها ضد اللوكيميا.'], ['Des cellules vivantes comme médicament', 'La première thérapie CAR-T, des cellules immunitaires reprogrammées contre la leucémie, est autorisée aux États-Unis.']],
    [2024, 'health', 'heart', ['A pig kidney in a living patient', 'Surgeons in Boston transplant a gene-edited pig kidney into a living person for the first time.'], ['كلية خنزير في مريض حي', 'يزرع جراحون في بوسطن لأول مرة كلية خنزير معدلة جينياً في إنسان حي.'], ['Un rein de porc chez un patient vivant', 'À Boston, des chirurgiens greffent pour la première fois un rein de porc génétiquement modifié à une personne vivante.']],
    [2027, 'education', 'book', ['A library in every school', 'Imagined: solar-powered offline libraries reach schools with no connection.'], ['مكتبة في كل مدرسة', 'تصوّر: مكتبات شمسية تعمل دون إنترنت تبلغ المدارس المقطوعة.'], ['Une bibliothèque dans chaque école', 'Imaginé : des bibliothèques solaires hors ligne atteignent les écoles non connectées.']],
    [2031, 'climate', 'octopus', ['Reef gardeners', 'Imagined: soft robots help divers replant heat-tolerant corals.'], ['بستانيو الشعاب', 'تصوّر: روبوتات لينة تساعد الغواصين على زرع مرجان يتحمل الحرارة.'], ['Les jardiniers des récifs', 'Imaginé : des robots souples aident les plongeurs à replanter des coraux résistants à la chaleur.']],
    [2039, 'health', 'shield', ['A year without malaria', 'Imagined: vaccines, better homes and local health workers bring a first year with no recorded case.'], ['عام بلا ملاريا', 'تصوّر: لقاحات ومساكن أفضل وعاملون صحيون محليون يمنحون العالم أول عام دون إصابة مسجلة.'], ['Une année sans paludisme', 'Imaginé : vaccins, habitat amélioré et soignants de proximité offrent une première année sans cas recensé.']],
    [2042, 'energy', 'solar', ['The sunbelt shares its light', 'Imagined: Saharan and Arabian solar power flows through fair regional grids.'], ['حزام الشمس يتقاسم نوره', 'تصوّر: طاقة شمس الصحراء الكبرى والجزيرة العربية تتدفق عبر شبكات إقليمية عادلة.'], ['La ceinture solaire partage sa lumière', 'Imaginé : l’électricité solaire du Sahara et d’Arabie circule dans des réseaux régionaux équitables.']],
    [2045, 'humanity', 'people', ['The planet’s citizens’ assembly', 'Imagined: people chosen by lot from every country advise on shared risks.'], ['جمعية مواطني الكوكب', 'تصوّر: أشخاص مختارون بالقرعة من كل بلد يقدمون المشورة في المخاطر المشتركة.'], ['L’assemblée citoyenne de la planète', 'Imaginé : des personnes tirées au sort dans chaque pays conseillent sur les risques communs.']]
  ];

  const timeline = events.map(([year, domain, model, en, ar, fr]) => ({
    year, domain, model, status: year > M.data.YEAR_NOW ? 'imagined' : 'real',
    en: { name: en[0], summary: en[1] }, ar: { name: ar[0], summary: ar[1] }, fr: { name: fr[0], summary: fr[1] }
  }));

  M.data.timeline = () => M.data.exhibits.map((e) => Object.assign({ exhibitId: e.id }, e)).concat(timeline).sort((a, b) => a.year - b.year);

  M.data.periods = [
    { id: 'p1', from: 2006, to: 2015, imagined: false, name: { en: 'The connected decade', ar: 'عقد الاتصال', fr: 'La décennie connectée' } },
    { id: 'p2', from: 2016, to: 2025, imagined: false, name: { en: 'The acceleration', ar: 'التسارع', fr: 'L’accélération' } },
    { id: 'p3', from: 2026, to: 2035, imagined: true, name: { en: 'Today, then the first imagined years', ar: 'اليوم ثم أولى السنوات المتخيلة', fr: 'Aujourd’hui, puis les premières années imaginées' } },
    { id: 'p4', from: 2036, to: 2046, imagined: true, name: { en: 'The horizon we dream of', ar: 'الأفق الذي نحلم به', fr: 'L’horizon rêvé' } }
  ];

  M.data.temporaryStatus = (item) => {
    const today = new Date().toISOString().slice(0, 10);
    if (today < item.start) return 'upcoming';
    if (today > item.end) return 'ended';
    return 'open';
  };
})(window.MUSEUM);
