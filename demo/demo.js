/* Démo Museum 2046 — contenu et navigation. AÏRA n'en dépend pas :
   la démo lui fournit ses lieux (Aira.init) et lui signale les événements (Aira.notify). */
(function () {
  'use strict';

  /* ---------- Contenu (fr / en / ar) ---------- */
  const UI = {
    skip: { fr: 'Aller au contenu', en: 'Skip to content', ar: 'انتقل إلى المحتوى' },
    langs: { fr: 'Langue', en: 'Language', ar: 'اللغة' },
    navLabel: { fr: 'Navigation du musée', en: 'Museum navigation', ar: 'تنقّل المتحف' },
    arrKicker: { fr: 'Museum 2046', en: 'Museum 2046', ar: 'متحف 2046' },
    arrTitle: { fr: 'Le musée des réussites humaines', en: 'The museum of human achievements', ar: 'متحف إنجازات البشرية' },
    arrSub: { fr: 'Vous voyagez de 2026 à 2046. Quarante ans de découvertes vous attendent.', en: 'You are travelling from 2026 to 2046. Forty years of discoveries await.', ar: 'أنت تسافر من 2026 إلى 2046. أربعون عامًا من الاكتشافات بانتظارك.' },
    enter: { fr: 'Entrer dans le musée', en: 'Enter the museum', ar: 'ادخل المتحف' },
    map: { fr: 'Plan', en: 'Map', ar: 'الخريطة' },
    mission: { fr: 'Mission', en: 'Mission', ar: 'المهمة' },
    settings: { fr: 'Réglages AÏRA', en: 'AÏRA settings', ar: 'إعدادات آيرا' },
    end: { fr: 'Sortie', en: 'Exit', ar: 'الخروج' },
    visited: { fr: 'visitée', en: 'visited', ar: 'تمت زيارتها' },
    room: { fr: 'Salle', en: 'Room', ar: 'القاعة' },
    examine: { fr: 'Examiner', en: 'Examine', ar: 'تفحّص' },
    close: { fr: 'Refermer', en: 'Close', ar: 'أغلق' },
    discovered: { fr: 'Découvert', en: 'Discovered', ar: 'تم اكتشافه' },
  };

  const ROOMS = [
    {
      id: 'web', era: '2006 – 2016', hue: 188,
      title: { fr: 'Le Web ouvert', en: 'The Open Web', ar: 'الويب المفتوح' },
      lead: { fr: 'Quand le savoir du monde est devenu accessible depuis une poche.', en: 'When the world’s knowledge fit in a pocket.', ar: 'حين صارت معارف العالم في متناول الجيب.' },
      intro: { fr: 'Salle du Web ouvert : ici, tout le monde se met à publier, partager et apprendre en ligne.', en: 'The Open Web room: here, everyone starts publishing, sharing and learning online.', ar: 'قاعة الويب المفتوح: هنا بدأ الجميع ينشرون ويتشاركون ويتعلّمون عبر الإنترنت.' },
      fact: { fr: 'Anecdote de 2046 : vos premiers écrans tactiles calculaient déjà plus vite que les ordinateurs des premières missions lunaires.', en: 'A 2046 fact: your first touchscreens already computed faster than the first Moon missions’ computers.', ar: 'معلومة من 2046: شاشاتكم اللمسية الأولى كانت أسرع من حواسيب أولى رحلات القمر.' },
      explain: { fr: 'Cette salle couvre 2006 à 2016. Trois objets : le smartphone tactile, le savoir libre et les données ouvertes. Choisis « Examiner » pour lire chacun.', en: 'This room covers 2006 to 2016. Three objects: the touchscreen phone, free knowledge and open data. Choose “Examine” to read each one.', ar: 'تغطي هذه القاعة الفترة من 2006 إلى 2016. ثلاثة معروضات: الهاتف اللمسي، والمعرفة الحرة، والبيانات المفتوحة. اختر «تفحّص» لقراءة كل منها.' },
      exhibits: [
        { year: 2007, title: { fr: 'Le smartphone tactile', en: 'The touchscreen phone', ar: 'الهاتف الذكي اللمسي' }, text: { fr: 'Un écran, plus de clavier : Internet tient dans la main et change nos façons de communiquer.', en: 'One screen, no keyboard: the Internet fits in a hand and changes how we communicate.', ar: 'شاشة بلا لوحة مفاتيح: صار الإنترنت في اليد وتغيّرت طرق تواصلنا.' } },
        { year: 2006, title: { fr: 'Le savoir libre', en: 'Free knowledge', ar: 'المعرفة الحرة' }, text: { fr: 'Des millions de bénévoles écrivent ensemble des encyclopédies et des cours ouverts à tous.', en: 'Millions of volunteers write encyclopedias and courses open to everyone.', ar: 'ملايين المتطوعين يكتبون معًا موسوعات ودروسًا مفتوحة للجميع.' } },
        { year: 2010, title: { fr: 'Les données ouvertes', en: 'Open data', ar: 'البيانات المفتوحة' }, text: { fr: 'Les villes publient leurs données (horaires, qualité de l’air) : chacun peut créer des services utiles.', en: 'Cities publish their data (timetables, air quality): anyone can build useful services.', ar: 'تنشر المدن بياناتها (المواعيد، جودة الهواء): ويمكن للجميع بناء خدمات مفيدة.' } },
      ],
    },
    {
      id: 'ia', era: '2016 – 2030', hue: 262,
      title: { fr: 'L’IA compagne', en: 'The Companion AI', ar: 'الذكاء الاصطناعي الرفيق' },
      lead: { fr: 'Des machines qui comprennent nos langues, la science… et apprennent à aider.', en: 'Machines that understand our languages, science… and learn to help.', ar: 'آلات تفهم لغاتنا والعلوم… وتتعلّم كيف تساعد.' },
      intro: { fr: 'Salle de l’IA compagne : l’époque où les machines apprennent à comprendre nos langues.', en: 'The Companion AI room: the era when machines learn to understand our languages.', ar: 'قاعة الذكاء الاصطناعي الرفيق: زمن تعلّمت فيه الآلات فهم لغاتنا.' },
      fact: { fr: 'Petit secret : je descends un peu de ces IA… en beaucoup plus petite.', en: 'Little secret: I’m a distant descendant of these AIs… only much smaller.', ar: 'سرّ صغير: أنا من أحفاد هذه الأنظمة… لكن بحجم أصغر بكثير.' },
      explain: { fr: 'De 2016 à 2030 : traduction instantanée, protéines dévoilées, outils pour tous. Chaque objet montre une aide concrète apportée aux humains.', en: 'From 2016 to 2030: instant translation, proteins revealed, tools for everyone. Each object shows real help given to people.', ar: 'من 2016 إلى 2030: الترجمة الفورية، وكشف البروتينات، وأدوات للجميع. كل معروض يُظهر مساعدة حقيقية للبشر.' },
      exhibits: [
        { year: 2016, title: { fr: 'La traduction instantanée', en: 'Instant translation', ar: 'الترجمة الفورية' }, text: { fr: 'Parler à quelqu’un sans partager sa langue devient possible, en direct.', en: 'Talking to someone without sharing a language becomes possible, live.', ar: 'صار ممكنًا التحدث مع شخص لا تعرف لغته، مباشرة.' } },
        { year: 2020, title: { fr: 'Les protéines dévoilées', en: 'Proteins revealed', ar: 'كشف البروتينات' }, text: { fr: 'Prédire la forme des protéines accélère la recherche de nouveaux médicaments.', en: 'Predicting protein shapes speeds up the search for new medicines.', ar: 'التنبؤ بأشكال البروتينات يسرّع البحث عن أدوية جديدة.' } },
        { year: 2024, title: { fr: 'Des outils pour tous', en: 'Tools for everyone', ar: 'أدوات للجميع' }, text: { fr: 'Description d’images, sous-titres automatiques : le numérique s’ouvre aux personnes handicapées.', en: 'Image descriptions, automatic captions: digital life opens up to disabled people.', ar: 'وصف الصور والترجمة التلقائية: صار العالم الرقمي متاحًا لذوي الإعاقة.' } },
      ],
    },
    {
      id: 'climat', era: '2025 – 2040', hue: 152,
      title: { fr: 'Le climat réparé', en: 'Climate Repaired', ar: 'المناخ المُصلَح' },
      lead: { fr: 'Le grand chantier du siècle : produire propre, réparer, protéger.', en: 'The great project of the century: clean energy, repair, protect.', ar: 'ورشة القرن الكبرى: طاقة نظيفة، وإصلاح، وحماية.' },
      intro: { fr: 'Salle du climat réparé : la décennie où l’humanité a changé d’énergie.', en: 'The Climate Repaired room: the decade humanity switched energy.', ar: 'قاعة المناخ المُصلَح: العقد الذي غيّرت فيه البشرية مصادر طاقتها.' },
      fact: { fr: 'En 2046, on raconte que le solaire a dépassé le charbon plus vite que tous les experts ne l’avaient prévu.', en: 'In 2046, people say solar overtook coal faster than any expert predicted.', ar: 'في 2046 يُروى أن الطاقة الشمسية تجاوزت الفحم أسرع مما توقّع كل الخبراء.' },
      explain: { fr: 'De 2025 à 2040 : solaire partout, villes-forêts, océan sous veille. Ici, chaque objet est une solution, pas une promesse.', en: 'From 2025 to 2040: solar everywhere, forest cities, watched oceans. Here every object is a solution, not a promise.', ar: 'من 2025 إلى 2040: الطاقة الشمسية في كل مكان، ومدن الغابات، ومراقبة المحيطات. كل معروض هنا حلّ لا وعد.' },
      exhibits: [
        { year: 2025, title: { fr: 'Le solaire partout', en: 'Solar everywhere', ar: 'الشمس في كل مكان' }, text: { fr: 'Les panneaux deviennent l’électricité la moins chère : toits, parkings et déserts produisent.', en: 'Panels become the cheapest electricity: roofs, car parks and deserts all produce.', ar: 'صارت الألواح أرخص مصدر للكهرباء: الأسطح والمواقف والصحارى كلها تنتج.' } },
        { year: 2032, title: { fr: 'Les villes-forêts', en: 'Forest cities', ar: 'مدن الغابات' }, text: { fr: 'Rues plantées et toits verts : les villes gagnent plusieurs degrés de fraîcheur l’été.', en: 'Planted streets and green roofs: cities grow several degrees cooler in summer.', ar: 'شوارع مشجّرة وأسطح خضراء: تنخفض حرارة المدن عدة درجات صيفًا.' } },
        { year: 2038, title: { fr: 'L’océan sous veille', en: 'The watched ocean', ar: 'المحيط تحت المراقبة' }, text: { fr: 'Des balises suivent la santé des océans en temps réel et donnent l’alerte.', en: 'Buoys track ocean health in real time and raise the alarm.', ar: 'عوّامات تتابع صحة المحيطات لحظيًا وتطلق الإنذار.' } },
      ],
    },
    {
      id: 'mars', era: '2030 – 2046', hue: 18,
      title: { fr: 'Cap sur Mars', en: 'Bound for Mars', ar: 'نحو المريخ' },
      lead: { fr: 'Regarder plus loin : la Lune habitée, Mars en vue.', en: 'Looking further: a lived-in Moon, Mars in sight.', ar: 'النظر أبعد: قمر مأهول، والمريخ في الأفق.' },
      intro: { fr: 'Salle Cap sur Mars : la plus proche de chez moi. Regarde bien, un code s’y cache.', en: 'The Bound for Mars room: the closest to home for me. Look carefully, a code is hidden here.', ar: 'قاعة نحو المريخ: الأقرب إلى زمني. انظر جيدًا، هناك رمز مخبّأ هنا.' },
      fact: { fr: 'Depuis 2046, je confirme : la base lunaire a une vraie boîte aux lettres.', en: 'From 2046, I can confirm: the Moon base has a real letterbox.', ar: 'من 2046 أؤكد لك: للقاعدة القمرية صندوق بريد حقيقي.' },
      explain: { fr: 'De 2030 à 2046 : télescopes géants, base lunaire et plaque de la capsule. Le code gravé sur la plaque ouvre la mission « Capsule temporelle ».', en: 'From 2030 to 2046: giant telescopes, Moon base and the capsule plaque. The code engraved on the plaque unlocks the “Time capsule” mission.', ar: 'من 2030 إلى 2046: التلسكوبات العملاقة، والقاعدة القمرية، ولوحة الكبسولة. الرمز المحفور على اللوحة يفتح مهمة «كبسولة الزمن».' },
      exhibits: [
        { year: 2031, title: { fr: 'Les télescopes géants', en: 'Giant telescopes', ar: 'التلسكوبات العملاقة' }, text: { fr: 'Des miroirs immenses observent les premières galaxies et l’air d’autres mondes.', en: 'Huge mirrors observe the first galaxies and the air of other worlds.', ar: 'مرايا هائلة ترصد أولى المجرات وأجواء عوالم أخرى.' } },
        { year: 2036, title: { fr: 'La base lunaire', en: 'The Moon base', ar: 'القاعدة القمرية' }, text: { fr: 'Une équipe internationale vit sur la Lune et prépare le voyage vers Mars.', en: 'An international crew lives on the Moon and prepares the journey to Mars.', ar: 'فريق دولي يعيش على القمر ويستعد للرحلة إلى المريخ.' } },
        { year: 2046, title: { fr: 'La plaque de la capsule', en: 'The capsule plaque', ar: 'لوحة الكبسولة' }, text: { fr: 'Gravé dans le métal : « Pour ceux de 2046 ». Code d’accès : ORBIT-46', en: 'Engraved in metal: “For the people of 2046”. Access code: ORBIT-46', ar: 'محفور في المعدن: «إلى أهل 2046». رمز الدخول: ORBIT-46' } },
      ],
    },
  ];

  const PAGES = {
    map: {
      title: { fr: 'Plan du musée', en: 'Museum map', ar: 'خريطة المتحف' },
      lead: { fr: 'Quatre salles sur la ligne du temps, de 2006 à 2046. Une mission vous attend au bout.', en: 'Four rooms along the timeline, from 2006 to 2046. A mission awaits at the end.', ar: 'أربع قاعات على خط الزمن، من 2006 إلى 2046. ومهمة تنتظرك في النهاية.' },
      intro: { fr: 'Voici le plan : quatre salles, de 2006 à 2046. Commence où tu veux.', en: 'Here’s the map: four rooms, from 2006 to 2046. Start wherever you like.', ar: 'هذه الخريطة: أربع قاعات من 2006 إلى 2046. ابدأ من حيث شئت.' },
      explain: { fr: 'Le plan suit le temps : chaque station est une salle. Une coche marque les salles visitées. La mission « Capsule temporelle » t’attend après la dernière.', en: 'The map follows time: each station is a room. A tick marks visited rooms. The “Time capsule” mission waits after the last one.', ar: 'الخريطة تتبع الزمن: كل محطة قاعة. علامة ✓ تميّز القاعات التي زرتها. ومهمة «كبسولة الزمن» تنتظرك بعد الأخيرة.' },
    },
    mission: {
      title: { fr: 'Mission : capsule temporelle', en: 'Mission: time capsule', ar: 'المهمة: كبسولة الزمن' },
      lead: { fr: 'Scellez un message pour le futur. Il sera ouvert l’année de votre choix.', en: 'Seal a message for the future. It will be opened in the year you choose.', ar: 'اختم رسالة للمستقبل. ستُفتح في السنة التي تختارها.' },
      intro: { fr: 'Une vraie mission : scelle une capsule pour le futur. Il te faudra le code caché dans la salle « Cap sur Mars ».', en: 'A real mission: seal a capsule for the future. You’ll need the code hidden in the “Bound for Mars” room.', ar: 'مهمة حقيقية: اختم كبسولة للمستقبل. ستحتاج الرمز المخبّأ في قاعة «نحو المريخ».' },
      explain: { fr: 'Trois champs : l’année d’ouverture (2027 à 2046), un message d’au moins 20 caractères et le code d’accès. Si quelque chose cloche, je te montre le champ concerné.', en: 'Three fields: the opening year (2027 to 2046), a message of at least 20 characters and the access code. If something’s wrong, I’ll show you the field.', ar: 'ثلاثة حقول: سنة الفتح (2027 إلى 2046)، ورسالة من 20 حرفًا على الأقل، ورمز الدخول. إن كان هناك خطأ سأريك الحقل المعني.' },
      year: { fr: 'Année d’ouverture', en: 'Opening year', ar: 'سنة الفتح' },
      yearHelp: { fr: 'Entre 2027 et 2046.', en: 'Between 2027 and 2046.', ar: 'بين 2027 و2046.' },
      msg: { fr: 'Message pour le futur', en: 'Message for the future', ar: 'رسالة إلى المستقبل' },
      msgHelp: { fr: 'Au moins 20 caractères.', en: 'At least 20 characters.', ar: '20 حرفًا على الأقل.' },
      code: { fr: 'Code d’accès', en: 'Access code', ar: 'رمز الدخول' },
      codeHelp: { fr: 'Format : 5 lettres, un tiret, 2 chiffres. Il est caché dans le musée.', en: 'Format: 5 letters, a dash, 2 digits. It’s hidden in the museum.', ar: 'الصيغة: 5 أحرف، شرطة، رقمان. إنه مخبّأ في المتحف.' },
      codeHint: { fr: 'Ce n’est pas le bon code : il est gravé sur la plaque de la salle « Cap sur Mars ».', en: 'That’s not the right code: it’s engraved on the plaque in the “Bound for Mars” room.', ar: 'ليس هذا الرمز الصحيح: إنه محفور على اللوحة في قاعة «نحو المريخ».' },
      submit: { fr: 'Sceller la capsule', en: 'Seal the capsule', ar: 'اختم الكبسولة' },
      err: {
        required: { fr: 'Ce champ est obligatoire.', en: 'This field is required.', ar: 'هذا الحقل إلزامي.' },
        out_of_range: { fr: 'Choisissez une année entre 2027 et 2046.', en: 'Choose a year between 2027 and 2046.', ar: 'اختر سنة بين 2027 و2046.' },
        too_short: { fr: 'Le message doit faire au moins 20 caractères.', en: 'The message must be at least 20 characters.', ar: 'يجب أن تتكون الرسالة من 20 حرفًا على الأقل.' },
        pattern: { fr: 'Format attendu : ABCDE-12.', en: 'Expected format: ABCDE-12.', ar: 'الصيغة المطلوبة: ABCDE-12.' },
        mismatch: { fr: 'Code incorrect.', en: 'Wrong code.', ar: 'رمز غير صحيح.' },
      },
      done: { fr: 'Capsule scellée !', en: 'Capsule sealed!', ar: 'تم ختم الكبسولة!' },
      doneText: { fr: 'Elle s’ouvrira en {y}. Votre message voyage désormais dans le temps.', en: 'It will open in {y}. Your message is now travelling through time.', ar: 'ستُفتح في {y}. رسالتك تسافر الآن عبر الزمن.' },
      again: { fr: 'Sceller une autre capsule', en: 'Seal another capsule', ar: 'اختم كبسولة أخرى' },
      taskTitle: { fr: 'Capsule temporelle', en: 'Time capsule', ar: 'كبسولة الزمن' },
    },
    settings: {
      title: { fr: 'Réglages d’AÏRA', en: 'AÏRA settings', ar: 'إعدادات آيرا' },
      lead: { fr: 'Vous décidez comment AÏRA se comporte. Tout est mémorisé sur cet appareil.', en: 'You decide how AÏRA behaves. Everything is saved on this device.', ar: 'أنت تقرر كيف تتصرف آيرا. كل شيء يُحفظ على هذا الجهاز.' },
      intro: { fr: 'Ici, c’est toi qui décides comment je me comporte.', en: 'Here, you decide how I behave.', ar: 'هنا تقرر أنت كيف أتصرف.' },
      explain: { fr: 'Silence coupe tous mes messages automatiques. La présence règle combien je parle. La personnalité ne change que mes mots. Tout est mémorisé sur cet appareil.', en: 'Silence stops all my automatic messages. Presence sets how much I talk. Personality only changes my words. Everything is saved on this device.', ar: 'الصمت يوقف كل رسائلي التلقائية. الحضور يحدد كم أتكلم. الشخصية تغيّر كلماتي فقط. كل شيء محفوظ على هذا الجهاز.' },
      muted: { fr: 'Silence (aucun message automatique)', en: 'Silence (no automatic messages)', ar: 'صمت (لا رسائل تلقائية)' },
      min: { fr: 'AÏRA réduite', en: 'AÏRA minimized', ar: 'آيرا مصغّرة' },
      level: { fr: 'Présence', en: 'Presence', ar: 'الحضور' },
      levels: [
        { n: { fr: 'Discrète', en: 'Reserved', ar: 'متحفّظة' }, d: { fr: 'Parle seulement en cas d’erreur, de réussite ou si vous demandez.', en: 'Speaks only on errors, successes or when asked.', ar: 'تتكلم فقط عند الخطأ أو النجاح أو عند الطلب.' } },
        { n: { fr: 'Équilibrée', en: 'Balanced', ar: 'متوازنة' }, d: { fr: 'Accueil dans chaque lieu, suggestion après 45 s d’inactivité, étape suivante.', en: 'Welcome in each place, a hint after 45 s idle, next step.', ar: 'ترحيب في كل مكان، واقتراح بعد 45 ثانية خمول، والخطوة التالية.' } },
        { n: { fr: 'Bavarde', en: 'Chatty', ar: 'ثرثارة' }, d: { fr: 'En plus : anecdotes, réaction à chaque objet, suggestion après 25 s.', en: 'Plus: fun facts, a reaction to each object, a hint after 25 s.', ar: 'إضافة إلى ذلك: معلومات طريفة، وتعليق على كل معروض، واقتراح بعد 25 ثانية.' } },
      ],
      persona: { fr: 'Personnalité (change seulement les mots)', en: 'Personality (words only)', ar: 'الشخصية (تغيّر الكلمات فقط)' },
      personas: { gentle: { fr: 'Compagne douce', en: 'Gentle companion', ar: 'رفيقة لطيفة' }, explorer: { fr: 'Exploratrice curieuse', en: 'Curious explorer', ar: 'مستكشفة فضولية' }, playful: { fr: 'Fée espiègle', en: 'Playful fairy', ar: 'جنية مرحة' } },
      clippy: { fr: 'Mode Clippy (pour rire, Échap pour l’arrêter)', en: 'Clippy mode (for fun, Esc to stop)', ar: 'وضع Clippy (للمرح، Échap لإيقافه)' },
      clippyNote: { fr: 'Indisponible pendant le silence : le silence passe avant.', en: 'Unavailable while silenced: silence comes first.', ar: 'غير متاح أثناء الصمت: الصمت أولًا.' },
      lang: { fr: 'Langue', en: 'Language', ar: 'اللغة' },
      replay: { fr: 'Revoir le premier contact', en: 'Replay the first encounter', ar: 'أعد مشهد اللقاء الأول' },
      forget: { fr: 'Effacer la mémoire de visite', en: 'Clear the visit memory', ar: 'امسح ذاكرة الزيارة' },
      memory: { fr: 'Ce dont AÏRA se souvient (cette session uniquement, rien de personnel)', en: 'What AÏRA remembers (this session only, nothing personal)', ar: 'ما تتذكره آيرا (لهذه الجلسة فقط، لا شيء شخصي)' },
      mPlace: { fr: 'Lieu actuel', en: 'Current place', ar: 'المكان الحالي' },
      mPrev: { fr: 'Lieu précédent', en: 'Previous place', ar: 'المكان السابق' },
      mRooms: { fr: 'Salles visitées', en: 'Rooms visited', ar: 'القاعات المزورة' },
      mEx: { fr: 'Objets découverts', en: 'Objects discovered', ar: 'المعروضات المكتشفة' },
      mTasks: { fr: 'Missions accomplies', en: 'Missions completed', ar: 'المهام المنجزة' },
      mExpl: { fr: 'Explications données', en: 'Explanations given', ar: 'الشروح المقدّمة' },
      none: { fr: 'aucun', en: 'none', ar: 'لا شيء' },
    },
    end: {
      title: { fr: 'Fin de la visite', en: 'End of the visit', ar: 'نهاية الزيارة' },
      lead: { fr: 'Merci d’avoir traversé quarante ans d’histoire.', en: 'Thank you for crossing forty years of history.', ar: 'شكرًا لعبورك أربعين عامًا من التاريخ.' },
      sum: { fr: '{r} salle(s) sur 4 · {e} objet(s) sur 12 · {t} mission(s)', en: '{r} of 4 rooms · {e} of 12 objects · {t} mission(s)', ar: '{r} من 4 قاعات · {e} من 12 معروضًا · {t} مهمة' },
      restart: { fr: 'Reprendre la visite', en: 'Resume the visit', ar: 'استأنف الزيارة' },
    },
  };

  const CODE = 'ORBIT-46';
  let lang = 'fr', current = null;
  const tr = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.fr));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const roomById = (id) => ROOMS.find((r) => r.id === id);
  const exId = (r, i) => `${r.id}-${i + 1}`;

  /* ---------- Configuration d'AÏRA : la démo lui décrit ses lieux ---------- */
  function airaConfig() {
    const places = {};
    ROOMS.forEach((r) => {
      places[r.id] = {
        title: r.title, intro: r.intro, fact: r.fact, explain: r.explain, link: '#nav-' + r.id,
        exhibits: r.exhibits.map((e, i) => ({ id: exId(r, i), title: e.title, sel: '#ex-' + exId(r, i) })),
      };
    });
    ['map', 'mission', 'settings'].forEach((k) => {
      places[k] = { title: PAGES[k].title, intro: PAGES[k].intro, explain: PAGES[k].explain, link: '#nav-' + k };
    });
    places.end = { title: PAGES.end.title, link: '#nav-end' };
    return {
      greet: false, places, order: ROOMS.map((r) => r.id), end: '#nav-end',
      tasks: { capsule: { title: PAGES.mission.taskTitle, place: 'mission', sel: '#cap-year', link: '#nav-mission' } },
    };
  }

  /* ---------- Navigation ---------- */
  function renderNav() {
    const items = [['map', UI.map]].concat(ROOMS.map((r) => [r.id, r.title]), [['mission', UI.mission], ['settings', UI.settings], ['end', UI.end]]);
    $('#nav').innerHTML = items.map(([id, label]) => {
      const href = roomById(id) ? '#/room/' + id : '#/' + id;
      return `<li><a id="nav-${id}" href="${href}" class="nav-${id}">${esc(tr(label))}</a></li>`;
    }).join('');
    markNav();
  }
  function markNav() {
    const j = window.Aira ? Aira.journey : { visited: [] };
    $$('#nav a').forEach((a) => {
      const id = a.id.slice(4);
      if (id === current) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      a.classList.toggle('is-visited', j.visited.indexOf(id) >= 0);
    });
  }

  /* ---------- Vues ---------- */
  function viewMap() {
    const j = Aira.journey;
    return `<div class="page-head"><h1 tabindex="-1">${esc(tr(PAGES.map.title))}</h1><p class="lead">${esc(tr(PAGES.map.lead))}</p></div>
      <ol class="timeline">
        ${ROOMS.map((r, i) => {
          const v = j.visited.indexOf(r.id) >= 0;
          return `<li class="station" style="--h:${r.hue}">
            <a class="station-card" href="#/room/${r.id}">
              <span class="station-era">${r.era}</span>
              <span class="station-title">${esc(tr(UI.room))} ${i + 1} · ${esc(tr(r.title))}</span>
              <span class="station-lead">${esc(tr(r.lead))}</span>
              ${v ? `<span class="station-done">✓ ${esc(tr(UI.visited))}</span>` : ''}
            </a></li>`;
        }).join('')}
        <li class="station station-mission"><a class="station-card" href="#/mission">
          <span class="station-era">2046</span><span class="station-title">${esc(tr(PAGES.mission.title))}</span>
          <span class="station-lead">${esc(tr(PAGES.mission.lead))}</span>
          ${j.tasks.indexOf('capsule') >= 0 ? '<span class="station-done">✓</span>' : ''}</a></li>
      </ol>`;
  }

  function viewRoom(r) {
    const j = Aira.journey;
    return `<div class="page-head room-head" style="--h:${r.hue}"><p class="era">${r.era}</p><h1 tabindex="-1">${esc(tr(r.title))}</h1><p class="lead">${esc(tr(r.lead))}</p></div>
      <ul class="exhibits">
        ${r.exhibits.map((e, i) => {
          const id = exId(r, i), seen = j.exhibits.indexOf(id) >= 0;
          return `<li class="exhibit${seen ? ' is-seen' : ''}" style="--h:${r.hue}">
            <div class="ex-art" aria-hidden="true"><span>${e.year}</span></div>
            <h2>${esc(tr(e.title))}</h2>
            ${seen ? `<p class="ex-seen">✓ ${esc(tr(UI.discovered))}</p>` : ''}
            <button type="button" class="btn btn-ghost" id="ex-${id}" data-ex="${id}" aria-expanded="false" aria-controls="exd-${id}">${esc(tr(UI.examine))}</button>
            <p class="ex-text" id="exd-${id}" hidden>${esc(tr(e.text))}</p>
          </li>`;
        }).join('')}
      </ul>`;
  }

  function viewMission() {
    const P = PAGES.mission, sealed = sessionStorage.getItem('demo:sealed');
    const head = `<div class="page-head"><h1 tabindex="-1">${esc(tr(P.title))}</h1><p class="lead">${esc(tr(P.lead))}</p></div>`;
    if (sealed) {
      return head + `<div class="sealed" role="status"><div class="sealed-orb" aria-hidden="true"></div><h2>${esc(tr(P.done))}</h2>
        <p>${esc(tr(P.doneText).replace('{y}', sealed))}</p><button type="button" class="btn btn-ghost" id="cap-again">${esc(tr(P.again))}</button></div>`;
    }
    const field = (id, label, help, input) => `<div class="field"><label for="${id}">${esc(tr(label))}</label>${input}
      <p class="help" id="${id}-help">${esc(tr(help))}</p><p class="err" id="${id}-err" hidden></p></div>`;
    return head + `<form id="capsule" class="capsule" novalidate>
      ${field('cap-year', P.year, P.yearHelp, '<input id="cap-year" name="year" type="number" inputmode="numeric" min="2027" max="2046" step="1" required aria-describedby="cap-year-help cap-year-err">')}
      ${field('cap-msg', P.msg, P.msgHelp, '<textarea id="cap-msg" name="msg" rows="3" minlength="20" required aria-describedby="cap-msg-help cap-msg-err"></textarea>')}
      ${field('cap-code', P.code, P.codeHelp, '<input id="cap-code" name="code" type="text" autocomplete="off" spellcheck="false" pattern="[A-Za-z]{5}-[0-9]{2}" required aria-describedby="cap-code-help cap-code-err">')}
      <button type="submit" class="btn btn-main">${esc(tr(P.submit))}</button>
    </form>`;
  }

  function viewSettings() {
    const S = PAGES.settings, p = Aira.prefs;
    return `<div class="page-head"><h1 tabindex="-1">${esc(tr(S.title))}</h1><p class="lead">${esc(tr(S.lead))}</p></div>
      <div class="settings">
        <section class="card" aria-labelledby="s-ctrl">
          <h2 id="s-ctrl" class="sr-only">${esc(tr(S.title))}</h2>
          <label class="switch"><input type="checkbox" role="switch" id="set-muted"${p.muted ? ' checked' : ''}><span>${esc(tr(S.muted))}</span></label>
          <label class="switch"><input type="checkbox" role="switch" id="set-min"${p.min ? ' checked' : ''}><span>${esc(tr(S.min))}</span></label>
          <label class="switch"><input type="checkbox" role="switch" id="set-clippy"${p.clippy ? ' checked' : ''}${p.muted ? ' disabled aria-describedby="clip-note"' : ''}><span>${esc(tr(S.clippy))}</span></label>
          ${p.muted ? `<p class="note" id="clip-note">${esc(tr(S.clippyNote))}</p>` : ''}
          <fieldset class="radios"><legend>${esc(tr(S.level))}</legend>
            ${S.levels.map((l, i) => `<label class="radio"><input type="radio" name="set-level" value="${i}"${p.level === i ? ' checked' : ''}><span><b>${esc(tr(l.n))}</b><small>${esc(tr(l.d))}</small></span></label>`).join('')}
          </fieldset>
          <fieldset class="radios radios-row"><legend>${esc(tr(S.persona))}</legend>
            ${Object.keys(S.personas).map((k) => `<label class="radio"><input type="radio" name="set-persona" value="${k}"${p.persona === k ? ' checked' : ''}><span><b>${esc(tr(S.personas[k]))}</b></span></label>`).join('')}
          </fieldset>
          <label class="select"><span>${esc(tr(S.lang))}</span><select id="set-lang"><option value="fr" lang="fr">Français</option><option value="en" lang="en">English</option><option value="ar" lang="ar">العربية</option></select></label>
          <div class="row"><button type="button" class="btn btn-ghost" id="set-replay">${esc(tr(S.replay))}</button><button type="button" class="btn btn-ghost" id="set-forget">${esc(tr(S.forget))}</button></div>
        </section>
        <section class="card memory" aria-labelledby="s-mem"><h2 id="s-mem">${esc(tr(S.memory))}</h2><dl id="memory"></dl></section>
      </div>`;
  }

  const placeName = (id) => { if (!id) return null; const r = roomById(id); return tr(r ? r.title : (PAGES[id] || {}).title) || id; };
  function renderMemory() {
    const dl = $('#memory');
    if (!dl) return;
    const S = PAGES.settings, j = Aira.journey, none = tr(S.none);
    const list = (a, f) => (a.length ? a.map(f).join(', ') : none);
    const exName = (id) => { const [rid, n] = id.split('-'); const r = roomById(rid); return r ? tr(r.exhibits[n - 1].title) : id; };
    const rows = [
      [S.mPlace, placeName(j.place) || none], [S.mPrev, placeName(j.prev) || none],
      [S.mRooms, list(j.visited, placeName)], [S.mEx, list(j.exhibits, exName)],
      [S.mTasks, list(j.tasks, () => tr(PAGES.mission.taskTitle))], [S.mExpl, list(j.explained, placeName)],
    ];
    dl.innerHTML = rows.map(([k, v]) => `<div><dt>${esc(tr(k))}</dt><dd>${esc(v)}</dd></div>`).join('');
  }

  function viewEnd() {
    const E = PAGES.end, j = Aira.journey;
    const sum = tr(E.sum).replace('{r}', j.visited.length).replace('{e}', j.exhibits.length).replace('{t}', j.tasks.length);
    return `<div class="page-head end"><div class="end-orb" aria-hidden="true"></div><h1 tabindex="-1">${esc(tr(E.title))}</h1><p class="lead">${esc(tr(E.lead))}</p>
      <p class="summary">${esc(sum)}</p><a class="btn btn-main" href="#/map">${esc(tr(E.restart))}</a></div>`;
  }

  /* ---------- Routage + événements AÏRA ---------- */
  function parse() {
    const m = location.hash.match(/^#\/(room\/)?([a-z]+)/);
    if (!m) return { id: 'map' };
    if (m[1]) return roomById(m[2]) ? { id: m[2], room: true } : { id: 'map' };
    return PAGES[m[2]] ? { id: m[2] } : { id: 'map' };
  }

  function render(focus) {
    const r = parse(), v = $('#view');
    const keep = current === 'mission' && r.id === 'mission' ? formValues() : null;
    current = r.id;
    const room = r.room && roomById(r.id);
    v.innerHTML = room ? viewRoom(room) : r.id === 'mission' ? viewMission() : r.id === 'settings' ? viewSettings() : r.id === 'end' ? viewEnd() : viewMap();
    v.dataset.view = room ? 'room' : r.id;
    if (keep) restoreForm(keep);
    if (r.id === 'settings') { $('#set-lang').value = lang; renderMemory(); }
    document.title = (room ? tr(room.title) : tr(PAGES[r.id].title)) + ' · Museum 2046';
    markNav();
    if (focus) { const h = $('h1', v); if (h) h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    return r;
  }

  function go() {
    if (!entered()) return;
    const r = render(true);
    // Événements réels transmis à AÏRA :
    if (r.room) Aira.notify('room_entered', { room: r.id });
    else Aira.notify('page_changed', { page: r.id });
    if (r.id === 'end') Aira.notify('visit_ended');
    markNav();
  }

  /* ---------- Objets à examiner ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ex]');
    if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    const d = document.getElementById('exd-' + b.dataset.ex);
    b.setAttribute('aria-expanded', String(open));
    b.textContent = tr(open ? UI.close : UI.examine);
    d.hidden = !open;
    if (open) {
      const li = b.closest('.exhibit');
      li.classList.add('is-open');
      Aira.notify('exhibit_viewed', { id: b.dataset.ex });
      if (!li.classList.contains('is-seen')) {
        li.classList.add('is-seen');
        b.insertAdjacentHTML('beforebegin', `<p class="ex-seen">✓ ${esc(tr(UI.discovered))}</p>`);
      }
    } else b.closest('.exhibit').classList.remove('is-open');
  });

  /* ---------- Mission : vraie validation, vrai succès, vraie erreur ---------- */
  function formValues() { const f = $('#capsule'); return f ? { y: f.year.value, m: f.msg.value, c: f.code.value } : null; }
  function restoreForm(k) { const f = $('#capsule'); if (f) { f.year.value = k.y; f.msg.value = k.m; f.code.value = k.c; } }

  function check(f) {
    const P = PAGES.mission;
    const y = f.year.value.trim(), m = f.msg.value.trim(), c = f.code.value.trim().toUpperCase();
    if (!y) return { el: f.year, reason: 'required', label: P.year };
    const n = Number(y);
    if (!Number.isInteger(n) || n < 2027 || n > 2046) return { el: f.year, reason: 'out_of_range', label: P.year, min: 2027, max: 2046 };
    if (!m) return { el: f.msg, reason: 'required', label: P.msg };
    if (m.length < 20) return { el: f.msg, reason: 'too_short', label: P.msg, min: 20, length: m.length };
    if (!c) return { el: f.code, reason: 'required', label: P.code };
    if (!/^[A-Z]{5}-\d{2}$/.test(c)) return { el: f.code, reason: 'pattern', label: P.code, example: 'ABCDE-12' };
    if (c !== CODE) return { el: f.code, reason: 'mismatch', label: P.code, message: P.codeHint };
    return null;
  }

  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.id !== 'capsule') return;
    e.preventDefault();
    $$('.err', f).forEach((x) => { x.hidden = true; x.textContent = ''; });
    $$('[aria-invalid]', f).forEach((x) => x.removeAttribute('aria-invalid'));
    const bad = check(f);
    if (bad) {
      const err = $('#' + bad.el.id + '-err');
      err.textContent = bad.reason === 'mismatch' ? tr(PAGES.mission.codeHint) : tr(PAGES.mission.err[bad.reason]);
      err.hidden = false;
      bad.el.setAttribute('aria-invalid', 'true');
      bad.el.focus();
      Aira.notify('action_failed', {
        field: '#' + bad.el.id, reason: bad.reason, label: bad.label,
        min: bad.min, max: bad.max, length: bad.length, example: bad.example, message: bad.message,
      });
      return;
    }
    sessionStorage.setItem('demo:sealed', f.year.value.trim());
    render(false);
    $('.sealed h2').setAttribute('tabindex', '-1');
    $('.sealed h2').focus();
    Aira.notify('task_completed', { task: 'capsule' });
  });
  document.addEventListener('input', (e) => {
    if (e.target.closest && e.target.closest('#capsule') && e.target.getAttribute('aria-invalid')) {
      e.target.removeAttribute('aria-invalid');
      const err = $('#' + e.target.id + '-err'); if (err) err.hidden = true;
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target.id === 'cap-again') { sessionStorage.removeItem('demo:sealed'); render(false); $('#cap-year').focus(); }
  });

  /* ---------- Panneau de réglages : branché sur la vraie API d'AÏRA ---------- */
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'set-muted') Aira.mute(t.checked);
    else if (t.id === 'set-min') Aira.minimize(t.checked);
    else if (t.id === 'set-clippy') Aira.clippy(t.checked);
    else if (t.name === 'set-level') Aira.setLevel(+t.value);
    else if (t.name === 'set-persona') Aira.setPersona(t.value);
    else if (t.id === 'set-lang') Aira.setLang(t.value);
  });
  document.addEventListener('click', (e) => {
    if (e.target.id === 'set-replay') { Aira.resetFirstVisit(); Aira.notify('first_visit', { force: true }); }
    if (e.target.id === 'set-forget') { Aira.resetJourney(); renderMemory(); markNav(); }
  });
  // Les réglages changés depuis le menu d'AÏRA se reflètent ici (et inversement).
  document.addEventListener('aira:prefs', (e) => {
    if (current === 'settings' && e.detail.key !== 'lang') {
      const a = document.activeElement && document.activeElement.id, n = document.activeElement && document.activeElement.name;
      render(false);
      const back = a ? document.getElementById(a) : n ? $(`[name="${n}"]:checked`) : null;
      if (back) back.focus({ preventScroll: true });
    }
  });
  setInterval(() => { if (current === 'settings') renderMemory(); }, 1500);

  /* ---------- Langue : la page suit AÏRA (menu, panneau, boutons) ---------- */
  function applyLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('[data-t]').forEach((n) => { n.textContent = tr(UI[n.dataset.t]); });
    $$('[data-t-label]').forEach((n) => n.setAttribute('aria-label', tr(UI[n.dataset.tLabel])));
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    renderNav();
    if (entered()) render(false);
  }
  document.addEventListener('aira:lang', (e) => applyLang(e.detail));
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) Aira.setLang(b.dataset.lang); });

  /* ---------- Arrivée : de 2026 à 2046 ---------- */
  const entered = () => sessionStorage.getItem('demo:entered') === '1';
  function enter() {
    sessionStorage.setItem('demo:entered', '1');
    document.body.classList.remove('arriving');
    $('#arrival').hidden = true;
    $('.top').hidden = false;
    $('#view').hidden = false;
    if (!location.hash || location.hash === '#') history.replaceState(null, '', '#/map');
    go();
  }
  function countYears() {
    const to = $('#arr-to');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { to.textContent = '2046'; return; }
    const t0 = performance.now(), dur = 2200;
    (function step(now) {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      to.textContent = String(2026 + Math.round(20 * e));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  window.addEventListener('hashchange', go);
  $('#enter').addEventListener('click', enter);

  Aira.init(airaConfig());
  if (entered()) {
    $('#arrival').hidden = true; $('.top').hidden = false; $('#view').hidden = false;
    go();
  } else {
    document.body.classList.add('arriving');
    countYears();
  }
})();
