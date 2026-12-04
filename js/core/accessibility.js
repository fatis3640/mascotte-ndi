/* Accessibility settings panel: text size, motion, contrast, link underlines. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const root = document.documentElement;
  let panel = null;
  let opener = null;

  function setMotion(reduced) {
    root.dataset.motion = reduced ? 'reduced' : 'full';
    M.store.set('motion', root.dataset.motion);
    M.emit('motion', { reduced });
  }
  function setFlag(name, on, value) {
    if (on) root.dataset[name] = value; else delete root.dataset[name];
    M.store.set(name, on ? value : '');
  }
  function setText(size) {
    if (size) root.dataset.text = size; else delete root.dataset.text;
    M.store.set('text', size);
    M.emit('layout');
  }

  function row(id, labelKey, hintKey, checked) {
    return `<div class="setting">
      <div><label for="${id}"><strong>${M.esc(M.t(labelKey))}</strong></label><small id="${id}-hint">${M.esc(M.t(hintKey))}</small></div>
      <input type="checkbox" role="switch" class="switch" id="${id}" aria-describedby="${id}-hint" ${checked ? 'checked' : ''}>
    </div>`;
  }

  function render() {
    const size = root.dataset.text || '';
    panel.setAttribute('aria-label', M.t('a11y.title'));
    panel.innerHTML = `
      <div class="panel__head">${M.icon('accessibility')}<h2>${M.esc(M.t('a11y.title'))}</h2>
        <button type="button" class="icon-btn" data-close aria-label="${M.esc(M.t('common.close'))}">${M.icon('x')}</button></div>
      <div class="panel__body">
        <div class="setting"><div><strong id="a11y-size">${M.esc(M.t('a11y.textSize'))}</strong></div>
          <div class="segmented" role="group" aria-labelledby="a11y-size">
            <button type="button" data-size="" aria-pressed="${size === ''}" aria-label="A — ${M.esc(M.t('a11y.size.normal'))}">A</button>
            <button type="button" data-size="lg" aria-pressed="${size === 'lg'}" aria-label="A+ — ${M.esc(M.t('a11y.size.large'))}">A+</button>
            <button type="button" data-size="xl" aria-pressed="${size === 'xl'}" aria-label="A++ — ${M.esc(M.t('a11y.size.xlarge'))}">A++</button>
          </div></div>
        ${row('a11y-motion', 'a11y.motion', 'a11y.motion.hint', M.reducedMotion())}
        ${row('a11y-contrast', 'a11y.contrast', 'a11y.contrast.hint', root.dataset.contrast === 'high')}
        ${row('a11y-links', 'a11y.links', 'a11y.links.hint', root.dataset.links === 'underline')}
        <p style="margin:1rem 0 0"><button type="button" class="btn btn--sm" data-reset>${M.icon('rotate-ccw')}${M.esc(M.t('a11y.reset'))}</button></p>
      </div>`;
  }

  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    M.$$('[data-a11y-open]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    /* focus returns to whichever button opened the panel */
    if (opener) (opener.isConnected ? opener : M.$('[data-a11y-open]')).focus();
    opener = null;
  }

  function open(button) {
    M.emit('panel', { name: 'a11y' });
    opener = button;
    render();
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    panel.querySelector('[data-close]').focus();
  }

  M.a11y = {
    close,
    init() {
      panel = document.createElement('section');
      panel.className = 'panel panel--top';
      panel.id = 'a11y-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('data-lenis-prevent', '');
      panel.hidden = true;
      document.body.appendChild(panel);

      document.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-a11y-open]');
        if (btn) { panel.hidden ? open(btn) : close(); return; }
        if (!panel.hidden && !event.target.closest('#a11y-panel') && event.target.isConnected) { opener = null; close(); }
      });
      panel.addEventListener('click', (event) => {
        if (event.target.closest('[data-close]')) close();
        const sizeBtn = event.target.closest('[data-size]');
        if (sizeBtn) {
          setText(sizeBtn.dataset.size);
          M.$$('[data-size]', panel).forEach((b) => b.setAttribute('aria-pressed', String(b === sizeBtn)));
        }
        if (event.target.closest('[data-reset]')) {
          setText('');
          setFlag('contrast', false);
          setFlag('links', false);
          M.store.remove('motion');
          const os = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          root.dataset.motion = os ? 'reduced' : 'full';
          M.emit('motion', { reduced: os });
          render();
          panel.querySelector('[data-reset]').focus();
          M.ui.toast(M.t('a11y.resetDone'));
        }
      });
      panel.addEventListener('change', (event) => {
        const { id, checked } = event.target;
        if (id === 'a11y-motion') setMotion(checked);
        if (id === 'a11y-contrast') { setFlag('contrast', checked, 'high'); M.emit('theme'); }
        if (id === 'a11y-links') setFlag('links', checked, 'underline');
      });
      document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
      M.on('panel', (event) => { if (event.detail.name !== 'a11y') { opener = null; close(); } });
      M.on('lang', () => { if (!panel.hidden) render(); });
    }
  };
})(window.MUSEUM);
