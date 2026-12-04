/* Data model: domains, thematic halls and the exhibit registry.
   Exhibit files call MUSEUM.data.add() with  [name, summary, story, problem, impact]
   for each of the three languages. status: 'real' (documented history, 2006–2026)
   or 'imagined' (fiction, 2027–2046). */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const domains = [
    { id: 'ai', icon: 'cpu', color: '#0ea5e9', name: { en: 'AI & technology', ar: 'الذكاء الاصطناعي والتكنولوجيا', fr: 'IA et technologie' } },
    { id: 'health', icon: 'heart-pulse', color: '#f0648c', name: { en: 'Medicine & health', ar: 'الطب والعلوم والصحة', fr: 'Médecine et santé' } },
    { id: 'climate', icon: 'leaf', color: '#10b981', name: { en: 'Environment & climate', ar: 'البيئة والمناخ', fr: 'Environnement et climat' } },
    { id: 'energy', icon: 'zap', color: '#f5a524', name: { en: 'Energy & sustainability', ar: 'الطاقة المتجددة والاستدامة', fr: 'Énergie et durabilité' } },
    { id: 'space', icon: 'rocket', color: '#6c7cf5', name: { en: 'Space exploration', ar: 'استكشاف الفضاء', fr: 'Exploration spatiale' } },
    { id: 'education', icon: 'graduation-cap', color: '#8b6cf0', name: { en: 'Education & knowledge', ar: 'التعليم والمعرفة', fr: 'Éducation et savoirs' } },
    { id: 'engineering', icon: 'cog', color: '#0891b2', name: { en: 'Engineering', ar: 'الاختراعات الهندسية', fr: 'Ingénierie' } },
    { id: 'humanity', icon: 'hand-heart', color: '#f97352', name: { en: 'Humanity & society', ar: 'الإنجازات الإنسانية والاجتماعية', fr: 'Humanité et société' } }
  ];

  const halls = [
    {
      id: 'tech', icon: 'cpu', color: '#0ea5e9', model: 'brain', domains: ['ai', 'engineering'],
      fact: { value: 57, suffix: ' km', label: { en: 'Gotthard Base Tunnel, the world’s longest rail tunnel', ar: 'نفق غوتهارد القاعدي، أطول نفق سكك حديدية في العالم', fr: 'Tunnel de base du Saint-Gothard, le plus long tunnel ferroviaire du monde' } },
      en: { name: 'Technology & AI', tagline: 'Machines that learn, systems that connect', desc: 'From the touchscreen in your pocket to neural networks and quantum chips: the tools that changed how humanity thinks and builds.', topics: ['Evolution of AI', 'Robotics', 'Advanced computing', 'Digital inventions', 'Smart assistants'] },
      ar: { name: 'التكنولوجيا والذكاء الاصطناعي', tagline: 'آلات تتعلّم وأنظمة تتّصل', desc: 'من شاشة اللمس في جيبك إلى الشبكات العصبية والرقاقات الكمومية: أدوات غيّرت طريقة تفكير البشرية وبنائها.', topics: ['تطور الذكاء الاصطناعي', 'الروبوتات', 'الحوسبة المتقدمة', 'الاختراعات الرقمية', 'المساعدات الذكية'] },
      fr: { name: 'Technologie et IA', tagline: 'Des machines qui apprennent, des systèmes qui relient', desc: 'De l’écran tactile dans votre poche aux réseaux de neurones et aux puces quantiques : les outils qui ont changé notre façon de penser et de construire.', topics: ['Évolution de l’IA', 'Robotique', 'Calcul avancé', 'Inventions numériques', 'Assistants intelligents'] }
    },
    {
      id: 'health', icon: 'heart-pulse', color: '#f0648c', model: 'dna', domains: ['health'],
      fact: { value: 11, suffix: '', label: { en: 'months from the SARS-CoV-2 genome to the first authorised mRNA vaccine', ar: 'شهراً من نشر جينوم فيروس كورونا إلى أول لقاح mRNA معتمد', fr: 'mois entre le génome du SARS-CoV-2 et le premier vaccin à ARNm autorisé' } },
      en: { name: 'Medicine & Health', tagline: 'Healing, rewritten', desc: 'Reprogrammed cells, edited genes, vaccines built in record time and a spine reconnected to a brain.', topics: ['Medical discoveries', 'Robotic and neuro surgery', 'Biotechnology', 'Smart diagnosis', 'Life-changing innovations'] },
      ar: { name: 'الطب والصحة', tagline: 'الشفاء يُكتب من جديد', desc: 'خلايا أُعيدت برمجتها، وجينات صُحّحت، ولقاحات بُنيت في زمن قياسي، وعمود فقري أُعيد وصله بالدماغ.', topics: ['الاكتشافات الطبية', 'الجراحة الروبوتية والعصبية', 'التكنولوجيا الحيوية', 'التشخيص الذكي', 'ابتكارات حسّنت الحياة'] },
      fr: { name: 'Médecine et santé', tagline: 'Soigner, autrement', desc: 'Des cellules reprogrammées, des gènes corrigés, des vaccins conçus en un temps record et une moelle épinière reconnectée au cerveau.', topics: ['Découvertes médicales', 'Chirurgie robotique et neurochirurgie', 'Biotechnologies', 'Diagnostic intelligent', 'Innovations qui changent des vies'] }
    },
    {
      id: 'environment', icon: 'leaf', color: '#10b981', model: 'turbine', domains: ['climate', 'energy'],
      fact: { value: 90, suffix: '%', label: { en: 'fall in the cost of large-scale solar electricity, 2010–2023 (IRENA)', ar: 'انخفاض في كلفة كهرباء المحطات الشمسية الكبيرة بين 2010 و2023 (IRENA)', fr: 'de baisse du coût de l’électricité solaire à grande échelle, 2010–2023 (IRENA)' } },
      en: { name: 'Environment & Sustainability', tagline: 'Repairing our only home', desc: 'Clean energy, protected oceans and global promises: how humanity began to answer the climate emergency.', topics: ['Renewable energy', 'Fighting pollution', 'Protecting the oceans', 'Sustainable cities', 'Climate solutions'] },
      ar: { name: 'البيئة والاستدامة', tagline: 'ترميم بيتنا الوحيد', desc: 'طاقة نظيفة ومحيطات محمية وتعهدات عالمية: كيف بدأت البشرية الرد على الطوارئ المناخية.', topics: ['الطاقة المتجددة', 'مكافحة التلوث', 'حماية المحيطات', 'المدن المستدامة', 'حلول التغير المناخي'] },
      fr: { name: 'Environnement et durabilité', tagline: 'Réparer notre unique maison', desc: 'Énergies propres, océans protégés et engagements mondiaux : comment l’Humanité a commencé à répondre à l’urgence climatique.', topics: ['Énergies renouvelables', 'Lutte contre la pollution', 'Protection des océans', 'Villes durables', 'Solutions climatiques'] }
    },
    {
      id: 'space', icon: 'rocket', color: '#6c7cf5', model: 'planet', domains: ['space'],
      fact: { value: 1500000, suffix: ' km', label: { en: 'from Earth: where the James Webb telescope observes the early universe', ar: 'عن الأرض: المسافة التي يرصد منها تلسكوب جيمس ويب الكون المبكر', fr: 'de la Terre : là où le télescope James Webb observe l’Univers jeune' } },
      en: { name: 'Space Exploration', tagline: 'Further than we have ever looked', desc: 'Rovers on Mars, a landing on a comet, the first picture of a black hole and humans flying around the Moon again.', topics: ['Space flights', 'Satellites', 'Exploring Mars', 'Planetary discoveries', 'Future space technology'] },
      ar: { name: 'استكشاف الفضاء', tagline: 'أبعد مما نظرنا يوماً', desc: 'مركبات جوّالة على المريخ، وهبوط على مذنّب، وأول صورة لثقب أسود، وبشر يحلّقون حول القمر من جديد.', topics: ['الرحلات الفضائية', 'الأقمار الصناعية', 'استكشاف المريخ', 'اكتشافات الكواكب', 'تقنيات الفضاء المستقبلية'] },
      fr: { name: 'Exploration spatiale', tagline: 'Plus loin que nous n’avions jamais regardé', desc: 'Des rovers sur Mars, un atterrissage sur une comète, la première image d’un trou noir et des humains de nouveau autour de la Lune.', topics: ['Vols spatiaux', 'Satellites', 'Exploration de Mars', 'Découvertes planétaires', 'Technologies spatiales de demain'] }
    },
    {
      id: 'education', icon: 'graduation-cap', color: '#8b6cf0', model: 'book', domains: ['education'],
      fact: { value: 60, suffix: 'M+', label: { en: 'Raspberry Pi computers sold, many of them first computers for learners', ar: 'حاسوب Raspberry Pi بيعت، وكان كثير منها أول حاسوب لمتعلّم', fr: 'd’ordinateurs Raspberry Pi vendus, souvent le premier ordinateur d’un apprenant' } },
      en: { name: 'Education & Knowledge', tagline: 'Knowledge without walls', desc: 'Free lessons, pocket-sized computers and tools that open the world to learners with different needs.', topics: ['Digital education', 'Smart learning', 'Access to knowledge', 'Learning innovations', 'Assistive technology'] },
      ar: { name: 'التعليم والمعرفة', tagline: 'معرفة بلا جدران', desc: 'دروس مجانية، وحواسيب بحجم الجيب، وأدوات تفتح العالم أمام متعلّمين ذوي احتياجات مختلفة.', topics: ['التعليم الرقمي', 'التعلم الذكي', 'الوصول إلى المعرفة', 'الابتكارات التعليمية', 'تقنيات دعم ذوي الاحتياجات المختلفة'] },
      fr: { name: 'Éducation et savoirs', tagline: 'Le savoir sans murs', desc: 'Des cours gratuits, des ordinateurs de poche et des outils qui ouvrent le monde à des apprenants aux besoins différents.', topics: ['Éducation numérique', 'Apprentissage intelligent', 'Accès au savoir', 'Innovations pédagogiques', 'Technologies d’assistance'] }
    },
    {
      id: 'humanity', icon: 'hand-heart', color: '#f97352', model: 'people', domains: ['humanity'],
      fact: { value: 17, suffix: '', label: { en: 'Sustainable Development Goals adopted by all UN member states in 2015', ar: 'هدفاً للتنمية المستدامة اعتمدتها جميع دول الأمم المتحدة عام 2015', fr: 'Objectifs de développement durable adoptés par tous les États de l’ONU en 2015' } },
      en: { name: 'Human Achievements', tagline: 'The stories worth remembering', desc: 'Rights won, communities helped and people whose courage moved the whole world.', topics: ['Humanitarian initiatives', 'Social progress', 'Volunteer projects', 'Community innovations', 'People who changed the world'] },
      ar: { name: 'الإنجازات الإنسانية', tagline: 'قصص تستحق أن تبقى في الذاكرة', desc: 'حقوق انتُزعت، ومجتمعات أُعينت، وأشخاص حرّكت شجاعتهم العالم كله.', topics: ['المبادرات الإنسانية', 'الإنجازات الاجتماعية', 'المشاريع التطوعية', 'ابتكارات ساعدت المجتمعات', 'أشخاص غيّروا العالم'] },
      fr: { name: 'Réussites humaines', tagline: 'Les histoires qui méritent de rester', desc: 'Des droits conquis, des communautés soutenues et des personnes dont le courage a ému le monde entier.', topics: ['Initiatives humanitaires', 'Progrès social', 'Projets bénévoles', 'Innovations pour les communautés', 'Celles et ceux qui ont changé le monde'] }
    },
    {
      id: 'africa-arab', icon: 'sunrise', color: '#e08a1e', model: 'globe', domains: [], regional: true,
      fact: { value: 8000, suffix: ' km', label: { en: 'approximate span first planned for Africa’s Great Green Wall, Senegal to Djibouti', ar: 'تقريباً: الامتداد المخطط أصلاً للجدار الأخضر العظيم من السنغال إلى جيبوتي', fr: 'environ : l’étendue d’abord prévue pour la Grande Muraille verte, du Sénégal à Djibouti' } },
      en: { name: 'African & Arab Innovation', tagline: 'Solutions born here, useful everywhere', desc: 'Mobile money from Kenya, medical drones in Rwanda, solar mirrors in Morocco, a probe from the Emirates to Mars: documented ingenuity with real impact on communities.', topics: ['Financial inclusion', 'Health innovation', 'Solar and water', 'Arab space science', 'Community-scale engineering'] },
      ar: { name: 'الابتكار الأفريقي والعربي', tagline: 'حلول وُلدت هنا وتنفع في كل مكان', desc: 'أموال عبر الهاتف من كينيا، وطائرات طبية مسيّرة في رواندا، ومرايا شمسية في المغرب، ومسبار من الإمارات إلى المريخ: إبداع موثّق بأثر حقيقي في المجتمعات.', topics: ['الشمول المالي', 'الابتكار الصحي', 'الشمس والماء', 'علوم الفضاء العربية', 'هندسة بحجم المجتمع'] },
      fr: { name: 'Innovation africaine et arabe', tagline: 'Des solutions nées ici, utiles partout', desc: 'L’argent mobile au Kenya, des drones médicaux au Rwanda, des miroirs solaires au Maroc, une sonde des Émirats vers Mars : une ingéniosité documentée, à l’impact bien réel.', topics: ['Inclusion financière', 'Innovation en santé', 'Soleil et eau', 'Science spatiale arabe', 'Ingénierie à hauteur de communauté'] }
    }
  ];

  const exhibits = [];
  const FIELDS = ['name', 'summary', 'story', 'problem', 'impact'];

  M.data = {
    domains,
    halls,
    exhibits,
    YEAR_NOW: 2026,

    add(...list) {
      list.forEach((item) => {
        ['en', 'ar', 'fr'].forEach((lang) => {
          item[lang] = Object.fromEntries(FIELDS.map((f, i) => [f, item[lang][i]]));
        });
        item.status = item.year > this.YEAR_NOW ? 'imagined' : 'real';
        if (item.source && !item.source.startsWith('https://')) item.source = 'https://en.wikipedia.org/wiki/' + item.source;
        exhibits.push(item);
      });
    },

    domain: (id) => domains.find((d) => d.id === id) || domains[0],
    hall: (id) => halls.find((h) => h.id === id),
    get: (id) => exhibits.find((e) => e.id === id),
    /* the African & Arab hall gathers exhibits from every domain */
    byHall(id) {
      return exhibits.filter((e) => (id === 'africa-arab' ? e.africaArab : e.hall === id)).sort((a, b) => a.year - b.year);
    },
    sorted: () => exhibits.slice().sort((a, b) => a.year - b.year)
  };
})(window.MUSEUM);
