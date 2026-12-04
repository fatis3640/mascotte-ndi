/* The cabinet of unusual collections and the temporary exhibitions. */
(function (M) {
  const d = M.data;
  const content = () => M.$('#content');

  /* ----------------------------------------------------- unusual collections */
  const curios = () => d.exhibits.filter((e) => e.unusual).sort((a, b) => a.year - b.year);
  let viewer = null;
  let current = null;
  let revealed = false;
  let deck = [];

  function drawNext() {
    if (!deck.length) deck = curios().filter((e) => e !== current).sort(() => Math.random() - 0.5);
    return deck.pop();
  }

  function machineText() {
    const text = M.L(current);
    return revealed
      ? `<div class="cluster">${M.ui.badge(current.status)}<span class="badge badge--plain">${current.year}</span></div>
         <h3>${M.esc(text.name)}</h3><p>${M.esc(text.story)}</p>
         <p><a class="text-link" href="${M.pageUrl('exhibit', { id: current.id })}">${M.esc(M.t('common.readStory'))}${M.icon('arrow-right', 'icon-dir')}</a></p>`
      : `<p class="eyebrow">${M.esc(M.t('curios.riddle'))}</p><p class="machine__question">${M.esc(text.problem)}</p>
         <button type="button" class="btn btn--primary" data-reveal-answer>${M.icon('eye')}${M.esc(M.t('curios.reveal'))}</button>`;
  }

  function spin(first) {
    if (!first) { current = drawNext(); revealed = false; }
    const color = d.domain(current.domain).color;
    const next = { model: current.model, color, status: current.status, label: revealed ? M.L(current).name : M.t('curios.mystery') };
    if (viewer) viewer.set(next); else viewer = M.viewer.create(M.$('#machine-viewer'), next);
    M.$('#machine-text').innerHTML = machineText();
  }

  function flipCard(e, i) {
    const text = M.L(e);
    const color = d.domain(e.domain).color;
    return `<li class="flip" style="--accent:${color};--tilt:${[-1.6, 1.2, -0.7, 1.8, -1.2, 0.6, -1.9][i % 7]}deg">
      <div class="flip__inner">
        <div class="flip__face flip__front card">
          <div class="flip__media">${M.thumbs.img(e.model, color, '', e.status)}</div>
          <p class="flip__q">${M.esc(text.problem)}</p>
          <button type="button" class="btn btn--sm stretched" data-flip aria-expanded="false">${M.icon('rotate-3d')}${M.esc(M.t('curios.turn'))}<span class="sr-only">: ${M.esc(text.problem)}</span></button>
        </div>
        <div class="flip__face flip__back card" inert>
          <div class="cluster">${M.ui.badge(e.status)}<span class="badge badge--plain">${e.year}</span></div>
          <h3>${M.esc(text.name)}</h3>
          <p>${M.esc(text.summary)}</p>
          <div class="cluster"><a class="btn btn--sm btn--primary" href="${M.pageUrl('exhibit', { id: e.id })}">${M.esc(M.t('common.readStory'))}</a><button type="button" class="btn btn--sm" data-unflip>${M.icon('rotate-ccw')}${M.esc(M.t('curios.back'))}</button></div>
        </div>
      </div>
    </li>`;
  }

  const collections = {
    init() {
      content().addEventListener('click', (e) => {
        if (e.target.closest('[data-spin-machine]')) spin(false);
        if (e.target.closest('[data-reveal-answer]')) { revealed = true; spin(true); const link = M.$('#machine-text a'); if (link) link.focus({ preventScroll: true }); }
        const open = e.target.closest('[data-flip]');
        const back = e.target.closest('[data-unflip]');
        if (!open && !back) return;
        const card = e.target.closest('.flip');
        const flipped = Boolean(open);
        card.classList.toggle('is-flipped', flipped);
        card.querySelector('[data-flip]').setAttribute('aria-expanded', String(flipped));
        card.querySelector('.flip__front').inert = flipped;
        card.querySelector('.flip__back').inert = !flipped;
        card.querySelector(flipped ? '[data-unflip]' : '[data-flip]').focus({ preventScroll: true });
      });
    },
    render() {
      if (viewer) { viewer.dispose(); viewer = null; }
      if (!current) { current = curios()[0]; }
      M.anim.swap(content(), `
        <header class="page-hero page-hero--feature page-hero--curios">
          <canvas class="ambient" data-ambient="bubbles" data-color="#8b6cf0" data-feature="tardigrade" aria-hidden="true"></canvas>
          <div class="wrap page-hero__content"><div class="page-hero__text">
            <p class="eyebrow">${M.esc(M.t('curios.eyebrow'))}</p>
            <h1 class="title-grad">${M.esc(M.t('nav.collections'))}</h1>
            <p class="lead">${M.esc(M.t('curios.lead'))}</p>
          </div></div>
        </header>
        <section class="section section--tight" aria-labelledby="machine-title"><div class="wrap">
          <div class="machine card card--soft" data-reveal="rotate">
            <div class="machine__stage"><div id="machine-viewer"></div></div>
            <div class="machine__info">
              <h2 id="machine-title">${M.esc(M.t('curios.machine'))}</h2>
              <div id="machine-text" aria-live="polite"></div>
              <button type="button" class="btn btn--glass" data-spin-machine data-magnetic>${M.icon('shuffle')}${M.esc(M.t('curios.another'))}</button>
            </div>
          </div>
        </div></section>
        <section class="section section--tint" aria-labelledby="cabinet-title"><div class="wrap">
          <div class="section-head section-head--center" data-reveal="up"><p class="eyebrow">${M.esc(M.t('curios.cabinetEyebrow'))}</p><h2 id="cabinet-title">${M.esc(M.t('curios.cabinet'))}</h2><p>${M.esc(M.t('curios.cabinetText'))}</p></div>
          <ul class="cabinet" data-reveal-group>${curios().map(flipCard).join('')}</ul>
        </div></section>`);
      spin(true);
    }
  };

  /* --------------------------------------------------- temporary exhibitions */
  const ORDER = { open: 0, upcoming: 1, ended: 2 };

  function daysNote(item) {
    const status = d.temporaryStatus(item);
    if (status === 'ended') return '';
    const target = new Date((status === 'open' ? item.end : item.start) + 'T23:59:59');
    const days = Math.max(1, Math.ceil((target - Date.now()) / 86400000));
    return `<span class="muted">${M.esc(M.t(status === 'open' ? 'temp.daysLeft' : 'temp.daysUntil', { n: days }))}</span>`;
  }

  const temporary = {
    init() {},
    render() {
      const list = d.temporary.slice().sort((a, b) => ORDER[d.temporaryStatus(a)] - ORDER[d.temporaryStatus(b)]);
      M.anim.swap(content(), `
        <header class="page-hero page-hero--feature">
          <canvas class="ambient" data-ambient="crystals" data-color="#10b981" data-feature="crystal" aria-hidden="true"></canvas>
          <div class="wrap page-hero__content"><div class="page-hero__text">
            <p class="eyebrow">${M.esc(M.t('temp.eyebrow'))}</p>
            <h1 class="title-grad">${M.esc(M.t('nav.temporary'))}</h1>
            <p class="lead">${M.esc(M.t('temp.lead'))}</p>
            <nav class="chips" aria-label="${M.esc(M.t('temp.jump'))}">${list.map((x) => `<a class="chip" href="#${x.id}" style="text-decoration:none;color:inherit">${M.esc(M.L(x).name)}</a>`).join('')}</nav>
          </div></div>
        </header>
        ${list.map((item, i) => {
          const text = M.L(item);
          return `<section class="section section--tight show${i % 2 ? ' section--tint' : ''}" id="${item.id}" style="--accent:${item.color}" aria-labelledby="t-${item.id}"><div class="wrap">
            <div class="banner card card--soft" data-reveal="${i % 2 ? 'clip' : 'depth'}">
              <div>
                <p class="cluster">${M.ui.temporaryBadge(item)}${daysNote(item)}</p>
                <h2 id="t-${item.id}">${M.esc(text.name)}</h2>
                <dl class="facts">
                  <div><dt>${M.icon('layers')}${M.esc(M.t('temp.theme'))}</dt><dd>${M.esc(text.theme)}</dd></div>
                  <div><dt>${M.icon('calendar')}${M.esc(M.t('temp.dates'))}</dt><dd>${M.esc(M.t('temp.period', { from: M.i18n.date(item.start), to: M.i18n.date(item.end) }))}</dd></div>
                </dl>
                <p class="lead">${M.esc(text.desc)}</p>
              </div>
              <div class="banner__art" data-parallax="0.1">${M.thumbs.img(item.model, item.color, M.t('temp.imageAlt', { name: text.name }), 'real', 'float')}</div>
            </div>
            <h3 class="show__related">${M.esc(M.t('temp.related'))}</h3>
            ${M.ui.exhibitGrid(item.exhibits.map(d.get))}
          </div></section>`;
        }).join('')}`);
    }
  };

  M.page = { collections, temporary }[document.body.dataset.page];
})(window.MUSEUM);
