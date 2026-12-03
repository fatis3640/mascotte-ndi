/* =====================================================================
   Page de démonstration de Loby
   - Traduit la page (fr / en / ar) et la garde synchronisée avec Loby :
     changer la langue, le thème ou le niveau ici ou dans la bulle de
     Loby revient au même (une seule source de vérité : Mascotte).
   - Montre ce que Loby comprend : liste qui se coche toute seule et
     journal de ses décisions (parler, se retenir, se taire).
   ===================================================================== */
(function () {
  'use strict';

  const M = window.Mascotte;
  if (!M) return;

  /* ------------------------------------------------------------------
     1. Textes de la page
     ------------------------------------------------------------------ */
  const T = {
    fr: {
      docTitle: 'Loby, la mascotte d’interface qui sait se taire',
      skip: 'Aller au contenu',
      navLabel: 'Sections',
      navPhilo: 'Philosophie', navTry: 'Essayer', navSettings: 'Réglages', navIntegrate: 'Intégrer',
      langLabel: 'Langue',
      darkMode: 'Mode sombre',
      heroTitle: 'Une aide qui arrive à point, puis se fait toute petite.',
      heroLead: 'Loby est une mascotte d’interface qui comprend ce que vous faites : un e-mail mal tapé, un bouton qui ne répond pas, une hésitation. Elle aide une fois, clairement, puis se tait.',
      heroCta1: 'Essayer sur un formulaire',
      heroCta2: 'Voir l’intégration',
      heroNote: 'Une balise, aucun framework, aucun serveur.',
      philoTitle: 'L’anti-Clippy',
      philoLead: 'Les assistants d’antan avaient de bonnes intentions et une mauvaise ergonomie. Loby garde l’idée et corrige les défauts.',
      thOld: 'Le problème d’autrefois',
      thNew: 'Ce que fait Loby',
      old1: 'Interrompait en pleine frappe.',
      new1: 'Parle quand vous quittez un champ ou envoyez le formulaire, jamais pendant que vous écrivez.',
      old2: 'Revenait sans cesse.',
      new2: 'Une intervention par minute au plus, et jamais deux fois le même conseil.',
      old3: 'Impossible à faire taire.',
      new3: 'Un clic pour l’endormir, trois niveaux d’aide, et deux refus suffisent pour qu’elle abandonne un sujet.',
      old4: 'Des conseils génériques.',
      new4: 'Lit le contexte : quel champ, quelle erreur, pourquoi ce bouton est grisé.',
      old5: 'Réservé à la souris.',
      new5: 'Clavier complet, lecteur d’écran, arabe de droite à gauche, mouvement réduit.',
      moodsTitle: 'Une expression pour chaque situation',
      mCalm: 'Calme', mHappy: 'Heureuse', mExcited: 'Surexcitée', mCurious: 'Curieuse',
      mSurprised: 'Surprise', mThinking: 'Pensive', mHelpful: 'Serviable', mShy: 'Timide',
      mTired: 'Fatiguée', mSleeping: 'Endormie', mHopeful: 'Pleine d’espoir', mProud: 'Fière',
      moodsNote: 'Survolez-les : chaque Loby vous suit du regard.',
      tryTitle: 'Essayez : faites des erreurs exprès',
      tryLead: 'Ce formulaire d’inscription est un vrai terrain d’essai. Loby observe, vous gardez la main.',
      formLegend: 'Inscription d’équipe (fictive)',
      fName: 'Nom complet',
      fEmail: 'Adresse e-mail',
      fTeam: 'Nom de l’équipe',
      fTeamHint: '3 à 20 caractères : lettres, chiffres ou tirets.',
      fSize: 'Nombre de membres',
      fSizeHint: 'Entre 2 et 6.',
      fSchool: 'Établissement',
      fSchoolPick: 'Choisir…',
      fSchoolOther: 'Autre établissement',
      fRules: 'J’accepte le règlement de la nuit',
      fSubmit: 'Inscrire l’équipe',
      fSubmitHint: 'Disponible une fois le règlement accepté.',
      registered: 'Équipe « {team} » inscrite.',
      successMsg: 'Équipe inscrite. Bonne nuit de code !',
      checkTitle: 'À essayer',
      c1: 'Tapez une adresse sans « @ », puis quittez le champ.',
      c2: 'Essayez « nom@gmial.com ».',
      c3: 'Placez-vous dans un champ et attendez 10 secondes sans écrire.',
      c4: 'Cliquez quatre fois vite sur le bouton grisé.',
      c5: 'Remplissez tout correctement et envoyez.',
      c6: 'Fermez deux fois le même type de conseil : elle s’en souviendra.',
      doneLabel: '(fait)',
      journalTitle: 'Ce que Loby a remarqué',
      journalEmpty: 'Rien pour l’instant. Commencez à remplir le formulaire.',
      'sig:invalid-input': 'Erreur dans « {label} »',
      'sig:form-idle': 'Hésitation sur « {label} »',
      'sig:rage-click': 'Clics répétés sans effet',
      'sig:success': 'Formulaire envoyé',
      'sig:section-enter': 'Nouvelle section à l’écran',
      'sig:first-visit': 'Première visite',
      'sig:input-fixed': '« {label} » corrigé',
      outSpoke: 'Elle a parlé.',
      outHeld: 'Elle s’est retenue : {why}.',
      outQuiet: 'Elle n’a rien dit (déjà signalé, ou sujet évité).',
      outSmile: 'Elle a souri, sans un mot.',
      whyCooldown: 'anti-spam, encore {s} s',
      whyLevel: 'niveau d’aide choisi',
      whyAsleep: 'elle dort',
      whyBusy: 'elle parle déjà',
      learnAuto: 'Sujet abandonné après deux refus : {rule}',
      learnUser: 'Sujet coupé à votre demande : {rule}',
      'rule:welcome': 'bienvenue', 'rule:form-idle': 'hésitations', 'rule:invalid-input': 'erreurs de saisie',
      'rule:rage-click': 'clics sans effet', 'rule:section-tip': 'astuces de section', 'rule:success': 'félicitations',
      setTitle: 'Vous gardez la main',
      setLead: 'Ces réglages pilotent Loby en direct et sont mémorisés sur cet appareil. Vous les retrouvez aussi en cliquant sur elle.',
      setLevel: 'Quantité d’aide',
      levelMany: 'Beaucoup', levelFew: 'L’essentiel', levelDemand: 'Sur demande',
      helpMany: 'Elle signale aussi les hésitations et donne des astuces de section.',
      helpFew: 'Seulement les erreurs, les blocages et les succès.',
      helpDemand: 'Elle ne parle que si vous cliquez sur elle ou faites Alt+N.',
      setAwake: 'Loby éveillée',
      setMotion: 'Réduire les animations',
      setQuick: 'Démo rapide : anti-spam à 15 s au lieu de 60 s',
      setTour: 'Revoir la visite guidée',
      setForget: 'Oublier mes préférences',
      forgotten: 'Préférences oubliées : Loby repart de zéro.',
      intTitle: 'Intégrer en une ligne',
      intLead: 'Copiez cette balise dans n’importe quelle page. Loby se configure avec des attributs, ou en JavaScript pour aller plus loin.',
      intHtmlTitle: 'Sans JavaScript',
      intHtmlLead: 'Des attributs suffisent pour donner du contexte.',
      intJsTitle: 'Avec l’API',
      intJsLead: 'Vos propres règles, dans vos trois langues.',
      copy: 'Copier', copied: 'Copié',
      docLink: 'Documentation complète dans le README',
      foot1: 'Projet de l’équipe Code Lab pour la Nuit de l’Info 2026, défi CESI Arras « Faire revenir une mascotte d’antan ».',
      foot2: 'Code libre sous licence MIT. Police Readex Pro sous licence SIL OFL.',
    },
    en: {
      docTitle: 'Loby, the interface companion that knows when to be quiet',
      skip: 'Skip to content',
      navLabel: 'Sections',
      navPhilo: 'Philosophy', navTry: 'Try it', navSettings: 'Settings', navIntegrate: 'Integrate',
      langLabel: 'Language',
      darkMode: 'Dark mode',
      heroTitle: 'Help that shows up right on time, then makes itself small.',
      heroLead: 'Loby is an interface companion that understands what you’re doing: a mistyped email, a button that won’t respond, a moment of hesitation. She helps once, clearly, then goes quiet.',
      heroCta1: 'Try it on a form',
      heroCta2: 'See the integration',
      heroNote: 'One tag, no framework, no server.',
      philoTitle: 'The anti-Clippy',
      philoLead: 'The assistants of the past meant well and were badly designed. Loby keeps the idea and fixes the flaws.',
      thOld: 'The old problem',
      thNew: 'What Loby does',
      old1: 'Interrupted mid-typing.',
      new1: 'Speaks when you leave a field or submit, never while you type.',
      old2: 'Kept coming back.',
      new2: 'At most one intervention per minute, and never the same tip twice.',
      old3: 'Impossible to silence.',
      new3: 'One click puts her to sleep, three help levels, and two dismissals are enough for her to drop a topic.',
      old4: 'Generic advice.',
      new4: 'Reads the context: which field, which error, why that button is greyed out.',
      old5: 'Mouse only.',
      new5: 'Full keyboard, screen readers, right-to-left Arabic, reduced motion.',
      moodsTitle: 'One expression for each situation',
      mCalm: 'Calm', mHappy: 'Happy', mExcited: 'Excited', mCurious: 'Curious',
      mSurprised: 'Surprised', mThinking: 'Thinking', mHelpful: 'Helpful', mShy: 'Shy',
      mTired: 'Tired', mSleeping: 'Sleeping', mHopeful: 'Hopeful', mProud: 'Proud',
      moodsNote: 'Hover over them: every Loby follows you with her eyes.',
      tryTitle: 'Try it: make mistakes on purpose',
      tryLead: 'This sign-up form is a real test ground. Loby watches, you stay in charge.',
      formLegend: 'Team registration (fictional)',
      fName: 'Full name',
      fEmail: 'Email address',
      fTeam: 'Team name',
      fTeamHint: '3 to 20 characters: letters, digits or hyphens.',
      fSize: 'Team size',
      fSizeHint: 'Between 2 and 6.',
      fSchool: 'School',
      fSchoolPick: 'Choose…',
      fSchoolOther: 'Another school',
      fRules: 'I accept the rules of the night',
      fSubmit: 'Register the team',
      fSubmitHint: 'Available once the rules are accepted.',
      registered: 'Team “{team}” registered.',
      successMsg: 'Team registered. Have a good night of coding!',
      checkTitle: 'Things to try',
      c1: 'Type an address without “@”, then leave the field.',
      c2: 'Try “name@gmial.com”.',
      c3: 'Click into a field and wait 10 seconds without typing.',
      c4: 'Click the greyed-out button four times, fast.',
      c5: 'Fill everything in correctly and submit.',
      c6: 'Close the same kind of tip twice: she’ll remember.',
      doneLabel: '(done)',
      journalTitle: 'What Loby noticed',
      journalEmpty: 'Nothing yet. Start filling in the form.',
      'sig:invalid-input': 'Error in “{label}”',
      'sig:form-idle': 'Hesitation on “{label}”',
      'sig:rage-click': 'Repeated clicks with no effect',
      'sig:success': 'Form submitted',
      'sig:section-enter': 'New section in view',
      'sig:first-visit': 'First visit',
      'sig:input-fixed': '“{label}” fixed',
      outSpoke: 'She spoke.',
      outHeld: 'She held back: {why}.',
      outQuiet: 'She stayed silent (already said, or topic avoided).',
      outSmile: 'She smiled, without a word.',
      whyCooldown: 'anti-spam, {s} s left',
      whyLevel: 'chosen help level',
      whyAsleep: 'she’s asleep',
      whyBusy: 'already talking',
      learnAuto: 'Topic dropped after two dismissals: {rule}',
      learnUser: 'Topic turned off at your request: {rule}',
      'rule:welcome': 'welcome', 'rule:form-idle': 'hesitations', 'rule:invalid-input': 'input errors',
      'rule:rage-click': 'clicks with no effect', 'rule:section-tip': 'section tips', 'rule:success': 'congratulations',
      setTitle: 'You stay in charge',
      setLead: 'These settings control Loby live and are remembered on this device. You can also reach them by clicking her.',
      setLevel: 'Amount of help',
      levelMany: 'A lot', levelFew: 'Essentials', levelDemand: 'On request',
      helpMany: 'She also points out hesitations and gives section tips.',
      helpFew: 'Only errors, blockers and successes.',
      helpDemand: 'She only speaks when you click her or press Alt+N.',
      setAwake: 'Loby awake',
      setMotion: 'Reduce animations',
      setQuick: 'Quick demo: anti-spam at 15 s instead of 60 s',
      setTour: 'Replay the guided tour',
      setForget: 'Forget my preferences',
      forgotten: 'Preferences forgotten: Loby starts fresh.',
      intTitle: 'Integrate in one line',
      intLead: 'Paste this tag into any page. Loby is configured with attributes, or with JavaScript to go further.',
      intHtmlTitle: 'Without JavaScript',
      intHtmlLead: 'Attributes are enough to give context.',
      intJsTitle: 'With the API',
      intJsLead: 'Your own rules, in your three languages.',
      copy: 'Copy', copied: 'Copied',
      docLink: 'Full documentation in the README',
      foot1: 'Built by team Code Lab for Nuit de l’Info 2026, CESI Arras challenge “Bring back a mascot from the past”.',
      foot2: 'Open source under the MIT licence. Readex Pro typeface under the SIL OFL.',
    },
    ar: {
      docTitle: 'لوبي، رفيقة الواجهة التي تعرف متى تصمت',
      skip: 'انتقل إلى المحتوى',
      navLabel: 'الأقسام',
      navPhilo: 'الفلسفة', navTry: 'جرّب', navSettings: 'الإعدادات', navIntegrate: 'الدمج',
      langLabel: 'اللغة',
      darkMode: 'الوضع الداكن',
      heroTitle: 'مساعدة تأتي في وقتها، ثم تنزوي بهدوء.',
      heroLead: 'لوبي رفيقة واجهة تفهم ما تفعله: بريد إلكتروني مكتوب خطأً، زر لا يستجيب، لحظة تردد. تساعد مرة واحدة، بوضوح، ثم تصمت.',
      heroCta1: 'جرّبها على نموذج',
      heroCta2: 'شاهد طريقة الدمج',
      heroNote: 'وسم واحد، بلا إطار عمل، بلا خادم.',
      philoTitle: 'عكس Clippy',
      philoLead: 'كان لمساعدي الماضي نوايا حسنة وتصميم سيئ. تحتفظ لوبي بالفكرة وتصلح العيوب.',
      thOld: 'مشكلة الماضي',
      thNew: 'ما تفعله لوبي',
      old1: 'كان يقاطعك أثناء الكتابة.',
      new1: 'تتكلم عندما تغادر الحقل أو ترسل النموذج، وليس أثناء الكتابة أبدًا.',
      old2: 'كان يعود باستمرار.',
      new2: 'تدخّل واحد في الدقيقة على الأكثر، ولا تكرر النصيحة نفسها أبدًا.',
      old3: 'كان من المستحيل إسكاته.',
      new3: 'نقرة واحدة تنوّمها، وثلاثة مستويات للمساعدة، ويكفي رفضان لتتخلى عن موضوع ما.',
      old4: 'نصائح عامة.',
      new4: 'تقرأ السياق: أي حقل، وأي خطأ، ولماذا هذا الزر معطّل.',
      old5: 'للفأرة فقط.',
      new5: 'لوحة مفاتيح كاملة، وقارئ شاشة، وعربية من اليمين إلى اليسار، وحركة مخففة.',
      moodsTitle: 'تعبير لكل موقف',
      mCalm: 'هادئة', mHappy: 'سعيدة', mExcited: 'متحمسة', mCurious: 'فضولية',
      mSurprised: 'مندهشة', mThinking: 'تفكر', mHelpful: 'تساعد', mShy: 'خجولة',
      mTired: 'متعبة', mSleeping: 'نائمة', mHopeful: 'متفائلة', mProud: 'فخورة',
      moodsNote: 'مرّر المؤشر فوقها: كل لوبي تتابعك بعينيها.',
      tryTitle: 'جرّب: ارتكب الأخطاء عمدًا',
      tryLead: 'نموذج التسجيل هذا ساحة تجربة حقيقية. لوبي تراقب، وأنت المتحكم.',
      formLegend: 'تسجيل فريق (تجريبي)',
      fName: 'الاسم الكامل',
      fEmail: 'البريد الإلكتروني',
      fTeam: 'اسم الفريق',
      fTeamHint: 'من 3 إلى 20 حرفًا: حروف أو أرقام أو شرطات.',
      fSize: 'عدد الأعضاء',
      fSizeHint: 'بين 2 و6.',
      fSchool: 'المؤسسة',
      fSchoolPick: 'اختر…',
      fSchoolOther: 'مؤسسة أخرى',
      fRules: 'أوافق على قواعد الليلة',
      fSubmit: 'سجّل الفريق',
      fSubmitHint: 'متاح بعد الموافقة على القواعد.',
      registered: 'تم تسجيل فريق « {team} ».',
      successMsg: 'تم تسجيل الفريق. ليلة برمجة موفقة!',
      checkTitle: 'أشياء لتجربتها',
      c1: 'اكتب عنوانًا بدون « @ » ثم غادر الحقل.',
      c2: 'جرّب « name@gmial.com ».',
      c3: 'ضع المؤشر في حقل وانتظر 10 ثوانٍ دون كتابة.',
      c4: 'انقر أربع مرات بسرعة على الزر الرمادي.',
      c5: 'املأ كل شيء بشكل صحيح ثم أرسل.',
      c6: 'أغلق النوع نفسه من النصائح مرتين: ستتذكر ذلك.',
      doneLabel: '(تم)',
      journalTitle: 'ما لاحظته لوبي',
      journalEmpty: 'لا شيء بعد. ابدأ بملء النموذج.',
      'sig:invalid-input': 'خطأ في « {label} »',
      'sig:form-idle': 'تردد في « {label} »',
      'sig:rage-click': 'نقرات متكررة بلا نتيجة',
      'sig:success': 'تم إرسال النموذج',
      'sig:section-enter': 'قسم جديد على الشاشة',
      'sig:first-visit': 'الزيارة الأولى',
      'sig:input-fixed': 'تم تصحيح « {label} »',
      outSpoke: 'تكلمت.',
      outHeld: 'امتنعت عن الكلام: {why}.',
      outQuiet: 'لم تقل شيئًا (سبق ذكره، أو موضوع متجنَّب).',
      outSmile: 'ابتسمت دون كلمة.',
      whyCooldown: 'منع الإزعاج، بقي {s} ث',
      whyLevel: 'مستوى المساعدة المختار',
      whyAsleep: 'إنها نائمة',
      whyBusy: 'تتكلم بالفعل',
      learnAuto: 'موضوع متروك بعد رفضين: {rule}',
      learnUser: 'موضوع أُوقف بطلبك: {rule}',
      'rule:welcome': 'الترحيب', 'rule:form-idle': 'التردد', 'rule:invalid-input': 'أخطاء الإدخال',
      'rule:rage-click': 'نقرات بلا نتيجة', 'rule:section-tip': 'نصائح الأقسام', 'rule:success': 'التهاني',
      setTitle: 'أنت المتحكم',
      setLead: 'هذه الإعدادات تتحكم في لوبي مباشرة وتُحفظ على هذا الجهاز. يمكنك الوصول إليها أيضًا بالنقر عليها.',
      setLevel: 'مقدار المساعدة',
      levelMany: 'كثيرة', levelFew: 'الأساسي', levelDemand: 'عند الطلب',
      helpMany: 'تنبّه أيضًا إلى التردد وتقدم نصائح الأقسام.',
      helpFew: 'الأخطاء والعوائق والنجاحات فقط.',
      helpDemand: 'لا تتكلم إلا إذا نقرت عليها أو ضغطت Alt+N.',
      setAwake: 'لوبي مستيقظة',
      setMotion: 'تقليل الحركة',
      setQuick: 'عرض سريع: منع الإزعاج 15 ثانية بدل 60',
      setTour: 'إعادة الجولة التعريفية',
      setForget: 'انسَ تفضيلاتي',
      forgotten: 'تم نسيان التفضيلات: لوبي تبدأ من جديد.',
      intTitle: 'الدمج في سطر واحد',
      intLead: 'انسخ هذا الوسم في أي صفحة. تُضبط لوبي بالسمات، أو بـ JavaScript للمزيد.',
      intHtmlTitle: 'بدون JavaScript',
      intHtmlLead: 'السمات وحدها تكفي لإعطاء السياق.',
      intJsTitle: 'باستخدام الواجهة البرمجية',
      intJsLead: 'قواعدك الخاصة، بلغاتك الثلاث.',
      copy: 'نسخ', copied: 'تم النسخ',
      docLink: 'التوثيق الكامل في ملف README',
      foot1: 'مشروع فريق Code Lab لليلة المعلوماتية 2026، تحدي CESI Arras « إعادة تميمة من الماضي ».',
      foot2: 'كود مفتوح المصدر برخصة MIT. خط Readex Pro برخصة SIL OFL.',
    },
  };

  let lang = 'fr';
  const tr = (key, vars) => {
    const s = (T[lang] && T[lang][key]) || T.fr[key] || key;
    return s.replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : ''));
  };
  /** Le même texte dans les trois langues (pour Loby, qui change de langue à chaud). */
  const all = (key, vars) => {
    const out = {};
    Object.keys(T).forEach((l) => {
      out[l] = (T[l][key] || '').replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : ''));
    });
    return out;
  };
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ------------------------------------------------------------------
     2. Loby
     ------------------------------------------------------------------ */
  M.init({
    level: 'many',
    idleDelay: 10000,
    tour: [
      { target: '#tryForm', text: {
        fr: 'Voici le terrain d’essai. Faites des erreurs : je réagis, mais jamais pendant que vous tapez.',
        en: 'Here’s the test ground. Make mistakes: I react, but never while you type.',
        ar: 'هذه ساحة التجربة. ارتكب الأخطاء: سأتفاعل، لكن ليس أثناء كتابتك أبدًا.' } },
      { target: '#checklist', text: {
        fr: 'Cette liste se coche toute seule quand je remarque quelque chose. Le journal en dessous explique mes décisions.',
        en: 'This list ticks itself when I notice something. The log below explains my decisions.',
        ar: 'هذه القائمة تُعلَّم تلقائيًا عندما ألاحظ شيئًا. والسجل تحتها يشرح قراراتي.' } },
      { target: '#reglages', text: {
        fr: 'Ici, vous décidez combien je parle. Vous pouvez aussi m’endormir d’un clic.',
        en: 'Here, you decide how much I talk. You can also put me to sleep in one click.',
        ar: 'هنا تقرر كم أتكلم. ويمكنك أيضًا أن تنوّمني بنقرة واحدة.' } },
      { target: null, mood: 'proud', text: {
        fr: 'C’est tout. Cliquez sur moi ou faites Alt+N quand vous voulez.',
        en: 'That’s all. Click me or press Alt+N whenever you like.',
        ar: 'هذا كل شيء. انقر عليّ أو اضغط Alt+N متى شئت.' } },
    ],
  });

  /* ------------------------------------------------------------------
     3. Langue et thème (synchronisés avec Loby)
     ------------------------------------------------------------------ */
  function applyLang(l) {
    lang = T[l] ? l : 'fr';
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = tr('docTitle');
    $$('[data-i18n]').forEach((el) => { el.textContent = tr(el.getAttribute('data-i18n')); });
    $$('[data-i18n-attr]').forEach((el) => {
      const [attr, key] = el.getAttribute('data-i18n-attr').split(':');
      el.setAttribute(attr, tr(key));
    });
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $$('.checklist li.done .done-label').forEach((s) => { s.textContent = tr('doneLabel'); });
    syncLevel();
    renderJournal();
  }

  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme(theme) {
    const html = document.documentElement;
    if (theme === 'light' || theme === 'dark') html.setAttribute('data-theme', theme);
    else html.removeAttribute('data-theme');
    const dark = theme === 'dark' || (theme !== 'light' && darkQuery && darkQuery.matches);
    $('#themeBtn').setAttribute('aria-pressed', String(!!dark));
  }

  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => M.setLang(b.dataset.lang)));
  $('#themeBtn').addEventListener('click', () => {
    const dark = $('#themeBtn').getAttribute('aria-pressed') === 'true';
    M.setTheme(dark ? 'light' : 'dark');
  });
  if (darkQuery) {
    const onScheme = () => applyTheme(M.getState().theme);
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }
  M.on('lang', applyLang);
  M.on('theme', applyTheme);

  /* ------------------------------------------------------------------
     4. Illustrations : la lampe du héros et les six expressions
     ------------------------------------------------------------------ */
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroArt = M.art(reduce ? 'calm' : 'sleeping', { sketch: 'boil' });
  $('#heroArt').appendChild(heroArt);
  // Le seul moment chorégraphié de la page : Loby se réveille, ravie de vous voir.
  setTimeout(() => {
    $('.hero').classList.add('is-lit');
    if (M.getState().asleep) return;
    heroArt.setAttribute('data-mood', 'happy');
    setTimeout(() => heroArt.setAttribute('data-mood', 'calm'), 2600);
  }, reduce ? 0 : 900);
  // Le dessin du héros dort quand Loby dort.
  M.on('sleep', () => heroArt.setAttribute('data-mood', 'sleeping'));
  M.on('wake', () => heroArt.setAttribute('data-mood', 'happy'));

  $$('#moods li').forEach((li) => { $('.mood-art', li).appendChild(M.art(li.dataset.mood)); });

  // Les illustrations ne s'animent que lorsqu'on les voit (économie de calcul).
  if ('IntersectionObserver' in window) {
    const pauseOffscreen = (el) => {
      el.classList.add('is-paused');
      new IntersectionObserver((list) => {
        list.forEach((entry) => el.classList.toggle('is-paused', !entry.isIntersecting));
      }).observe(el);
    };
    pauseOffscreen($('#moods'));
    pauseOffscreen($('#heroArt'));
  }

  /* ------------------------------------------------------------------
     5. Formulaire d'essai
     ------------------------------------------------------------------ */
  const form = $('#tryForm');
  const submitBtn = $('#submitBtn');
  const rules = $('#f-rules');

  function syncSubmit() {
    submitBtn.setAttribute('aria-disabled', String(!rules.checked));
    $('#submit-hint').hidden = rules.checked;
  }
  rules.addEventListener('change', syncSubmit);
  // Bouton « inactif » : reste focalisable et lisible (aria-disabled), mais ne fait rien.
  submitBtn.addEventListener('click', (e) => {
    if (submitBtn.getAttribute('aria-disabled') === 'true') e.preventDefault();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // démonstration : aucune donnée n'est envoyée
    if (!form.checkValidity()) { $('#formResult').textContent = ''; return; }
    const team = $('#f-team').value.trim();
    $('#formResult').textContent = tr('registered', { team });
    M.signal('success', { message: all('successMsg') });
  });
  syncSubmit();

  /* ------------------------------------------------------------------
     6. Liste « À essayer » : elle se coche quand Loby remarque la chose
     ------------------------------------------------------------------ */
  function check(id) {
    const li = $('#checklist li[data-check="' + id + '"]');
    if (!li || li.classList.contains('done')) return;
    li.classList.add('done');
    $('.done-label', li).textContent = tr('doneLabel');
    if ($$('#checklist li:not(.done)').length === 0) M.react('happy', 2200);
  }

  /* ------------------------------------------------------------------
     7. Journal : ce que Loby a remarqué, et ce qu'elle a décidé
     ------------------------------------------------------------------ */
  const entries = [];
  let pending = null;

  function labelOf(field) {
    if (!field) return '';
    const label = field.labels && field.labels[0];
    return ((label && label.textContent) || field.getAttribute('aria-label') || field.name || '').trim();
  }

  function addEntry(kind, key, vars) {
    const entry = { at: new Date(), kind, key, vars: vars || {}, out: null };
    entries.unshift(entry);
    if (entries.length > 40) entries.pop();
    renderJournal();
    return entry;
  }

  function setOutcome(entry, out, vars) {
    entry.out = out;
    entry.outVars = vars || {};
    renderJournal();
  }

  function renderJournal() {
    const list = $('#journal');
    if (!list) return;
    list.textContent = '';
    if (!entries.length) {
      const li = document.createElement('li');
      li.className = 'journal-empty';
      li.textContent = tr('journalEmpty');
      list.appendChild(li);
      return;
    }
    entries.forEach((e) => {
      const li = document.createElement('li');
      const time = document.createElement('time');
      time.dateTime = e.at.toISOString();
      time.textContent = e.at.toLocaleTimeString(lang === 'ar' ? 'ar' : lang, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const body = document.createElement('div');
      const main = document.createElement('div');
      main.className = 'kind-' + e.kind;
      main.textContent = tr(e.key, e.vars.rule ? { rule: tr('rule:' + e.vars.rule) } : e.vars);
      body.appendChild(main);
      if (e.out) {
        const out = document.createElement('div');
        out.className = 'kind-held';
        let vars = e.outVars;
        if (e.out === 'outHeld') {
          const r = e.outVars.reason;
          const why = r === 'cooldown' ? tr('whyCooldown', { s: Math.ceil((e.outVars.wait || 0) / 1000) })
            : r === 'level' ? tr('whyLevel') : r === 'asleep' ? tr('whyAsleep') : tr('whyBusy');
          vars = { why };
        }
        out.textContent = tr(e.out, vars);
        body.appendChild(out);
      }
      li.appendChild(time);
      li.appendChild(body);
      list.appendChild(li);
    });
  }

  M.on('signal', (d) => {
    const ctx = d.ctx || {};
    if (d.name === 'invalid-input') {
      check(ctx.kind === 'email-typo' ? 'typo' : (ctx.kind === 'email-at' || ctx.kind === 'email-domain') ? 'email' : '');
    }
    if (d.name === 'form-idle') check('idle');
    if (d.name === 'rage-click') check('rage');
    if (d.name === 'success') check('success');

    const key = 'sig:' + d.name;
    if (!T.fr[key]) return;
    const entry = addEntry('signal', key, { label: ctx.label || labelOf(ctx.field) });
    if (d.name === 'input-fixed') { setOutcome(entry, 'outSmile'); return; }
    // Les règles s'exécutent juste après le signal, dans le même tour de boucle :
    // on attache leur décision à cette ligne du journal.
    pending = entry;
    Promise.resolve().then(() => {
      if (pending === entry && !entry.out) setOutcome(entry, 'outQuiet');
      if (pending === entry) pending = null;
    });
  });
  M.on('show', (d) => { if (pending && d.source === 'rule') { setOutcome(pending, 'outSpoke'); pending = null; } });
  M.on('blocked', (d) => { if (pending) { setOutcome(pending, 'outHeld', d); pending = null; } });
  M.on('rule-muted', (d) => {
    addEntry('learn', d.auto ? 'learnAuto' : 'learnUser', { rule: d.id });
    check('mute');
  });

  /* ------------------------------------------------------------------
     8. Réglages de la page (miroir de ceux de Loby)
     ------------------------------------------------------------------ */
  const levelHelp = { many: 'helpMany', few: 'helpFew', demand: 'helpDemand' };
  function syncLevel() {
    const level = M.getState().level;
    $$('input[name="level"]').forEach((r) => { r.checked = r.value === level; });
    $('#levelHelp').textContent = tr(levelHelp[level]);
  }
  function syncSwitches() {
    const s = M.getState();
    $('#awakeSw').checked = !s.asleep;
    $('#motionSw').checked = !!s.reducedMotion;
  }

  $$('input[name="level"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) M.setLevel(r.value); }));
  $('#awakeSw').addEventListener('change', (e) => { if (e.target.checked) M.wake(); else M.sleep(); });
  $('#motionSw').addEventListener('change', (e) => M.setReducedMotion(e.target.checked));
  $('#quickSw').addEventListener('change', (e) => M.configure({ cooldown: e.target.checked ? 15000 : 60000 }));
  $('#tourBtn').addEventListener('click', () => M.tour());
  $('#forgetBtn').addEventListener('click', () => {
    M.resetPrefs();
    $('#settingsStatus').textContent = tr('forgotten');
  });

  M.on('level', syncLevel);
  ['sleep', 'wake', 'motion'].forEach((ev) => M.on(ev, syncSwitches));
  M.on('reset', () => {
    const s = M.getState();
    applyLang(s.lang);
    applyTheme(s.theme);
    syncSwitches();
  });

  /* ------------------------------------------------------------------
     9. Boutons « Copier »
     ------------------------------------------------------------------ */
  $$('.copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = document.getElementById(btn.dataset.copy);
      const done = () => {
        btn.textContent = tr('copied');
        setTimeout(() => { btn.textContent = tr('copy'); }, 1800);
      };
      const fallback = () => {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { if (document.execCommand('copy')) done(); } catch (err) { /* le texte reste sélectionné */ }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code.textContent).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ------------------------------------------------------------------
     10. Lien vers la documentation : sur GitHub Pages
         (utilisateur.github.io/depot/), on pointe vers le README du dépôt.
     ------------------------------------------------------------------ */
  (function () {
    const host = location.hostname;
    const m = host.match(/^([^.]+)\.github\.io$/i);
    if (!m) return;
    const repo = location.pathname.split('/').filter(Boolean)[0];
    $('#docLink').href = 'https://github.com/' + m[1] + '/' + (repo || host) + '#readme';
  })();

  /* ------------------------------------------------------------------
     11. État initial
     ------------------------------------------------------------------ */
  const s = M.getState();
  applyLang(s.lang);
  applyTheme(s.theme);
  syncSwitches();
})();
