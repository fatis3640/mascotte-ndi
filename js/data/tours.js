/* Guided tours: each stop points to an exhibit and adds the guide's commentary [en, ar, fr] */
(function (M) {
  const stop = (id, en, ar, fr) => ({ id, note: { en, ar, fr } });

  M.data.tours = [
    {
      id: 'great-inventions', color: '#0ea5e9', model: 'chip', minutes: 8,
      en: { name: 'Through humanity’s great inventions', intro: 'From a phone that changed daily life to a robot-built future of colleagues you can question: follow the tools that stretched what people can do.' },
      ar: { name: 'رحلة عبر أعظم اختراعات البشرية', intro: 'من هاتف غيّر الحياة اليومية إلى مستقبل من زملاء آليين يمكنك مساءلتهم: تتبّع الأدوات التي وسّعت قدرة الإنسان.' },
      fr: { name: 'Les grandes inventions de l’Humanité', intro: 'D’un téléphone qui a bouleversé le quotidien à des collègues artificiels que l’on peut interroger : suivez les outils qui ont élargi le champ du possible.' },
      stops: [
        stop('smartphone', 'Our journey starts in your pocket. Notice how one device absorbed a dozen others.', 'تبدأ رحلتنا من جيبك. لاحظ كيف ابتلع جهاز واحد اثني عشر جهازاً.', 'Le voyage commence dans votre poche. Voyez comme un seul appareil en a absorbé une douzaine.'),
        stop('higgs', 'Some inventions are instruments of curiosity. This one is 27 kilometres long.', 'بعض الاختراعات أدوات للفضول، وهذه طولها 27 كيلومتراً.', 'Certaines inventions sont des instruments de curiosité. Celle-ci mesure 27 kilomètres.'),
        stop('deep-learning', 'Here the machines begin to see. Much of what follows depends on this moment.', 'هنا بدأت الآلات تبصر، وكثير مما يلي يتوقف على هذه اللحظة.', 'Ici, les machines commencent à voir. Beaucoup de la suite dépend de cet instant.'),
        stop('gotthard', 'Great engineering can be quiet: a straight line under a mountain.', 'قد تكون الهندسة العظيمة هادئة: خط مستقيم تحت جبل.', 'La grande ingénierie sait être discrète : une ligne droite sous la montagne.'),
        stop('generative-ai', 'The tool now talks back. Ask yourself what you would still check yourself.', 'صارت الأداة تردّ على الكلام. اسأل نفسك: ما الذي ستظل تتحقق منه بنفسك؟', 'L’outil répond désormais. Demandez-vous ce que vous vérifieriez encore vous-même.'),
        stop('ai-colleague', 'We have crossed into fiction: in our 2036, machines must show their doubts.', 'دخلنا الآن في الخيال: في 2036 التي نتخيلها على الآلات أن تُظهر شكوكها.', 'Nous voici dans la fiction : en 2036, les machines doivent montrer leurs doutes.')
      ]
    },
    {
      id: 'future-of-medicine', color: '#f0648c', model: 'dna', minutes: 7,
      en: { name: 'Inside the future of medicine', intro: 'Follow one idea, repairing the body with its own instructions, from the lab bench to an imagined clinic of 2040.' },
      ar: { name: 'رحلة داخل مستقبل الطب', intro: 'تتبّع فكرة واحدة، هي إصلاح الجسد بتعليماته الخاصة، من طاولة المختبر إلى عيادة متخيلة عام 2040.' },
      fr: { name: 'Au cœur de la médecine de demain', intro: 'Suivez une idée, réparer le corps avec ses propres instructions, de la paillasse à une clinique imaginée en 2040.' },
      stops: [
        stop('ips-cells', 'Year one of our museum: a cell is persuaded to forget its job.', 'السنة الأولى في متحفنا: خلية تُقنَع بأن تنسى وظيفتها.', 'Première année du musée : on persuade une cellule d’oublier son métier.'),
        stop('crispr', 'Next, scissors for DNA. Power like this needs rules as precise as the cut.', 'ثم مقص للحمض النووي. قوة كهذه تحتاج قواعد بدقة القص نفسه.', 'Puis des ciseaux à ADN. Un tel pouvoir exige des règles aussi précises que la coupe.'),
        stop('mrna-vaccines', 'Patience paid off: work that was once ignored protected billions.', 'أثمر الصبر: عمل أُهمل يوماً حمى المليارات.', 'La patience paie : des travaux longtemps ignorés ont protégé des milliards de personnes.'),
        stop('digital-bridge', 'Medicine meets engineering: a thought crosses a broken spine.', 'يلتقي الطب بالهندسة: فكرة تعبر عموداً فقرياً مكسوراً.', 'La médecine rencontre l’ingénierie : une pensée franchit une moelle blessée.'),
        stop('grown-organs', 'Imagined: from reprogrammed cells to a whole organ.', 'تصوّر: من خلايا معاد برمجتها إلى عضو كامل.', 'Imaginé : des cellules reprogrammées à un organe entier.'),
        stop('sight-lens', 'Imagined: and the choice to accept it always stays with the patient.', 'تصوّر: ويبقى قرار قبولها بيد المريض دائماً.', 'Imaginé : et le choix d’y recourir reste toujours au patient.')
      ]
    },
    {
      id: 'space-odyssey', color: '#6c7cf5', model: 'rocket', minutes: 9,
      en: { name: 'A space exploration odyssey', intro: 'Roll across Mars, touch a comet, hear black holes collide and finish by moving to another planet.' },
      ar: { name: 'رحلة استكشاف الفضاء', intro: 'تجوّل على المريخ، والمس مذنّباً، واسمع تصادم الثقوب السوداء، واختم بالانتقال إلى كوكب آخر.' },
      fr: { name: 'L’odyssée de l’espace', intro: 'Roulez sur Mars, touchez une comète, écoutez deux trous noirs se heurter, et finissez sur une autre planète.' },
      stops: [
        stop('curiosity', 'First stop, a red crater that remembers water.', 'محطتنا الأولى فوهة حمراء تتذكر الماء.', 'Premier arrêt : un cratère rouge qui se souvient de l’eau.'),
        stop('rosetta', 'Ten years of travel for a landing that bounced. Success is not always tidy.', 'عشر سنوات سفر من أجل هبوط ارتدّ. النجاح لا يكون دائماً مرتباً.', 'Dix ans de voyage pour un atterrissage à rebonds. La réussite n’est pas toujours nette.'),
        stop('gravitational-waves', 'Close your eyes: this discovery arrived as a vibration.', 'أغمض عينيك: هذا الاكتشاف وصل على هيئة اهتزاز.', 'Fermez les yeux : cette découverte est arrivée sous forme de vibration.'),
        stop('hope-probe', 'A new nation of space explorers sends its first probe between planets.', 'أمة جديدة من مستكشفي الفضاء ترسل أول مسبار لها بين الكواكب.', 'Une nouvelle nation de l’espace envoie sa première sonde interplanétaire.'),
        stop('artemis-ii', 'This one happened just months before our return to 2026.', 'حدث هذا قبل أشهر فقط من عودتنا إلى 2026.', 'Ceci s’est produit quelques mois seulement avant notre retour en 2026.'),
        stop('mars-home', 'Imagined: the footprint that the rovers prepared.', 'تصوّر: الأثر البشري الذي مهّدت له المركبات الجوّالة.', 'Imaginé : l’empreinte que les rovers ont préparée.')
      ]
    },
    {
      id: 'save-the-planet', color: '#10b981', model: 'turbine', minutes: 8,
      en: { name: 'The journey to save the planet', intro: 'A promise, a price collapse, a wall of life and, in our imagination, an ocean that recovers.' },
      ar: { name: 'رحلة إنقاذ الكوكب', intro: 'وعد، وانهيار في الأسعار، وجدار من الحياة، ثم محيط يتعافى في خيالنا.' },
      fr: { name: 'Le voyage pour sauver la planète', intro: 'Une promesse, un prix qui s’effondre, une muraille vivante et, dans notre imagination, un océan qui guérit.' },
      stops: [
        stop('great-green-wall', 'Restoration begins with people, soil and patience.', 'يبدأ الترميم بالناس والتربة والصبر.', 'La restauration commence avec des habitants, un sol et de la patience.'),
        stop('paris-agreement', 'A shared goal. Remember that a promise only counts when it is kept.', 'هدف مشترك، وتذكّر أن الوعد لا يُحسب إلا حين يُوفّى.', 'Un cap commun. Une promesse ne compte que lorsqu’elle est tenue.'),
        stop('solar-revolution', 'Sometimes the revolution is a falling price tag.', 'أحياناً تكون الثورة ملصق سعر يتهاوى.', 'Parfois, la révolution est une étiquette de prix qui chute.'),
        stop('high-seas', 'Half the planet finally has a legal way to protect its life.', 'صار لنصف الكوكب أخيراً طريق قانوني لحماية حياته.', 'La moitié de la planète peut enfin protéger sa vie par le droit.'),
        stop('water-libraries', 'Imagined: today’s porous crystals, grown up.', 'تصوّر: بلورات اليوم المسامية وقد كبرت.', 'Imaginé : les cristaux poreux d’aujourd’hui devenus grands.'),
        stop('ocean-return', 'Imagined: the ending we would like you to help write.', 'تصوّر: النهاية التي نود أن تشارك في كتابتها.', 'Imaginé : la fin que nous aimerions écrire avec vous.')
      ]
    },
    {
      id: 'human-achievements', color: '#f97352', model: 'people', minutes: 8,
      en: { name: 'The journey of human achievements', intro: 'Rights, phones that carry money, blood that flies and strangers who dive into a flooded cave.' },
      ar: { name: 'رحلة الإنجازات الإنسانية', intro: 'حقوق، وهواتف تحمل المال، ودم يطير، وغرباء يغوصون في كهف غمرته المياه.' },
      fr: { name: 'Le chemin des réussites humaines', intro: 'Des droits, des téléphones qui transportent l’argent, du sang qui vole et des inconnus qui plongent dans une grotte inondée.' },
      stops: [
        stop('disability-rights', 'This museum is built in its spirit: open to all.', 'بُني هذا المتحف بروحها: مفتوح للجميع.', 'Ce musée est conçu dans son esprit : ouvert à toutes et tous.'),
        stop('m-pesa', 'A simple menu on a simple phone changed how families help each other.', 'قائمة بسيطة على هاتف بسيط غيّرت طريقة تعاون الأسر.', 'Un menu simple sur un téléphone simple a changé l’entraide familiale.'),
        stop('malala', 'One voice, and a very ordinary demand: to go to school.', 'صوت واحد ومطلب عادي جداً: الذهاب إلى المدرسة.', 'Une voix, et une demande toute simple : aller à l’école.'),
        stop('be-my-eyes', 'Here technology is just the thread between two people.', 'التقنية هنا مجرد خيط بين إنسانين.', 'Ici, la technologie n’est que le fil entre deux personnes.'),
        stop('cave-rescue', 'Pause here a moment for Saman Kunan, who did not come back.', 'قف هنا لحظة من أجل Saman Kunan الذي لم يعد.', 'Arrêtons-nous un instant pour Saman Kunan, qui n’est pas revenu.'),
        stop('touch-language', 'Imagined: the next conversation we should make possible.', 'تصوّر: الحديث القادم الذي علينا أن نجعله ممكناً.', 'Imaginé : la prochaine conversation à rendre possible.')
      ]
    }
  ];

  M.data.tour = (id) => M.data.tours.find((t) => t.id === id);
})(window.MUSEUM);
