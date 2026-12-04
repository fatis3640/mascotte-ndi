/* Démo Museum 2046 — contenu et navigation. AÏRA n'en dépend pas :
   la démo lui fournit ses lieux (Aira.init) et lui signale les événements (Aira.notify). */
(function () {
  'use strict';

  /* ---------- Contenu (fr / en / ar) ---------- */
  const UI = {
    skip: { fr: 'Aller au contenu', en: 'Skip to content', ar: 'انتقل إلى المحتوى' },
    langs: { fr: 'Langue', en: 'Language', ar: 'اللغة' },
    langName: { fr: 'Langue : Français', en: 'Language: English', ar: 'اللغة: العربية' },
    navLabel: { fr: 'Navigation du musée', en: 'Museum navigation', ar: 'تنقّل المتحف' },
    hall: { fr: 'Hall', en: 'Hall', ar: 'البهو' },
    settingsBtn: { fr: 'Réglages d’AÏRA', en: 'AÏRA settings', ar: 'إعدادات آيرا' },
    end: { fr: 'Sortie', en: 'Exit', ar: 'الخروج' },
    jury: { fr: 'Parcours jury', en: 'Jury tour', ar: 'مسار اللجنة' },
    visited: { fr: 'visitée', en: 'visited', ar: 'تمت زيارتها' },
    room: { fr: 'Salle', en: 'Room', ar: 'القاعة' },
    examine: { fr: 'Examiner', en: 'Examine', ar: 'تفحّص' },
    close: { fr: 'Refermer', en: 'Close', ar: 'أغلق' },
    discovered: { fr: 'Découvert', en: 'Discovered', ar: 'تم اكتشافه' },
    timeline: { fr: 'Ligne du temps du musée, 2006 à 2046', en: 'Museum timeline, 2006 to 2046', ar: 'خط زمن المتحف، من 2006 إلى 2046' },
    juryStars: (n) => ({ fr: `Parcours jury : ${n} élément(s) sur 5 vérifié(s)`, en: `Jury tour: ${n} of 5 verified`, ar: `مسار اللجنة: ${n} من 5 تم التحقق منها` }),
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
        { year: 2046, title: { fr: 'La plaque de la capsule', en: 'The capsule plaque', ar: 'لوحة الكبسولة' }, text: { fr: 'Gravé dans le métal : « Pour ceux de 2046 ». Code d’accès : ORBIT-46', en: 'Engraved in metal: “For the people of 2046”. Access code: ORBIT-46', ar: 'محفور في المعدن: «إلى أهل 2046». رمز الدخول: ORBIT-46' },
          note: { fr: 'ORBIT-46 ! Je retiens ce code pour ta capsule.', en: 'ORBIT-46! I’ll remember this code for your capsule.', ar: 'ORBIT-46! سأحفظ هذا الرمز لكبسولتك.' } },
      ],
    },
  ];

  const PAGES = {
    hall: {
      title: { fr: 'Votre mission : sceller une capsule pour 2046', en: 'Your mission: seal a capsule for 2046', ar: 'مهمتك: اختم كبسولة لعام 2046' },
      lead: { fr: 'Remplissez la capsule. Le code d’accès est caché dans l’une des salles. AÏRA observe et intervient au bon moment.', en: 'Fill in the capsule. The access code is hidden in one of the rooms. AÏRA watches and steps in at the right moment.', ar: 'املأ الكبسولة. رمز الدخول مخبّأ في إحدى القاعات. آيرا تراقب وتتدخل في اللحظة المناسبة.' },
      intro: { fr: 'Te voilà dans le hall. Essaie la mission directement : si quelque chose coince, je te montre où et pourquoi.', en: 'Here you are in the hall. Try the mission right away: if something goes wrong, I’ll show you where and why.', ar: 'ها أنت في البهو. جرّب المهمة مباشرة: إن تعثّر شيء سأريك أين ولماذا.' },
      explain: { fr: 'Le hall réunit la mission et le plan. La capsule demande une année, un message et un code caché dans une salle. Les quatre salles vont de 2006 à 2046.', en: 'The hall holds the mission and the map. The capsule needs a year, a message and a code hidden in a room. The four rooms span 2006 to 2046.', ar: 'يجمع البهو المهمة والخريطة. تحتاج الكبسولة سنة ورسالة ورمزًا مخبّأ في قاعة. القاعات الأربع تمتد من 2006 إلى 2046.' },
      rooms: { fr: 'Les salles', en: 'The rooms', ar: 'القاعات' },
      roomsHint: { fr: 'Le code est gravé quelque part ici.', en: 'The code is engraved somewhere in here.', ar: 'الرمز محفور في مكان ما هنا.' },
      year: { fr: 'Année d’ouverture', en: 'Opening year', ar: 'سنة الفتح' },
      yearHelp: { fr: 'Entre 2027 et 2046.', en: 'Between 2027 and 2046.', ar: 'بين 2027 و2046.' },
      msg: { fr: 'Message pour le futur', en: 'Message for the future', ar: 'رسالة إلى المستقبل' },
      msgHelp: { fr: 'Au moins 20 caractères.', en: 'At least 20 characters.', ar: '20 حرفًا على الأقل.' },
      code: { fr: 'Code d’accès', en: 'Access code', ar: 'رمز الدخول' },
      codeHelp: { fr: 'Format : 5 lettres, un tiret, 2 chiffres. Il est caché dans le musée.', en: 'Format: 5 letters, a dash, 2 digits. It’s hidden in the museum.', ar: 'الصيغة: 5 أحرف، شرطة، رقمان. إنه مخبّأ في المتحف.' },
      codeHint: { fr: 'Ce n’est pas le bon code : il est gravé sur la plaque de la salle « Cap sur Mars ».', en: 'That’s not the right code: it’s engraved on the plaque in the “Bound for Mars” room.', ar: 'ليس هذا الرمز الصحيح: إنه محفور على اللوحة في قاعة «نحو المريخ».' },
      submit: { fr: 'Sceller la capsule', en: 'Seal the capsule', ar: 'اختم الكبسولة' },
      next: { fr: 'Suivant', en: 'Next', ar: 'التالي' },
      prev: { fr: 'Précédent', en: 'Back', ar: 'السابق' },
      stepOf: (i, t) => ({ fr: `Étape ${i} sur 3 · ${t.fr}`, en: `Step ${i} of 3 · ${t.en}`, ar: `الخطوة ${i} من 3 · ${t.ar}` }),
      err: {
        required: { fr: 'Ce champ est obligatoire.', en: 'This field is required.', ar: 'هذا الحقل إلزامي.' },
        out_of_range: { fr: 'Choisissez une année entre 2027 et 2046.', en: 'Choose a year between 2027 and 2046.', ar: 'اختر سنة بين 2027 و2046.' },
        too_short: { fr: 'Le message doit faire au moins 20 caractères.', en: 'The message must be at least 20 characters.', ar: 'يجب أن تتكون الرسالة من 20 حرفًا على الأقل.' },
        pattern: { fr: 'Format attendu : ABCDE-12.', en: 'Expected format: ABCDE-12.', ar: 'الصيغة المطلوبة: ABCDE-12.' },
        mismatch: { fr: 'Code incorrect.', en: 'Wrong code.', ar: 'رمز غير صحيح.' },
      },
      // Corrections sûres proposées par AÏRA (appliquées seulement après un clic).
      fix: {
        yearL: (y) => ({ fr: `Mettre ${y}`, en: `Use ${y}`, ar: `اكتب ${y}` }),
        yearT: (y) => ({ fr: `Tu voulais sans doute ${y} ?`, en: `Did you mean ${y}?`, ar: `هل تقصد ${y}؟` }),
        fmtL: (c) => ({ fr: `Corriger en ${c}`, en: `Fix to ${c}`, ar: `صحّح إلى ${c}` }),
        fmtT: { fr: 'Seule la mise en forme cloche : je peux la corriger.', en: 'Only the formatting is off: I can fix it.', ar: 'المشكلة في الصيغة فقط: يمكنني تصحيحها.' },
        memL: (c) => ({ fr: `Remplir ${c}`, en: `Fill in ${c}`, ar: `املأ ${c}` }),
        memT: { fr: 'Je me souviens du code lu sur la plaque de « Cap sur Mars ».', en: 'I remember the code you read on the “Bound for Mars” plaque.', ar: 'أتذكر الرمز الذي قرأته على لوحة «نحو المريخ».' },
        goL: { fr: 'Aller à la plaque', en: 'Go to the plaque', ar: 'اذهب إلى اللوحة' },
        msgT: { fr: 'Ton message, je ne l’écris jamais à ta place.', en: 'Your message is yours: I never write it for you.', ar: 'رسالتك ملكك: لن أكتبها نيابة عنك أبدًا.' },
      },
      done: { fr: 'Capsule scellée !', en: 'Capsule sealed!', ar: 'تم ختم الكبسولة!' },
      doneText: { fr: 'Elle s’ouvrira en {y}. Votre message voyage désormais dans le temps.', en: 'It will open in {y}. Your message is now travelling through time.', ar: 'ستُفتح في {y}. رسالتك تسافر الآن عبر الزمن.' },
      again: { fr: 'Sceller une autre capsule', en: 'Seal another capsule', ar: 'اختم كبسولة أخرى' },
      backT: { fr: 'Retourne au hall pour sceller ta capsule.', en: 'Head back to the hall to seal your capsule.', ar: 'عُد إلى البهو لتختم كبسولتك.' },
      taskTitle: { fr: 'Capsule temporelle', en: 'Time capsule', ar: 'كبسولة الزمن' },
    },
    settings: {
      title: { fr: 'Réglages d’AÏRA', en: 'AÏRA settings', ar: 'إعدادات آيرا' },
      lead: { fr: 'Tout est mémorisé sur cet appareil.', en: 'Everything is saved on this device.', ar: 'كل شيء يُحفظ على هذا الجهاز.' },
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
      replay: { fr: 'Revoir le premier contact', en: 'Replay the first encounter', ar: 'أعد مشهد اللقاء الأول' },
      forget: { fr: 'Effacer la mémoire de visite', en: 'Clear the visit memory', ar: 'امسح ذاكرة الزيارة' },
      memory: { fr: 'Ce dont AÏRA se souvient (cette session, rien de personnel)', en: 'What AÏRA remembers (this session, nothing personal)', ar: 'ما تتذكره آيرا (هذه الجلسة، لا شيء شخصي)' },
      mPlace: { fr: 'Lieu actuel', en: 'Current place', ar: 'المكان الحالي' },
      mPrev: { fr: 'Lieu précédent', en: 'Previous place', ar: 'المكان السابق' },
      mRooms: { fr: 'Salles visitées', en: 'Rooms visited', ar: 'القاعات المزورة' },
      mEx: { fr: 'Objets découverts', en: 'Objects discovered', ar: 'المعروضات المكتشفة' },
      mTasks: { fr: 'Missions accomplies', en: 'Missions completed', ar: 'المهام المنجزة' },
      none: { fr: 'aucun', en: 'none', ar: 'لا شيء' },
    },
    end: {
      title: { fr: 'Fin de la visite', en: 'End of the visit', ar: 'نهاية الزيارة' },
      lead: { fr: 'Merci d’avoir traversé quarante ans d’histoire.', en: 'Thank you for crossing forty years of history.', ar: 'شكرًا لعبورك أربعين عامًا من التاريخ.' },
      sum: { fr: '{r} salle(s) sur 4 · {e} objet(s) sur 12 · {t} mission(s)', en: '{r} of 4 rooms · {e} of 12 objects · {t} mission(s)', ar: '{r} من 4 قاعات · {e} من 12 معروضًا · {t} مهمة' },
      restart: { fr: 'Reprendre la visite', en: 'Resume the visit', ar: 'استأنف الزيارة' },
    },
  };

  /* Parcours jury : chaque bouton lance le vrai scénario ; ✓ seulement quand la page l'a observé. */
  const JURY = {
    title: { fr: 'Parcours jury', en: 'Jury tour', ar: 'مسار اللجنة' },
    intro: { fr: 'Chaque bouton joue le vrai scénario. ✓ = observé en direct, même si vous le faites vous-même.', en: 'Each button plays the real scenario. ✓ = observed live, even if you do it yourself.', ar: 'كل زر يشغّل السيناريو الحقيقي. ✓ = لوحظ مباشرة، حتى لو فعلته بنفسك.' },
    run: { fr: 'Lancer', en: 'Run', ar: 'شغّل' },
    ok: { fr: 'vérifié', en: 'verified', ar: 'تم التحقق' },
    items: [
      { id: 'orig', n: { fr: '1 · Originalité', en: '1 · Originality', ar: '1 · الأصالة' },
        d: { fr: 'Ses expressions suivent ce qui se passe : réflexion, accueil, joie, inquiétude.', en: 'Her expressions follow what happens: thinking, welcome, joy, worry.', ar: 'تعابيرها تتبع ما يحدث: تفكير، ترحيب، فرح، قلق.' } },
      { id: 'ctx', n: { fr: '2 · Contexte', en: '2 · Context', ar: '2 · السياق' },
        d: { fr: 'Une vraie erreur de saisie : AÏRA désigne le champ et propose une correction sûre.', en: 'A real input error: AÏRA points at the field and offers a safe fix.', ar: 'خطأ إدخال حقيقي: تشير آيرا إلى الحقل وتقترح تصحيحًا آمنًا.' } },
      { id: 'help', n: { fr: '3 · Aide réelle', en: '3 · Real help', ar: '3 · مساعدة حقيقية' },
        d: { fr: '« Guide-moi » : AÏRA entoure le vrai élément suivant, sans le couvrir.', en: '“Guide me”: AÏRA circles the real next element without covering it.', ar: '«أرشديني»: تحيط آيرا بالعنصر التالي الحقيقي دون أن تغطيه.' } },
      { id: 'ctl', n: { fr: '4 · Contrôle', en: '4 · Control', ar: '4 · التحكم' },
        d: { fr: 'Silence total : on change de salle, AÏRA ne dit rien. Puis elle revient.', en: 'Total silence: we change rooms, AÏRA says nothing. Then she comes back.', ar: 'صمت تام: ننتقل إلى قاعة أخرى ولا تقول آيرا شيئًا، ثم تعود.' } },
      { id: 'acc', n: { fr: '5 · Accessibilité', en: '5 · Accessibility', ar: '5 · سهولة الوصول' },
        d: { fr: 'Alt+A amène le focus sur AÏRA ; Entrée ouvre son menu, Échap le ferme.', en: 'Alt+A moves focus to AÏRA; Enter opens her menu, Esc closes it.', ar: 'Alt+A ينقل التركيز إلى آيرا، وEntrée يفتح قائمتها، وÉchap يغلقها.' } },
    ],
    silent: (n) => ({ fr: `${n} message automatique pendant le silence.`, en: `${n} automatic message(s) during silence.`, ar: `${n} رسالة تلقائية أثناء الصمت.` }),
  };

  const CODE = 'ORBIT-46', PLAQUE = 'mars-3';
  let lang = 'fr', current = null;
  const tr = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.fr));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const roomById = (id) => ROOMS.find((r) => r.id === id);
  const exId = (r, i) => `${r.id}-${i + 1}`;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

  /* ---------- Configuration d'AÏRA : la démo lui décrit ses lieux ---------- */
  function airaConfig() {
    const places = {};
    ROOMS.forEach((r) => {
      places[r.id] = {
        title: r.title, intro: r.intro, fact: r.fact, explain: r.explain, link: '#nav-' + r.id,
        exhibits: r.exhibits.map((e, i) => ({ id: exId(r, i), title: e.title, sel: '#ex-' + exId(r, i) })),
      };
    });
    places.hall = { title: UI.hall, intro: PAGES.hall.intro, explain: PAGES.hall.explain, link: '#nav-hall' };
    places.end = { title: PAGES.end.title, link: '#nav-end' };
    return {
      greet: false, places, order: ROOMS.map((r) => r.id), end: '#nav-end',
      tasks: { capsule: { title: PAGES.hall.taskTitle, place: 'hall', sel: '#cap-year', link: '#nav-hall' } },
    };
  }

  /* ---------- Navigation ---------- */
  // Ligne du temps cliquable : le hall, les 4 salles de 2006 à 2046 (une pastille chacune), la sortie.
  function renderNav() {
    $('#nav').innerHTML = `<li><a id="nav-hall" class="tl-pill" href="#/hall">${esc(tr(UI.hall))}</a></li>
      <li class="tl-rail"><span class="tl-y" aria-hidden="true">2006</span><ol class="tl-rooms" aria-label="${esc(tr(UI.timeline))}">${ROOMS.map((r, i) => `
        <li style="--h:${r.hue}"><a id="nav-${r.id}" class="tl-dot" href="#/room/${r.id}"><span class="tl-n" aria-hidden="true">${i + 1}</span><span class="tl-t">${esc(tr(r.title))}<small>${r.era}</small></span></a></li>`).join('')}
      </ol><span class="tl-y" aria-hidden="true">2046</span></li>
      <li><a id="nav-end" class="tl-pill" href="#/end">${esc(tr(UI.end))}</a></li>`;
    markNav();
  }
  function markNav() {
    const j = Aira.journey;
    $$('#nav a').forEach((a) => {
      const id = a.id.slice(4), r = roomById(id), v = j.visited.indexOf(id) >= 0;
      if (id === current) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      a.classList.toggle('is-visited', v);
      if (r) a.setAttribute('aria-label', `${tr(UI.room)} ${ROOMS.indexOf(r) + 1} · ${tr(r.title)}, ${r.era}${v ? ', ' + tr(UI.visited) : ''}`);
    });
    // Progression : la ligne se remplit jusqu'à la salle visitée la plus lointaine.
    const last = ROOMS.reduce((m, r, i) => (j.visited.indexOf(r.id) >= 0 ? i : m), -1);
    const rail = $('.tl-rooms'); if (rail) rail.style.setProperty('--p', last < 0 ? 0 : last / (ROOMS.length - 1));
  }

  /* ---------- Vues ---------- */
  function viewHall() {
    const H = PAGES.hall, j = Aira.journey;
    return `<div class="page-head"><p class="kicker">Museum 2046 · ${esc(tr(UI.hall))}</p><h1 tabindex="-1">${esc(tr(H.title))}</h1><p class="lead">${esc(tr(H.lead))}</p></div>
      <div class="hall">
        <section class="hall-mission" aria-labelledby="m-t"><h2 id="m-t" class="sec-t">${esc(tr(H.taskTitle))}</h2>${missionBody()}</section>
        <section class="hall-rooms" aria-labelledby="r-t"><h2 id="r-t" class="sec-t">${esc(tr(H.rooms))}</h2><p class="help">${esc(tr(H.roomsHint))}</p>
          <ol class="rooms">${ROOMS.map((r, i) => {
            const v = j.visited.indexOf(r.id) >= 0, n = r.exhibits.filter((e, k) => j.exhibits.indexOf(exId(r, k)) >= 0).length;
            return `<li style="--h:${r.hue}"><a class="room-card" href="#/room/${r.id}">
              <span class="room-era">${r.era}</span>
              <span class="room-title">${esc(tr(UI.room))} ${i + 1} · ${esc(tr(r.title))}</span>
              <span class="room-meta">${v ? `<span class="done">✓ ${esc(tr(UI.visited))}</span> · ` : ''}${n}/3</span></a></li>`;
          }).join('')}</ol>
        </section>
      </div>`;
  }

  function missionBody() {
    const P = PAGES.hall, sealed = sessionStorage.getItem('demo:sealed');
    if (sealed) {
      return `<div class="sealed" role="status"><div class="sealed-orb" aria-hidden="true"></div><h3 tabindex="-1">${esc(tr(P.done))}</h3>
        <p>${esc(tr(P.doneText).replace('{y}', sealed))}</p><button type="button" class="btn btn-ghost" id="cap-again">${esc(tr(P.again))}</button></div>`;
    }
    // Un seul champ à la fois : moins de charge, et AÏRA se place à sa hauteur.
    const st = step(), labels = [P.year, P.msg, P.code];
    const field = (i, id, label, help, input) => `<div class="field" data-i="${i}"${i === st ? '' : ' hidden'}><label for="${id}">${esc(tr(label))}</label>${input}
      <p class="help" id="${id}-help">${esc(tr(help))}</p><p class="err" id="${id}-err" hidden></p></div>`;
    return `<form id="capsule" class="capsule" novalidate>
      <div class="steps">${labels.map((l, i) => `<button type="button" class="step-dot${i < st ? ' is-past' : ''}" data-step="${i}" aria-label="${esc(tr(P.stepOf(i + 1, l)))}"${i === st ? ' aria-current="step"' : ''}></button>`).join('')}
        <p class="step-n" id="cap-step" aria-live="polite">${esc(tr(P.stepOf(st + 1, labels[st])))}</p></div>
      ${field(0, 'cap-year', P.year, P.yearHelp, '<input id="cap-year" name="year" type="text" inputmode="numeric" autocomplete="off" required aria-describedby="cap-year-help cap-year-err">')}
      ${field(1, 'cap-msg', P.msg, P.msgHelp, '<textarea id="cap-msg" name="msg" rows="3" required aria-describedby="cap-msg-help cap-msg-err"></textarea>')}
      ${field(2, 'cap-code', P.code, P.codeHelp, '<input id="cap-code" name="code" type="text" autocomplete="off" spellcheck="false" required aria-describedby="cap-code-help cap-code-err">')}
      <div class="step-acts">${st > 0 ? `<button type="button" class="btn btn-ghost" id="cap-prev">${esc(tr(P.prev))}</button>` : ''}
        <button type="submit" class="btn btn-main">${esc(tr(st < 2 ? P.next : P.submit))}</button></div>
    </form>`;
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

  function viewEnd() {
    const E = PAGES.end, j = Aira.journey;
    const sum = tr(E.sum).replace('{r}', j.visited.length).replace('{e}', j.exhibits.length).replace('{t}', j.tasks.length);
    return `<div class="page-head end"><div class="end-orb" aria-hidden="true"></div><h1 tabindex="-1">${esc(tr(E.title))}</h1><p class="lead">${esc(tr(E.lead))}</p>
      <p class="summary">${esc(sum)}</p><a class="btn btn-main" href="#/hall">${esc(tr(E.restart))}</a></div>`;
  }

  /* ---------- Routage + événements AÏRA ---------- */
  function parse() {
    const m = location.hash.match(/^#\/(room\/)?([a-z]+)/);
    if (m && m[1] && roomById(m[2])) return { id: m[2], room: true };
    if (m && m[2] === 'end') return { id: 'end' };
    return { id: 'hall' };
  }

  function render(focus) {
    const r = parse(), v = $('#view');
    current = r.id;
    const room = r.room && roomById(r.id);
    v.innerHTML = room ? viewRoom(room) : r.id === 'end' ? viewEnd() : viewHall();
    v.dataset.view = room ? 'room' : r.id;
    restoreForm();
    alignAira();
    document.title = (room ? tr(room.title) : r.id === 'end' ? tr(PAGES.end.title) : tr(UI.hall)) + ' · Museum 2046 · AÏRA';
    markNav();
    if (focus) { const h = $('h1', v); if (h) h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    return r;
  }

  function go() {
    closePops();
    const r = render(true);
    // Événements réels transmis à AÏRA :
    if (r.room) Aira.notify('room_entered', { room: r.id });
    else Aira.notify('page_changed', { page: r.id });
    if (r.id === 'end') Aira.notify('visit_ended');
    markNav();
    if (pendingFocus) { const n = $(pendingFocus); pendingFocus = null; if (n) { n.scrollIntoView({ block: 'center' }); n.focus({ preventScroll: true }); } }
  }
  let pendingFocus = null;
  function goTo(hash, focusSel) { pendingFocus = focusSel || null; if (location.hash === hash) go(); else location.hash = hash; }

  /* ---------- Objets à examiner ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ex]');
    if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    const d = document.getElementById('exd-' + b.dataset.ex);
    b.setAttribute('aria-expanded', String(open));
    b.textContent = tr(open ? UI.close : UI.examine);
    d.hidden = !open;
    const li = b.closest('.exhibit');
    li.classList.toggle('is-open', open);
    if (!open) return;
    const [rid, n] = b.dataset.ex.split('-'), ex = roomById(rid).exhibits[n - 1];
    const next = ex.note && !sessionStorage.getItem('demo:sealed') ? { text: PAGES.hall.backT, target: '#nav-hall' } : undefined;
    Aira.notify('exhibit_viewed', { id: b.dataset.ex, note: ex.note, next });
    if (!li.classList.contains('is-seen')) {
      li.classList.add('is-seen');
      b.insertAdjacentHTML('beforebegin', `<p class="ex-seen">✓ ${esc(tr(UI.discovered))}</p>`);
    }
  });

  /* ---------- Mission : vraie validation, vrai succès, vraie erreur ---------- */
  const DRAFT = 'demo:draft';
  function saveDraft() { const f = $('#capsule'); if (f) sessionStorage.setItem(DRAFT, JSON.stringify({ y: f.year.value, m: f.msg.value, c: f.code.value })); }
  function restoreForm() {
    const f = $('#capsule'); if (!f) return;
    try { const k = JSON.parse(sessionStorage.getItem(DRAFT)); if (k) { f.year.value = k.y; f.msg.value = k.m; f.code.value = k.c; } } catch (e) { /* */ }
  }
  const STEP = 'demo:step', FIELDS = ['cap-year', 'cap-msg', 'cap-code'];
  const step = () => Math.min(2, Math.max(0, +sessionStorage.getItem(STEP) || 0));
  function setStep(i, focus) {
    sessionStorage.setItem(STEP, String(i));
    if (!$('#capsule')) return;
    saveDraft();
    const errs = $$('#capsule .err').map((e) => [e.id, e.textContent, e.hidden]);
    const inv = $$('#capsule [aria-invalid]').map((e) => e.id);
    $('#capsule').outerHTML = missionBody();
    restoreForm();
    errs.forEach(([id, t, h]) => { const e = document.getElementById(id); e.textContent = t; e.hidden = h; });
    inv.forEach((id) => document.getElementById(id).setAttribute('aria-invalid', 'true'));
    const f = document.getElementById(FIELDS[i]);
    if (focus !== false) f.focus({ preventScroll: true });
    alignAira();
  }
  // AÏRA se range à hauteur du champ actif (seulement s'il y a la place à côté, sinon elle reste dans son coin).
  function alignAira() { if (Aira.align) Aira.align(current === 'hall' && $('#capsule') ? '#' + FIELDS[step()] : null); }
  function setField(sel, v) {
    const i = FIELDS.indexOf(sel.slice(1));
    if (i !== step()) setStep(i, false);
    const el = $(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus();
  }

  function check(f) {
    const P = PAGES.hall;
    const y = f.year.value.trim(), m = f.msg.value.trim(), raw = f.code.value.trim(), c = raw.toUpperCase();
    if (!y) return { el: f.year, reason: 'required', label: P.year };
    const n = Number(y);
    if (!/^\d+$/.test(y) || n < 2027 || n > 2046) {
      const bad = { el: f.year, reason: 'out_of_range', label: P.year, min: 2027, max: 2046 };
      // « 46 » ou « 2O46 » : l'intention est claire, AÏRA propose la correction (sans l'imposer).
      const guess = /^\d{2}$/.test(y) && n >= 27 && n <= 46 ? 2000 + n : /^2[0oO]\d\d$/.test(y) ? Number(y.replace(/[oO]/g, '0')) : null;
      if (guess && guess >= 2027 && guess <= 2046) bad.fix = { label: P.fix.yearL(guess), text: P.fix.yearT(guess), run: () => setField('#cap-year', String(guess)) };
      return bad;
    }
    if (!m) return { el: f.msg, reason: 'required', label: P.msg };
    if (m.length < 20) return { el: f.msg, reason: 'too_short', label: P.msg, min: 20, length: m.length, fix: { text: P.fix.msgT } };
    const seen = Aira.journey.exhibits.indexOf(PLAQUE) >= 0;
    const memFix = { label: P.fix.memL(CODE), text: P.fix.memT, run: () => setField('#cap-code', CODE) };
    const goFix = { label: P.fix.goL, run: () => { saveDraft(); goTo('#/room/mars', '#ex-' + PLAQUE); } };
    if (!c) return { el: f.code, reason: 'required', label: P.code, fix: seen ? memFix : goFix };
    if (!/^[A-Z]{5}-\d{2}$/.test(c)) {
      const norm = c.replace(/[^A-Z0-9]/g, '');
      if (/^[A-Z]{5}\d{2}$/.test(norm)) {
        const fixed = norm.slice(0, 5) + '-' + norm.slice(5);
        return { el: f.code, reason: 'pattern', label: P.code, example: 'ABCDE-12', fix: { label: P.fix.fmtL(fixed), text: P.fix.fmtT, run: () => setField('#cap-code', fixed) } };
      }
      return { el: f.code, reason: 'pattern', label: P.code, example: 'ABCDE-12', fix: seen ? memFix : goFix };
    }
    if (c !== CODE) return { el: f.code, reason: 'mismatch', label: P.code, message: P.codeHint, fix: seen ? memFix : goFix };
    return null;
  }

  function submit(f) {
    $$('.err', f).forEach((x) => { x.hidden = true; x.textContent = ''; });
    $$('[aria-invalid]', f).forEach((x) => x.removeAttribute('aria-invalid'));
    let bad = check(f);
    const st = step(), at = bad ? FIELDS.indexOf(bad.el.id) : 3;
    // Le champ actif est bon et l'erreur concerne une étape suivante (pas encore remplie) : on avance simplement.
    if (at > st && st < 2) { setStep(st + 1); return false; }
    if (bad && at !== st) { setStep(at, false); f = $('#capsule'); bad = check(f); }
    if (bad) {
      const err = $('#' + bad.el.id + '-err');
      err.textContent = bad.reason === 'mismatch' ? tr(PAGES.hall.codeHint) : tr(PAGES.hall.err[bad.reason]);
      err.hidden = false;
      bad.el.setAttribute('aria-invalid', 'true');
      bad.el.focus();
      Aira.notify('action_failed', {
        field: '#' + bad.el.id, reason: bad.reason, label: bad.label, fix: bad.fix,
        min: bad.min, max: bad.max, length: bad.length, example: bad.example, message: bad.message,
      });
      return false;
    }
    sessionStorage.setItem('demo:sealed', f.year.value.trim());
    sessionStorage.removeItem(DRAFT); sessionStorage.removeItem(STEP);
    render(false);
    $('.sealed h3').focus();
    Aira.notify('task_completed', { task: 'capsule' });
    return true;
  }
  document.addEventListener('submit', (e) => { if (e.target.id !== 'capsule') return; e.preventDefault(); submit(e.target); });
  document.addEventListener('input', (e) => {
    if (!e.target.closest || !e.target.closest('#capsule')) return;
    saveDraft();
    if (e.target.getAttribute('aria-invalid')) {
      e.target.removeAttribute('aria-invalid');
      const err = $('#' + e.target.id + '-err'); if (err) err.hidden = true;
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target.id === 'cap-again') { sessionStorage.removeItem('demo:sealed'); render(false); $('#cap-year').focus(); alignAira(); }
    if (e.target.id === 'cap-prev') setStep(Math.max(0, step() - 1));
    const d = e.target.closest('.step-dot'); if (d) setStep(+d.dataset.step);
  });

  /* ---------- Petits menus de l'en-tête (réglages, langue, parcours jury) ---------- */
  const POPS = ['jury', 'settings', 'lang-menu'];
  function openPop(id) {
    POPS.forEach((p) => { if (p !== id) closePop(p); });
    const pop = document.getElementById(id), b = $(`[aria-controls="${id}"]`);
    pop.hidden = false; b.setAttribute('aria-expanded', 'true');
    if (id === 'settings') renderSettings();
    if (id === 'jury') renderJury();
    const first = pop.querySelector('button, input, select, a[href]');
    if (first) first.focus({ preventScroll: true });
  }
  function closePop(id, refocus) {
    const pop = document.getElementById(id), b = $(`[aria-controls="${id}"]`);
    if (!pop || pop.hidden) return false;
    const inside = pop.contains(document.activeElement);
    pop.hidden = true; b.setAttribute('aria-expanded', 'false');
    if (refocus || inside) b.focus({ preventScroll: true });
    return true;
  }
  const closePops = () => POPS.forEach((p) => closePop(p));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.tool[aria-controls]');
    if (b) { const id = b.getAttribute('aria-controls'); if (document.getElementById(id).hidden) openPop(id); else closePop(id, true); return; }
    if (!e.target.closest('.pop')) closePops();
  });
  // Échap ferme d'abord nos menus (phase de capture, avant AÏRA : la bulle d'AÏRA n'est pas « congédiée » par erreur).
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = POPS.find((p) => !document.getElementById(p).hidden);
    if (open) { e.stopPropagation(); closePop(open, true); }
  }, true);
  document.addEventListener('focusin', (e) => {
    POPS.forEach((p) => { const w = document.getElementById(p).closest('.pop-wrap'); if (!w.contains(e.target)) closePop(p); });
  });

  /* Réglages : branchés sur la vraie API d'AÏRA */
  function renderSettings() {
    const S = PAGES.settings, p = Aira.prefs, box = $('#settings-body');
    box.innerHTML = `<p class="help">${esc(tr(S.lead))}</p>
      <label class="switch"><input type="checkbox" role="switch" id="set-muted"${p.muted ? ' checked' : ''}><span>${esc(tr(S.muted))}</span></label>
      <label class="switch"><input type="checkbox" role="switch" id="set-min"${p.min ? ' checked' : ''}><span>${esc(tr(S.min))}</span></label>
      <label class="switch"><input type="checkbox" role="switch" id="set-clippy"${p.clippy ? ' checked' : ''}${p.muted ? ' disabled aria-describedby="clip-note"' : ''}><span>${esc(tr(S.clippy))}</span></label>
      ${p.muted ? `<p class="note" id="clip-note">${esc(tr(S.clippyNote))}</p>` : ''}
      <fieldset class="radios"><legend>${esc(tr(S.level))}</legend>
        ${S.levels.map((l, i) => `<label class="radio"><input type="radio" name="set-level" value="${i}"${p.level === i ? ' checked' : ''}><span><b>${esc(tr(l.n))}</b><small>${esc(tr(l.d))}</small></span></label>`).join('')}
      </fieldset>
      <fieldset class="radios"><legend>${esc(tr(S.persona))}</legend>
        <div class="radios-row">${Object.keys(S.personas).map((k) => `<label class="radio"><input type="radio" name="set-persona" value="${k}"${p.persona === k ? ' checked' : ''}><span><b>${esc(tr(S.personas[k]))}</b></span></label>`).join('')}</div>
      </fieldset>
      <details class="memory"><summary>${esc(tr(S.memory))}</summary><dl id="memory"></dl></details>
      <div class="row"><button type="button" class="btn btn-ghost btn-sm" id="set-replay">${esc(tr(S.replay))}</button><button type="button" class="btn btn-ghost btn-sm" id="set-forget">${esc(tr(S.forget))}</button></div>`;
    renderMemory();
  }
  const placeName = (id) => { if (!id) return null; const r = roomById(id); return tr(r ? r.title : id === 'hall' ? UI.hall : (PAGES[id] || {}).title) || id; };
  function renderMemory() {
    const dl = $('#memory');
    if (!dl) return;
    const S = PAGES.settings, j = Aira.journey, none = tr(S.none);
    const list = (a, f) => (a.length ? a.map(f).join(', ') : none);
    const exName = (id) => { const [rid, n] = id.split('-'); const r = roomById(rid); return r ? tr(r.exhibits[n - 1].title) : id; };
    const rows = [
      [S.mPlace, placeName(j.place) || none], [S.mPrev, placeName(j.prev) || none],
      [S.mRooms, list(j.visited, placeName)], [S.mEx, list(j.exhibits, exName)],
      [S.mTasks, list(j.tasks, () => tr(PAGES.hall.taskTitle))],
    ];
    dl.innerHTML = rows.map(([k, v]) => `<div><dt>${esc(tr(k))}</dt><dd>${esc(v)}</dd></div>`).join('');
  }
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'set-muted') Aira.mute(t.checked);
    else if (t.id === 'set-min') Aira.minimize(t.checked);
    else if (t.id === 'set-clippy') Aira.clippy(t.checked);
    else if (t.name === 'set-level') Aira.setLevel(+t.value);
    else if (t.name === 'set-persona') Aira.setPersona(t.value);
  });
  document.addEventListener('click', (e) => {
    if (e.target.id === 'set-replay') { closePop('settings'); Aira.resetFirstVisit(); Aira.notify('first_visit', { force: true }); }
    if (e.target.id === 'set-forget') { Aira.resetJourney(); renderMemory(); markNav(); if (current === 'hall') render(false); }
  });
  // Les réglages changés depuis le menu d'AÏRA se reflètent ici (et inversement).
  document.addEventListener('aira:prefs', (e) => {
    if ($('#settings').hidden || e.detail.key === 'lang') return;
    const a = document.activeElement, id = a && a.id, n = a && a.name;
    const det = $('#settings .memory'), wasOpen = det && det.open;
    renderSettings();
    if (wasOpen) $('#settings .memory').open = true;
    const back = id ? document.getElementById(id) : n ? $(`[name="${n}"]:checked`) : null;
    if (back) back.focus({ preventScroll: true });
  });
  setInterval(() => { if (!$('#settings').hidden) renderMemory(); }, 1500);

  /* Langue : seule la langue courante est visible, la flèche montre les deux autres */
  const LANG_NAMES = { fr: ['FR', 'Français'], en: ['EN', 'English'], ar: ['ع', 'العربية'] };
  function renderLangMenu() {
    $('#lang-cur').textContent = LANG_NAMES[lang][0];
    $('#lang-btn').setAttribute('aria-label', tr(UI.langName));
    $('#lang-menu').innerHTML = Object.keys(LANG_NAMES).filter((l) => l !== lang)
      .map((l) => `<li><button type="button" data-lang="${l}" lang="${l}">${LANG_NAMES[l][1]}</button></li>`).join('');
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) { closePop('lang-menu', true); Aira.setLang(b.dataset.lang); } });

  /* ---------- Parcours jury : scénarios réels + vérification observée ---------- */
  const proof = { orig: false, ctx: false, help: false, ctl: false, acc: false };
  const states = new Set();
  let ctlNote = '';
  function prove(k) {
    if (proof[k]) return;
    proof[k] = true;
    renderJury();
  }
  function renderJury() {
    const done = Object.keys(proof).filter((k) => proof[k]).length;
    JURY.items.forEach((it, i) => { const st = $('#jury-btn .star:nth-child(' + (i + 1) + ')'); if (st) st.classList.toggle('is-lit', proof[it.id]); });
    $('#jury-btn').setAttribute('aria-label', tr(UI.juryStars(done)));
    $('#jury-btn').classList.toggle('is-done', done === 5);
    const box = $('#jury-body');
    if ($('#jury').hidden && box.childElementCount) return;
    box.innerHTML = `<p class="help">${esc(tr(JURY.intro))}</p><ol class="jury-list">${JURY.items.map((it) => `
      <li class="${proof[it.id] ? 'is-ok' : ''}"><span class="star${proof[it.id] ? ' is-lit' : ''}" aria-hidden="true"></span><div><b>${esc(tr(it.n))}</b>${proof[it.id] ? ` <span class="ok">✓ ${esc(tr(JURY.ok))}</span>` : ''}
        <p>${esc(tr(it.d))}</p>${it.id === 'ctl' && ctlNote ? `<p class="res">${esc(ctlNote)}</p>` : ''}</div>
        <button type="button" class="btn btn-ghost btn-sm" data-jury="${it.id}">${esc(tr(JURY.run))}<span class="sr-only"> : ${esc(tr(it.n))}</span></button></li>`).join('')}</ol>`;
  }

  // Observations réelles (que le jury utilise le bouton ou fasse le geste lui-même).
  document.addEventListener('aira:state', (e) => { states.add(e.detail.state); if (states.size >= 4) prove('orig'); });
  document.addEventListener('aira:said', (e) => {
    const d = e.detail;
    if (d.kind === 'fail' && !d.user) setTimeout(() => { if ($('.aira-ring.is-on')) prove('ctx'); }, 120);
    if (d.user) setTimeout(() => { if ($('.aira-ring.is-on')) prove('help'); }, 300);
    if (Aira.prefs.muted && !d.user) mutedSpeech++;
  });
  let mutedSpeech = 0;
  document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.aira-btn') && kbd) prove('acc'); });
  let kbd = false;
  window.addEventListener('keydown', (e) => { kbd = e.key === 'Tab' || (e.altKey && e.code === 'KeyA') || kbd; }, true);
  window.addEventListener('pointerdown', () => { kbd = false; }, true);

  const nextRoom = () => { const i = ROOMS.findIndex((r) => r.id === current); return ROOMS[(i + 1) % ROOMS.length].id; };
  const SCEN = {
    async orig() {
      Aira.help('where'); await wait(1800);
      goTo('#/room/' + nextRoom()); await wait(2400);
      const b = $('[data-ex][aria-expanded="false"]'); if (b) b.click(); await wait(1800);
      goTo('#/hall'); await wait(700);
      if ($('#capsule')) { setStep(0); const f = $('#capsule'); f.year.value = ''; f.requestSubmit(); }
    },
    async ctx() {
      goTo('#/hall'); await wait(500);
      if (!$('#capsule')) { sessionStorage.removeItem('demo:sealed'); render(false); }
      const f = $('#capsule');
      f.year.value = '2046'; if (f.msg.value.trim().length < 20) f.msg.value = 'Bonjour 2046, ici le jury de 2026 !';
      f.code.value = 'orbit 46'; saveDraft();
      setStep(2); $('#capsule').requestSubmit();
    },
    async help() { Aira.help('guide'); },
    async ctl() {
      const was = Aira.prefs.muted;
      Aira.mute(true); mutedSpeech = 0;
      goTo('#/room/' + nextRoom()); await wait(2500);
      const n = mutedSpeech;
      ctlNote = tr(JURY.silent(n));
      if (n === 0) prove('ctl'); else renderJury();
      if (!was) Aira.mute(false);
    },
    async acc() {
      kbd = true;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', code: 'KeyA', altKey: true, bubbles: true }));
    },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jury]');
    if (!b) return;
    closePop('jury');
    SCEN[b.dataset.jury]();
  });

  /* ---------- Langue de la page : elle suit AÏRA ---------- */
  function applyLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('[data-t]').forEach((n) => { n.textContent = tr(UI[n.dataset.t]); });
    $$('[data-t-label]').forEach((n) => n.setAttribute('aria-label', tr(UI[n.dataset.tLabel])));
    $('#jury-title').textContent = tr(JURY.title);
    $('#settings-title').textContent = tr(PAGES.settings.title);
    renderLangMenu();
    renderNav();
    if (!$('#settings').hidden) renderSettings();
    $('#jury-body').textContent = ''; renderJury();
    if (current) render(false);
  }
  document.addEventListener('aira:lang', (e) => applyLang(e.detail));

  window.addEventListener('hashchange', go);
  Aira.init(airaConfig());
  if (!/^#\/(hall|end|room\/[a-z]+)$/.test(location.hash)) history.replaceState(null, '', '#/hall');
  go();
})();
