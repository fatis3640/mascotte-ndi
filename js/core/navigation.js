/* Header, dropdown menus, language switcher and the mobile drawer. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const NAV = [
    { page: 'home', key: 'nav.home' },
    { page: 'explore', key: 'nav.explore' },
    {
      key: 'nav.halls', id: 'halls-menu', children: [
        { page: 'halls', key: 'nav.allHalls', icon: 'landmark' },
        { page: 'collections', key: 'nav.collections', icon: 'puzzle' },
        { page: 'temporary', key: 'nav.temporary', icon: 'hourglass' }
      ]
    },
    { page: 'timeline', key: 'nav.timeline' },
    { page: 'exhibitions', key: 'nav.achievements', also: ['exhibit'] },
    { page: 'guided-tours', key: 'nav.tours' },
    { page: 'future-lab', key: 'nav.future' },
    { page: 'about', key: 'nav.about' }
  ];

  const logoSVG = (id) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#0369a1"/></linearGradient></defs><circle cx="24" cy="24" r="21" fill="none" stroke="url(#${id})" stroke-width="3"/><ellipse cx="24" cy="24" rx="21" ry="8" fill="none" stroke="url(#${id})" stroke-width="1.6" transform="rotate(-32 24 24)"/><path d="M24 13l9 11-9 11-9-11z" fill="url(#${id})"/></svg>`;

  let mount = null;
  let bound = false;

  const current = () => document.body.dataset.page;
  const isActive = (item) => item.page === current() || (item.also || []).includes(current());

  function linkHTML(item) {
    return `<a class="nav-link" href="${M.pageUrl(item.page)}" ${isActive(item) ? 'aria-current="page"' : ''}>${M.esc(M.t(item.key))}</a>`;
  }

  function render() {
    const lang = M.i18n.lang;
    const dark = M.isDark();
    const items = NAV.map((item, i) => {
      if (!item.children) return `<li style="--i:${i}">${linkHTML(item)}</li>`;
      const active = item.children.some(isActive);
      return `<li class="has-menu" style="--i:${i}">
        <button type="button" class="nav-link${active ? ' is-current' : ''}" aria-expanded="false" aria-controls="${item.id}" data-menu>${M.esc(M.t(item.key))}${M.icon('chevron-down', 'chev')}</button>
        <ul class="submenu" id="${item.id}">${item.children.map((c) => `<li><a href="${M.pageUrl(c.page)}" ${isActive(c) ? 'aria-current="page"' : ''}>${M.icon(c.icon)}${M.esc(M.t(c.key))}</a></li>`).join('')}</ul>
      </li>`;
    }).join('');

    mount.innerHTML = `
      <div class="site-header__inner">
        <a class="logo" href="${M.pageUrl('home')}" aria-label="MUSEUM 2046 — ${M.esc(M.t('nav.home'))}">${logoSVG('lg-logo')}<span>MUSEUM <b>2046</b></span></a>
        <nav class="main-nav" id="main-nav" aria-label="${M.esc(M.t('nav.label'))}" data-lenis-prevent><ul class="main-nav__list">${items}</ul></nav>
        <div class="header-tools">
          <div class="lang-switch">
            <button type="button" class="lang-switch__btn" aria-expanded="false" aria-controls="lang-menu" data-lang-open aria-label="${lang.toUpperCase()} — ${M.esc(M.t('nav.language'))}: ${M.i18n.names[lang]}">${M.icon('languages')}<span lang="${lang}">${lang.toUpperCase()}</span></button>
            <ul class="submenu" id="lang-menu">${M.i18n.langs.map((l) => `<li><button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === lang}">${M.i18n.names[l]}${M.icon('check')}</button></li>`).join('')}</ul>
          </div>
          <button type="button" class="icon-btn" data-theme-toggle aria-pressed="${dark}" aria-label="${M.esc(M.t(dark ? 'nav.toLight' : 'nav.toDark'))}" title="${M.esc(M.t(dark ? 'nav.toLight' : 'nav.toDark'))}">${M.icon(dark ? 'sun' : 'moon')}</button>
          <button type="button" class="icon-btn" data-a11y-open aria-expanded="false" aria-controls="a11y-panel" aria-label="${M.esc(M.t('a11y.title'))}" title="${M.esc(M.t('a11y.title'))}">${M.icon('accessibility')}</button>
          <button type="button" class="icon-btn nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="main-nav" aria-label="${M.esc(M.t('nav.openMenu'))}">${M.icon('menu')}</button>
        </div>
      </div>
      <div class="reading-progress" aria-hidden="true"></div>`;
    onScroll();
  }

  function closeMenus(except) {
    M.$$('.has-menu.is-open, .lang-switch.is-open', mount).forEach((el) => {
      if (el === except) return;
      el.classList.remove('is-open');
      const btn = el.querySelector('[aria-expanded]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleMenu(container, force) {
    const open = force ?? !container.classList.contains('is-open');
    closeMenus(container);
    container.classList.toggle('is-open', open);
    container.querySelector('[aria-expanded]').setAttribute('aria-expanded', String(open));
  }

  function setDrawer(open) {
    const nav = M.$('#main-nav');
    const btn = M.$('[data-nav-toggle]');
    if (!nav || !btn) return;
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', M.t(open ? 'nav.closeMenu' : 'nav.openMenu'));
    btn.innerHTML = M.icon(open ? 'x' : 'menu');
    M.$$('main, .site-footer, .aira').forEach((el) => { el.inert = open; });
    if (M.anim) M.anim.lock(open);
  }

  function onScroll() {
    const y = window.scrollY;
    mount.classList.toggle('is-scrolled', y > 12);
    const bar = mount.querySelector('.reading-progress');
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? M.clamp(y / max) : 0})`;
  }

  function bind() {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; onScroll(); });
    }, { passive: true });

    mount.addEventListener('click', (event) => {
      const menuBtn = event.target.closest('[data-menu]');
      if (menuBtn) {
        const item = menuBtn.parentElement;
        /* a menu already opened by hover stays open (pinned) when clicked */
        if (item.dataset.hover) { delete item.dataset.hover; toggleMenu(item, true); } else toggleMenu(item);
        return;
      }
      const langBtn = event.target.closest('[data-lang-open]');
      if (langBtn) { M.emit('panel', { name: 'lang' }); toggleMenu(langBtn.parentElement); return; }
      const pick = event.target.closest('[data-lang]');
      if (pick) {
        M.i18n.setLang(pick.dataset.lang);
        const again = M.$('[data-lang-open]', mount);
        if (again) again.focus();
        return;
      }
      if (event.target.closest('[data-theme-toggle]')) {
        M.theme.toggle();
        render();
        M.$('[data-theme-toggle]', mount).focus();
        return;
      }
      if (event.target.closest('[data-nav-toggle]')) {
        setDrawer(!M.$('#main-nav').classList.contains('is-open'));
      }
    });

    /* open dropdowns on hover for mouse users */
    mount.addEventListener('pointerover', (event) => {
      const item = event.target.closest('.has-menu');
      if (item && event.pointerType === 'mouse' && window.innerWidth >= 1240) {
        if (!item.classList.contains('is-open')) toggleMenu(item, true);
        item.dataset.hover = '1';
      }
    });
    mount.addEventListener('pointerout', (event) => {
      const item = event.target.closest('.has-menu');
      if (item && item.dataset.hover && event.pointerType === 'mouse' && !item.contains(event.relatedTarget)) {
        delete item.dataset.hover;
        toggleMenu(item, false);
      }
    });
    mount.addEventListener('focusout', (event) => {
      const item = event.target.closest('.has-menu, .lang-switch');
      if (item && event.relatedTarget && !item.contains(event.relatedTarget)) toggleMenu(item, false);
    });

    document.addEventListener('click', (event) => { if (!event.target.closest('.has-menu, .lang-switch')) closeMenus(); });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const openMenu = M.$('.has-menu.is-open, .lang-switch.is-open', mount);
      if (openMenu) { closeMenus(); openMenu.querySelector('button').focus(); return; }
      const nav = M.$('#main-nav');
      if (nav && nav.classList.contains('is-open')) { setDrawer(false); M.$('[data-nav-toggle]').focus(); }
    });
    window.matchMedia('(min-width: 1240px)').addEventListener('change', (e) => { if (e.matches) setDrawer(false); });
  }

  M.nav = {
    render() {
      mount = M.$('#site-header');
      const wasOpen = document.body.classList.contains('nav-open');
      if (wasOpen) setDrawer(false);
      render();
      if (!bound) { bound = true; bind(); }
    },
    items: NAV,
    logo: logoSVG('lg-logo-footer')
  };
})(window.MUSEUM);
