/* Central translation engine.
   UI strings are registered as  key: [english, arabic, french]  so a language can
   never be forgotten. Content objects carry {en, ar, fr} and are read with L(). */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const ORDER = ['en', 'ar', 'fr'];
  const LOCALES = { en: 'en-GB', ar: 'ar', fr: 'fr-FR' };
  const dict = Object.create(null);
  const root = document.documentElement;

  const i18n = {
    langs: ORDER,
    names: { en: 'English', ar: 'العربية', fr: 'Français' },
    get lang() { return root.lang; },

    register(entries) {
      Object.keys(entries).forEach((key) => { dict[key] = entries[key]; });
    },
    keys: () => Object.keys(dict),
    entry: (key) => dict[key],

    t(key, vars) {
      const entry = dict[key];
      if (!entry) { console.warn('[i18n] missing key:', key); return key; }
      let out = entry[ORDER.indexOf(root.lang)] || entry[0];
      if (vars) out = out.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? vars[name] : m));
      return out;
    },

    L(obj) {
      if (obj == null) return '';
      if (typeof obj === 'string') return obj;
      return obj[root.lang] ?? obj.en ?? '';
    },

    /* Western digits everywhere: years must read the same in all three languages */
    number(n) { return new Intl.NumberFormat(LOCALES[root.lang] + '-u-nu-latn').format(n); },

    date(iso) {
      return new Intl.DateTimeFormat(LOCALES[root.lang] + '-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
    },

    apply(scope = document) {
      scope.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = i18n.t(el.dataset.i18n); });
      scope.querySelectorAll('[data-i18n-attr]').forEach((el) => {
        el.dataset.i18nAttr.split('|').forEach((pair) => {
          const [attr, key] = pair.split(':');
          el.setAttribute(attr.trim(), i18n.t(key.trim()));
        });
      });
      if (scope === document) {
        const titleKey = document.body.dataset.title;
        if (titleKey) document.title = i18n.t(titleKey) + ' — MUSEUM 2046 · ' + i18n.t('meta.aira');
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.content = i18n.t('meta.description');
      }
    },

    setLang(lang) {
      if (!ORDER.includes(lang) || lang === root.lang) return;
      root.lang = lang;
      root.dir = lang === 'ar' ? 'rtl' : 'ltr';
      M.store.set('lang', lang);
      M.emit('lang', { lang });
    }
  };

  M.i18n = i18n;
  M.t = i18n.t;
  M.L = i18n.L;
})(window.MUSEUM);
