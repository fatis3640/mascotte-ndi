/* Boots every page: shared shell first, then the page module, then motion. */
(function (M) {
  function pageRender() {
    if (M.page && M.page.render) M.page.render();
  }

  function start() {
    M.theme.init();
    M.nav.render();
    M.ui.footer();
    M.a11y.init();
    M.i18n.apply();
    M.anim.init();
    if (M.page && M.page.init) M.page.init();
    pageRender();
    M.anim.scan(document.body);
    M.emit('content', { root: document.body });

    M.on('lang', () => {
      M.nav.render();
      M.ui.closeModal();
      M.anim.reset();
      M.ui.footer();
      M.i18n.apply();
      pageRender();
      M.anim.scan(document.body);
      M.emit('content', { root: document.body });
    });

    M.on('motion', () => {
      M.anim.reset();
      pageRender();
      M.anim.scan(document.body);
      M.emit('content', { root: document.body });
    });

    /* in-page anchors created by scripts (e.g. #hall-space) */
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) requestAnimationFrame(() => M.anim.scrollTo(target));
    }
    document.documentElement.classList.add('is-ready');
  }

  start();
})(window.MUSEUM);
