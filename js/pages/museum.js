/* Thematic halls, the achievements catalogue and the exhibit detail page. */
(function (M) {
  const d = M.data;
  const content = () => M.$('#content');

  /* ------------------------------------------------------------------ halls */
  const HALL_SHAPES = { tech: 'cubes', health: 'bubbles', environment: 'rings', space: 'mix', education: 'crystals', humanity: 'bubbles', 'africa-arab': 'rings' };

  function hallStats(hall) {
    const list = d.byHall(hall.id);
    const real = list.filter((e) => e.status === 'real').length;
    return `${M.ui.stat(real, M.t('halls.stat.real'))}
      ${M.ui.stat(list.length - real, M.t('halls.stat.imagined'))}
      <div class="card card--soft stat"><span class="stat__value" data-count="${hall.fact.value}" data-suffix="${M.esc(hall.fact.suffix)}">${M.i18n.number(hall.fact.value)}${M.esc(hall.fact.suffix)}</span><span class="stat__label">${M.esc(M.L(hall.fact.label))}</span></div>`;
  }

  function hallRow(hall, i) {
    const text = M.L(hall);
    const list = d.byHall(hall.id);
    const href = M.pageUrl('halls', { hall: hall.id });
    return `<section class="hall-row hall-theme hall-theme--${hall.id}${i % 2 ? ' hall-row--flip' : ''}" style="--accent:${hall.color}" id="${hall.id}" aria-labelledby="h-${hall.id}">
      <div class="wrap hall-row__inner">
        <div class="hall-row__art" data-reveal="${i % 2 ? 'right' : 'left'}">
          <div class="hall-row__disc" data-spin="120" aria-hidden="true"></div>
          <div data-parallax="0.14">${M.thumbs.img(hall.model, hall.color, M.t('hall.imageAlt', { name: text.name }), 'real', 'hall-row__img float')}</div>
          <span class="hall-row__num" aria-hidden="true">0${i + 1}</span>
        </div>
        <div class="hall-row__text" data-reveal-group>
          <p class="eyebrow">${M.icon(hall.icon)}${M.esc(M.t('halls.hallN', { n: i + 1 }))}</p>
          <h2 id="h-${hall.id}">${M.esc(text.name)}</h2>
          <p class="lead">${M.esc(text.desc)}</p>
          <ul class="chips chips--static">${text.topics.map((t) => `<li class="badge badge--plain">${M.esc(t)}</li>`).join('')}</ul>
          <div>
            <h3 class="hall-row__subtitle">${M.esc(M.t('halls.exhibitsList'))}</h3>
            <ul class="mini-list">${list.slice(0, 4).map((e) => `<li><a href="${M.pageUrl('exhibit', { id: e.id })}"><b>${e.year}</b><span>${M.esc(M.L(e).name)}</span>${e.status === 'imagined' ? M.ui.badge('imagined') : ''}</a></li>`).join('')}</ul>
          </div>
          <div class="grid grid--stats">${hallStats(hall)}</div>
          <p><a class="btn btn--primary" data-magnetic href="${href}">${M.icon('door-open')}${M.esc(M.t('hall.enter'))}<span class="sr-only">: ${M.esc(text.name)}</span></a></p>
        </div>
      </div>
    </section>`;
  }

  function renderHallIndex() {
    M.anim.swap(content(), `
      <header class="page-hero page-hero--feature">
        <canvas class="ambient" data-ambient="mix" data-color="#0ea5e9" data-feature="portal" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('halls.eyebrow'))}</p>
          <h1 class="title-grad">${M.esc(M.t('halls.title'))}</h1>
          <p class="lead">${M.esc(M.t('halls.lead'))}</p>
          <nav class="chips" aria-label="${M.esc(M.t('halls.jump'))}">${d.halls.map((h) => `<a class="chip" href="#${h.id}" style="text-decoration:none;color:inherit">${M.icon(h.icon)}${M.esc(M.L(h).name)}</a>`).join('')}</nav>
        </div></div>
      </header>
      ${d.halls.map(hallRow).join('')}`);
  }

  let hallStatus = 'all';

  function hallGrid(hall) {
    const list = d.byHall(hall.id).filter((e) => hallStatus === 'all' || e.status === hallStatus);
    M.anim.swap(M.$('#hall-grid'), list.length ? M.ui.exhibitGrid(list, { features: true, heading: 'h3' }) : M.ui.empty(M.t('catalog.emptyTitle'), M.t('catalog.emptyText')));
  }

  function renderHall(hall) {
    const text = M.L(hall);
    const index = d.halls.indexOf(hall);
    const prev = d.halls[(index + d.halls.length - 1) % d.halls.length];
    const next = d.halls[(index + 1) % d.halls.length];
    document.title = text.name + ' — MUSEUM 2046 · ' + M.t('meta.aira');
    const regional = hall.regional ? `
      <section class="section section--tight"><div class="wrap">
        <div class="section-head" data-reveal="up"><p class="eyebrow">${M.esc(M.t('africa.eyebrow'))}</p><h2>${M.esc(M.t('africa.title'))}</h2><p>${M.esc(M.t('africa.text'))}</p></div>
        <ol class="impact-strip" data-reveal-group>${d.byHall(hall.id).filter((e) => e.status === 'real').map((e) => `<li class="card card--hover tilt"><span class="impact-strip__year">${e.year}</span><h3><a class="stretched" href="${M.pageUrl('exhibit', { id: e.id })}">${M.esc(M.L(e).name)}</a></h3><p><strong>${M.esc(M.t('exhibit.impact'))} :</strong> ${M.esc(M.L(e).impact)}</p></li>`).join('')}</ol>
      </div></section>` : '';

    M.anim.swap(content(), `
      <div class="hall-theme hall-theme--${hall.id}" style="--accent:${hall.color}">
      <header class="page-hero page-hero--feature page-hero--hall">
        <canvas class="ambient" data-ambient="${HALL_SHAPES[hall.id]}" data-color="${hall.color}" data-feature="${hall.model}" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <ol class="breadcrumbs"><li><a href="${M.pageUrl('home')}">${M.esc(M.t('nav.home'))}</a></li><li><a href="${M.pageUrl('halls')}">${M.esc(M.t('nav.allHalls'))}</a></li><li aria-current="page">${M.esc(text.name)}</li></ol>
          <p class="eyebrow">${M.icon(hall.icon)}${M.esc(M.t('halls.hallN', { n: index + 1 }))} · ${M.esc(text.tagline)}</p>
          <h1>${M.esc(text.name)}</h1>
          <p class="lead">${M.esc(text.desc)}</p>
          <ul class="chips chips--static">${text.topics.map((t) => `<li class="badge badge--plain">${M.esc(t)}</li>`).join('')}</ul>
        </div></div>
      </header>
      <section class="section section--tight"><div class="wrap"><div class="grid grid--stats" data-reveal-group>${hallStats(hall)}</div></div></section>
      ${regional}
      <section class="section section--tight" aria-labelledby="hall-ex"><div class="wrap">
        <div class="section-head section-head--split">
          <div><p class="eyebrow">${M.esc(M.t('halls.exhibitsList'))}</p><h2 id="hall-ex">${M.esc(M.t('halls.inThisHall'))}</h2></div>
          <div class="chips" role="group" aria-label="${M.esc(M.t('catalog.status'))}">${['all', 'real', 'imagined'].map((s) => `<button type="button" class="chip" data-hall-status="${s}" aria-pressed="${hallStatus === s}">${s === 'all' ? M.esc(M.t('common.all')) : M.icon(s === 'real' ? 'badge-check' : 'sparkles') + M.esc(M.t('status.' + s))}</button>`).join('')}</div>
        </div>
        <div id="hall-grid"></div>
        <nav class="pager" aria-label="${M.esc(M.t('halls.other'))}">
          <a class="card card--hover tilt pager__link" href="${M.pageUrl('halls', { hall: prev.id })}">${M.icon('arrow-left', 'icon-dir')}<span><small>${M.esc(M.t('halls.prev'))}</small><strong>${M.esc(M.L(prev).name)}</strong></span></a>
          <a class="card card--hover tilt pager__link pager__link--next" href="${M.pageUrl('halls', { hall: next.id })}"><span><small>${M.esc(M.t('halls.next'))}</small><strong>${M.esc(M.L(next).name)}</strong></span>${M.icon('arrow-right', 'icon-dir')}</a>
        </nav>
      </div></section>
      </div>`);
    hallGrid(hall);
  }

  const halls = {
    init() {
      content().addEventListener('click', (e) => {
        const btn = e.target.closest('[data-hall-status]');
        if (!btn) return;
        hallStatus = btn.dataset.hallStatus;
        M.$$('[data-hall-status]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        hallGrid(d.hall(M.param('hall')));
      });
    },
    render() {
      const hall = d.hall(M.param('hall'));
      if (hall) renderHall(hall); else renderHallIndex();
    }
  };

  /* ------------------------------------------------------------- catalogue */
  const PAGE = 12;
  const defaults = () => ({ q: '', domain: 'all', status: 'all', year: 'all', sort: 'oldest', region: '' });
  let filters = defaults();
  let limit = PAGE;

  function readUrl() {
    const base = defaults();
    Object.keys(base).forEach((k) => { const v = M.param(k); if (v) base[k] = v; });
    return base;
  }
  function writeUrl() {
    const base = defaults();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v !== base[k]) params.set(k, v); });
    const q = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (q ? '?' + q : ''));
  }

  function query() {
    const words = M.fold(filters.q).split(/\s+/).filter(Boolean);
    const list = d.exhibits.filter((e) => {
      if (filters.domain !== 'all' && e.domain !== filters.domain) return false;
      if (filters.status !== 'all' && e.status !== filters.status) return false;
      if (filters.region && !e.africaArab) return false;
      if (filters.year !== 'all') {
        const [from, to] = filters.year.split('-').map(Number);
        if (e.year < from || e.year > (to || from)) return false;
      }
      if (!words.length) return true;
      /* search every language: a visitor may type a name they know in another one */
      const hay = M.fold(['en', 'ar', 'fr'].map((l) => Object.values(e[l]).join(' ')).join(' ') + ' ' + e.year + ' ' + M.L(d.domain(e.domain).name));
      return words.every((w) => hay.includes(w));
    });
    const collator = new Intl.Collator(M.i18n.lang);
    const sorters = { oldest: (a, b) => a.year - b.year, newest: (a, b) => b.year - a.year, name: (a, b) => collator.compare(M.L(a).name, M.L(b).name) };
    return list.sort(sorters[filters.sort] || sorters.oldest);
  }

  function results() {
    const list = query();
    const shown = list.slice(0, limit);
    M.$('#result-count').textContent = M.t('catalog.count', { n: list.length, total: d.exhibits.length });
    M.anim.swap(M.$('#results'), list.length
      ? M.ui.exhibitGrid(shown, { heading: 'h2' }) + (list.length > shown.length ? `<p class="cluster cluster--center" style="margin-top:2.5rem"><button type="button" class="btn" data-more>${M.icon('plus')}${M.esc(M.t('catalog.more', { n: list.length - shown.length }))}</button></p>` : '')
      : M.ui.empty(M.t('catalog.emptyTitle'), M.t('catalog.emptyText'), `<button type="button" class="btn btn--primary" data-clear>${M.icon('rotate-ccw')}${M.esc(M.t('catalog.clear'))}</button>`));
  }

  function option(value, label) { return `<option value="${value}"${filters.year === value || filters.sort === value ? ' selected' : ''}>${M.esc(label)}</option>`; }

  function renderCatalogue() {
    const years = [...new Set(d.exhibits.map((e) => e.year))].sort((a, b) => a - b);
    const domainChip = (id, label, icon) => `<button type="button" class="chip" data-domain="${id}" aria-pressed="${filters.domain === id}">${icon ? M.icon(icon) : ''}${M.esc(label)}</button>`;
    M.anim.swap(content(), `
      <header class="page-hero page-hero--feature">
        <canvas class="ambient" data-ambient="crystals" data-color="#0ea5e9" data-feature="telescope" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('catalog.eyebrow'))}</p>
          <h1 class="title-grad">${M.esc(M.t('catalog.title'))}</h1>
          <p class="lead">${M.esc(M.t('catalog.lead'))}</p>
          <div class="cluster">${M.ui.badge('real')}${M.ui.badge('imagined')}</div>
        </div></div>
      </header>
      <section class="section section--tight" aria-label="${M.esc(M.t('catalog.title'))}"><div class="wrap">
        <form class="card card--glass toolbar" role="search" data-reveal="up">
          <div class="field toolbar__search"><label for="f-q">${M.esc(M.t('catalog.search'))}</label>
            <div class="input-icon">${M.icon('search')}<input class="input" type="search" id="f-q" autocomplete="off" placeholder="${M.esc(M.t('catalog.placeholder'))}" value="${M.esc(filters.q)}"></div></div>
          <div class="field"><label for="f-year">${M.esc(M.t('catalog.year'))}</label>
            <select class="select" id="f-year">${option('all', M.t('catalog.allYears'))}
              <optgroup label="${M.esc(M.t('catalog.periods'))}">${d.periods.map((p) => option(`${p.from}-${p.to}`, `${p.from} – ${p.to}`)).join('')}</optgroup>
              <optgroup label="${M.esc(M.t('catalog.singleYear'))}">${years.map((y) => option(String(y), String(y))).join('')}</optgroup>
            </select></div>
          <div class="field"><label for="f-sort">${M.esc(M.t('catalog.sort'))}</label>
            <select class="select" id="f-sort">${option('oldest', M.t('catalog.oldest'))}${option('newest', M.t('catalog.newest'))}${option('name', M.t('catalog.byName'))}</select></div>
          <fieldset class="toolbar__row"><legend class="field-label">${M.esc(M.t('catalog.domain'))}</legend>
            <div class="chips chips--scroll">${domainChip('all', M.t('common.all'))}${d.domains.map((x) => domainChip(x.id, M.L(x.name), x.icon)).join('')}</div></fieldset>
          <fieldset class="toolbar__row"><legend class="field-label">${M.esc(M.t('catalog.status'))}</legend>
            <div class="chips">${['all', 'real', 'imagined'].map((s) => `<button type="button" class="chip" data-status-filter="${s}" aria-pressed="${filters.status === s}">${s === 'all' ? M.esc(M.t('common.all')) : M.icon(s === 'real' ? 'badge-check' : 'sparkles') + M.esc(M.t('status.' + s))}</button>`).join('')}
              <button type="button" class="chip" data-region aria-pressed="${Boolean(filters.region)}">${M.icon('sunrise')}${M.esc(M.t('catalog.africa'))}</button></div></fieldset>
          <div class="toolbar__foot"><p id="result-count" role="status" aria-live="polite"></p><button type="button" class="btn btn--sm" data-clear>${M.icon('rotate-ccw')}${M.esc(M.t('catalog.clear'))}</button></div>
        </form>
        <div id="results"></div>
      </div></section>`);
    results();
  }

  function apply() { limit = PAGE; writeUrl(); results(); }

  const catalogue = {
    init() {
      filters = readUrl();
      const root = content();
      const typed = M.debounce(apply, 180);
      root.addEventListener('submit', (e) => e.preventDefault());
      root.addEventListener('input', (e) => { if (e.target.id === 'f-q') { filters.q = e.target.value; typed(); } });
      root.addEventListener('change', (e) => {
        if (e.target.id === 'f-year') { filters.year = e.target.value; apply(); }
        if (e.target.id === 'f-sort') { filters.sort = e.target.value; apply(); }
      });
      root.addEventListener('click', (e) => {
        const domain = e.target.closest('[data-domain]');
        const status = e.target.closest('[data-status-filter]');
        if (domain) { filters.domain = domain.dataset.domain; M.$$('[data-domain]').forEach((b) => b.setAttribute('aria-pressed', String(b === domain))); apply(); }
        if (status) { filters.status = status.dataset.statusFilter; M.$$('[data-status-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === status))); apply(); }
        const region = e.target.closest('[data-region]');
        if (region) { filters.region = filters.region ? '' : '1'; region.setAttribute('aria-pressed', String(Boolean(filters.region))); apply(); }
        if (e.target.closest('[data-more]')) {
          const first = limit;
          limit += PAGE;
          results();
          const card = M.$$('#results .stretched')[first];
          if (card) card.focus({ preventScroll: true });
        }
        if (e.target.closest('[data-clear]')) {
          filters = defaults();
          limit = PAGE;
          writeUrl();
          renderCatalogue();
          M.$('#f-q').focus({ preventScroll: true });
        }
      });
    },
    render: renderCatalogue
  };

  /* --------------------------------------------------------- exhibit page */
  let viewer = null;

  function renderExhibit() {
    if (viewer) { viewer.dispose(); viewer = null; }
    const e = d.get(M.param('id'));
    if (!e) {
      M.anim.swap(content(), `<section class="section" style="padding-top:calc(var(--nav-h) + 5rem)"><div class="wrap wrap--narrow"><h1 class="sr-only">${M.esc(M.t('exhibit.notFound'))}</h1>${M.ui.empty(M.t('exhibit.notFound'), M.t('exhibit.notFoundText'), `<a class="btn btn--primary" href="${M.pageUrl('exhibitions')}">${M.esc(M.t('home.featured.all'))}</a>`)}</div></section>`);
      return;
    }
    const text = M.L(e);
    const domain = d.domain(e.domain);
    const hall = d.hall(e.hall);
    const all = d.sorted();
    const i = all.indexOf(e);
    const prev = all[i - 1];
    const next = all[i + 1];
    const related = d.byHall(e.hall).filter((x) => x !== e).sort((a, b) => Math.abs(a.year - e.year) - Math.abs(b.year - e.year)).slice(0, 3);
    const imagined = e.status === 'imagined';
    document.title = text.name + ' — MUSEUM 2046 · ' + M.t('meta.aira');

    const pager = (x, key, cls, arrow) => (x ? `<a class="card card--hover tilt pager__link ${cls}" href="${M.pageUrl('exhibit', { id: x.id })}" rel="${cls ? 'next' : 'prev'}">${cls ? '' : M.icon(arrow, 'icon-dir')}<span><small>${M.esc(M.t(key))} · ${x.year}</small><strong>${M.esc(M.L(x).name)}</strong></span>${cls ? M.icon(arrow, 'icon-dir') : ''}</a>` : '<span></span>');

    M.anim.swap(content(), `
      <article class="exhibit" style="--accent:${domain.color}" data-status="${e.status}">
        <header class="exhibit__hero">
          <canvas class="ambient" data-ambient="${imagined ? 'crystals' : 'bubbles'}" data-color="${imagined ? '#8b6cf0' : domain.color}" aria-hidden="true"></canvas>
          <div class="wrap exhibit__grid">
            <div class="exhibit__meta">
              <ol class="breadcrumbs"><li><a href="${M.pageUrl('exhibitions')}">${M.esc(M.t('nav.achievements'))}</a></li><li><a href="${M.pageUrl('halls', { hall: hall.id })}">${M.esc(M.L(hall).name)}</a></li></ol>
              <div class="cluster">${M.ui.badge(e.status)}<span class="badge badge--plain">${M.icon(domain.icon)}${M.esc(M.L(domain.name))}</span>${e.africaArab ? `<span class="badge badge--plain">${M.icon('sunrise')}${M.esc(M.t('catalog.africa'))}</span>` : ''}</div>
              <p class="exhibit__year">${e.year}</p>
              <h1>${M.esc(text.name)}</h1>
              <p class="lead">${M.esc(text.summary)}</p>
              <p class="cluster btn-row-stretch"><a class="btn btn--primary" href="#story">${M.icon('book-open')}${M.esc(M.t('common.readStory'))}</a><button type="button" class="btn btn--glass" data-ask="${e.id}">${M.icon('message-circle')}${M.esc(M.t('exhibit.ask'))}</button></p>
            </div>
            <div class="exhibit__stage card card--glass" id="viewer" data-reveal="scale"></div>
          </div>
        </header>

        <section class="section section--tight" id="story" aria-labelledby="story-title"><div class="wrap">
          <div class="notice notice--${e.status}" data-reveal="up">${M.icon(imagined ? 'sparkles' : 'badge-check')}
            <div><strong>${M.esc(M.t(imagined ? 'exhibit.imaginedTitle' : 'exhibit.realTitle'))}</strong>
            <p>${M.esc(M.t(imagined ? 'exhibit.imaginedText' : 'exhibit.realText'))}${e.source ? ` <a href="${M.esc(e.source)}" target="_blank" rel="noopener noreferrer">${M.esc(M.t('exhibit.source'))}${M.icon('external-link')}<span class="sr-only"> (${M.esc(M.t('exhibit.newTab'))})</span></a>` : ''}</p></div>
          </div>
          <div class="exhibit__story">
            <div data-reveal="up"><h2 id="story-title">${M.esc(M.t('exhibit.story'))}</h2><p class="exhibit__text">${M.esc(text.story)}</p></div>
            <div class="stack" data-reveal-group>
              <section class="card card--hover"><span class="card-icon">${M.icon('puzzle')}</span><h3>${M.esc(M.t(imagined ? 'exhibit.problemImagined' : 'exhibit.problem'))}</h3><p>${M.esc(text.problem)}</p></section>
              <section class="card card--hover card--soft"><span class="card-icon">${M.icon('earth')}</span><h3>${M.esc(M.t(imagined ? 'exhibit.impactImagined' : 'exhibit.impact'))}</h3><p>${M.esc(text.impact)}</p></section>
            </div>
          </div>
          <div class="yearline" data-reveal="clip">
            <div class="yearline__track"><span class="yearline__future"></span><i style="inset-inline-start:${((e.year - 2006) / 40) * 100}%"></i></div>
            <div class="yearline__labels"><span>2006</span><a href="${M.pageUrl('timeline', { year: e.year })}">${M.esc(M.t('exhibit.onTimeline', { year: e.year }))}</a><span>2046</span></div>
          </div>
          <nav class="pager" aria-label="${M.esc(M.t('exhibit.pager'))}">${pager(prev, 'common.previous', '', 'arrow-left')}${pager(next, 'common.next', 'pager__link--next', 'arrow-right')}</nav>
        </div></section>

        <section class="section section--tint section--tight" aria-labelledby="related-title"><div class="wrap">
          <div class="section-head section-head--split"><div><p class="eyebrow">${M.esc(M.L(hall).name)}</p><h2 id="related-title">${M.esc(M.t('exhibit.related'))}</h2></div><a class="btn" href="${M.pageUrl('halls', { hall: hall.id })}">${M.esc(M.t('hall.enter'))}${M.icon('arrow-right', 'icon-dir')}</a></div>
          ${M.ui.exhibitGrid(related)}
        </div></section>
      </article>`);
    viewer = M.viewer.create(M.$('#viewer'), { model: e.model, color: domain.color, status: e.status, label: text.name });
  }

  const exhibit = {
    init() {
      content().addEventListener('click', (e) => {
        const ask = e.target.closest('[data-ask]');
        if (ask && window.Aira) window.Aira.help('explain');
      });
    },
    render: renderExhibit
  };

  M.page = { halls, exhibitions: catalogue, exhibit }[document.body.dataset.page];
})(window.MUSEUM);
