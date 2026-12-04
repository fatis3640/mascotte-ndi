/* Small shared helpers */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const root = document.documentElement;

  M.store = {
    get(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem('m2046.' + key);
        return raw === null ? fallback : raw;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem('m2046.' + key, value); } catch (e) { /* private mode */ }
    },
    remove(key) {
      try { window.localStorage.removeItem('m2046.' + key); } catch (e) { /* private mode */ }
    },
    getJSON(key, fallback) {
      try { const v = JSON.parse(this.get(key)); return v === null ? fallback : v; } catch (e) { return fallback; }
    },
    setJSON(key, value) { this.set(key, JSON.stringify(value)); }
  };

  M.$ = (sel, ctx = document) => ctx.querySelector(sel);
  M.$$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  M.esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Pages live in /pages, the home page at the root: build links that work for both */
  M.url = (path) => (document.body.dataset.root || '') + path;
  M.pageUrl = (page, params) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return M.url(page === 'home' ? 'index.html' : 'pages/' + page + '.html') + query;
  };
  M.param = (name) => new URLSearchParams(window.location.search).get(name);

  M.reducedMotion = () => root.dataset.motion === 'reduced';
  M.isRTL = () => root.dir === 'rtl';
  M.isDark = () => root.dataset.theme === 'dark';
  M.isSmall = () => window.matchMedia('(max-width: 760px)').matches;
  M.finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  M.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  M.lerp = (a, b, t) => a + (b - a) * t;
  M.smooth = (t) => t * t * (3 - 2 * t);

  M.debounce = (fn, wait = 150) => {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), wait); };
  };

  M.emit = (name, detail) => document.dispatchEvent(new CustomEvent('museum:' + name, { detail }));
  M.on = (name, fn) => document.addEventListener('museum:' + name, fn);

  /* Heavy start-up work (WebGL set-up, shader compiling, card pictures) waits until
     the page has been painted with its styles and fonts and M.prepare() has fetched
     what that work needs, then runs one job per task so input stays responsive.
     Once the queue has drained, later calls run immediately. */
  const jobs = [];
  let started = false;
  let drained = false;
  function runNext() {
    if (!jobs.length) { drained = true; return; }
    const job = jobs.shift();
    setTimeout(runNext, 0);
    job();
  }
  M.afterPaint = (job) => {
    if (drained) { job(); return; }
    jobs.push(job);
    if (started) return;
    started = true;
    const painted = () => new Promise((resolve) => {
      if (document.hidden) setTimeout(resolve, 0); else requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)));
    });
    const loaded = () => new Promise((resolve) => {
      if (document.readyState === 'complete') resolve(); else window.addEventListener('load', resolve, { once: true });
    });
    painted().then(loaded).then(() => document.fonts && document.fonts.ready).then(painted)
      .then(() => M.prepare && M.prepare()).then(runNext);
  };

  /* Normalise text for search: lower case, no Latin accents, unified Arabic letter forms */
  M.fold = (s) => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[̀-ًͯ-ٰٟ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ـ/g, '');
})(window.MUSEUM);
