/* Runs in <head> before first paint: restores theme, language, direction and
   accessibility preferences so the page never flashes the wrong state. */
(function () {
  var root = document.documentElement;
  function read(key) {
    try { return window.localStorage.getItem('m2046.' + key); } catch (e) { return null; }
  }

  var supported = ['en', 'ar', 'fr'];
  var lang = read('lang');
  if (supported.indexOf(lang) === -1) {
    var wanted = (navigator.languages || [navigator.language || '']).map(function (l) { return String(l).slice(0, 2); });
    lang = wanted.filter(function (l) { return supported.indexOf(l) !== -1; })[0] || 'fr';
  }
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';

  root.dataset.theme = read('theme') === 'dark' ? 'dark' : 'light';
  var motion = read('motion');
  var osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.dataset.motion = motion ? motion : (osReduced ? 'reduced' : 'full');
  if (read('contrast') === 'high') root.dataset.contrast = 'high';
  if (read('text')) root.dataset.text = read('text');
  if (read('links') === 'underline') root.dataset.links = 'underline';
  root.classList.add('js');

  /* the browser may skip a page transition (for instance on file://): that is not an error */
  var quiet = function (event) {
    var vt = event.viewTransition;
    if (!vt) return;
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) { if (p) p.catch(function () {}); });
  };
  window.addEventListener('pageswap', quiet);
  window.addEventListener('pagereveal', quiet);
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    if (reason && reason.name === 'InvalidStateError' && /^Transition was aborted/.test(reason.message)) event.preventDefault();
  });
})();
