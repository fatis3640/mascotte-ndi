/* Light / dark theme. All colours are CSS variables, so only the attribute changes;
   the 3D scenes listen to the "theme" event to adapt their lighting. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const root = document.documentElement;

  function syncMeta() {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = M.isDark() ? '#071524' : '#ffffff';
  }

  M.theme = {
    set(theme) {
      root.dataset.theme = theme;
      M.store.set('theme', theme);
      syncMeta();
      M.emit('theme', { theme });
    },
    toggle() { this.set(M.isDark() ? 'light' : 'dark'); },
    init: syncMeta
  };
})(window.MUSEUM);
