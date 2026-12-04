/* Interactive 2006–2046 timeline: a year explorer with a live 3D object, and the
   whole line to walk through, with real history and fiction clearly separated. */
(function (M) {
  const d = M.data;
  const content = () => M.$('#content');
  let year = 2006;
  let viewer = null;
  let progressTrigger = null;

  const eventsOf = (y) => d.timeline().filter((e) => e.year === y);
  const periodOf = (y) => d.periods.find((p) => y >= p.from && y <= p.to);
  const years = () => Array.from({ length: 41 }, (_, i) => 2006 + i);
  const statusOf = (y) => (y > d.YEAR_NOW ? 'imagined' : 'real');

  function eventHTML(e, i, active) {
    const domain = d.domain(e.domain);
    return `<li><article class="card card--hover year-event${active ? ' is-active' : ''}" data-status="${e.status}" style="--accent:${domain.color}">
      <div class="cluster">${M.ui.badge(e.status)}<span class="badge badge--plain">${M.icon(domain.icon)}${M.esc(M.L(domain.name))}</span></div>
      <h3>${M.esc(M.L(e).name)}</h3>
      <p>${M.esc(M.L(e).summary)}</p>
      <div class="cluster">
        <button type="button" class="btn btn--sm" data-show="${i}" aria-pressed="${active}">${M.icon('rotate-3d')}${M.esc(M.t('timeline.show3d'))}</button>
        ${e.exhibitId ? `<a class="text-link" href="${M.pageUrl('exhibit', { id: e.exhibitId })}">${M.esc(M.t('common.readStory'))}${M.icon('arrow-right', 'icon-dir')}</a>` : ''}
      </div>
    </article></li>`;
  }

  function show(index) {
    const e = eventsOf(year)[index];
    const color = d.domain(e.domain).color;
    const next = { model: e.model, color, status: e.status, label: M.L(e).name };
    if (viewer) viewer.set(next); else viewer = M.viewer.create(M.$('#year-viewer'), next);
    M.$('#year-caption').textContent = M.L(e).name;
  }

  function select(next, { focus = false, scroll = true } = {}) {
    year = M.clamp(Math.round(next), 2006, 2046);
    const period = periodOf(year);
    const list = eventsOf(year);
    const status = statusOf(year);
    M.$$('.year-dot').forEach((b) => {
      const on = Number(b.dataset.year) === year;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on) {
        if (scroll) {
          const track = M.$('.years');
          const delta = b.getBoundingClientRect().left + b.offsetWidth / 2 - (track.getBoundingClientRect().left + track.clientWidth / 2);
          track.scrollBy({ left: delta, behavior: M.reducedMotion() ? 'auto' : 'smooth' });
        }
        if (focus) b.focus({ preventScroll: true });
      }
    });
    M.$$('[data-period]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.period === period.id)));
    const explorer = M.$('.explorer');
    explorer.dataset.status = status;
    M.$('#year-title').textContent = year;
    M.$('#year-period').textContent = `${period.from} – ${period.to} · ${M.L(period.name)}`;
    M.$('#year-badge').innerHTML = M.ui.badge(status);
    M.$('[data-step="-1"]').disabled = year === 2006;
    M.$('[data-step="1"]').disabled = year === 2046;
    M.$('#year-events').innerHTML = list.map((e, i) => eventHTML(e, i, i === 0)).join('');
    if (window.gsap && !M.reducedMotion()) {
      window.gsap.fromTo('#year-events > li, #year-title', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out', clearProps: 'all' });
    }
    show(0);
    window.history.replaceState(null, '', window.location.pathname + '?year=' + year);
    M.emit('year', { year, status, events: list });
  }

  function yearStrip() {
    return d.periods.map((p) => `<div class="years__period" role="presentation" data-group="${p.id}">
      <span class="years__label" aria-hidden="true">${p.from}–${p.to}</span>
      <div class="years__dots" role="presentation">${years().filter((y) => y >= p.from && y <= p.to).map((y) => `<button type="button" role="tab" class="year-dot" data-year="${y}" data-status="${statusOf(y)}" aria-selected="false" aria-controls="year-panel" aria-label="${y} — ${M.esc(M.t('status.' + statusOf(y)))}, ${M.esc(M.t('timeline.events', { n: eventsOf(y).length }))}" tabindex="-1"><i></i><span>${y}</span></button>`).join('')}</div>
    </div>`).join('');
  }

  function wholeLine() {
    return d.periods.map((p) => {
      const items = d.timeline().filter((e) => e.year >= p.from && e.year <= p.to);
      let gate = false;
      return `<section class="era" id="${p.id}" aria-labelledby="${p.id}-t">
        <header class="era__head" data-reveal="scale"><p class="era__range">${p.from} – ${p.to}</p><h3 id="${p.id}-t">${M.esc(M.L(p.name))}</h3></header>
        <ol class="line">${items.map((e) => {
          let divider = '';
          if (!gate && e.year > d.YEAR_NOW && p.from <= d.YEAR_NOW) {
            gate = true;
            divider = `<li class="line__gate" data-reveal="scale"><span>${M.icon('door-open')}${M.esc(M.t('timeline.gate'))}</span></li>`;
          }
          const domain = d.domain(e.domain);
          const link = e.exhibitId ? M.pageUrl('exhibit', { id: e.exhibitId }) : null;
          return `${divider}<li class="line__item" data-status="${e.status}" style="--accent:${domain.color}">
            <span class="line__node" aria-hidden="true"></span>
            <article class="card card--hover tilt line__card" data-reveal="${items.indexOf(e) % 2 ? 'right' : 'left'}">
              <div class="line__media">${M.thumbs.img(e.model, domain.color, '', e.status)}</div>
              <div><p class="line__year">${e.year}</p>${M.ui.badge(e.status)}
                <h4>${link ? `<a class="stretched" href="${link}">${M.esc(M.L(e).name)}</a>` : M.esc(M.L(e).name)}</h4>
                <p class="line__text">${M.esc(M.L(e).summary)}</p></div>
            </article></li>`;
        }).join('')}</ol>
      </section>`;
    }).join('');
  }

  function render() {
    if (viewer) { viewer.dispose(); viewer = null; }
    if (progressTrigger) { progressTrigger.kill(); progressTrigger = null; }
    M.anim.swap(content(), `
      <header class="page-hero page-hero--center">
        <canvas class="ambient" data-ambient="rings" data-color="#0ea5e9" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('timeline.eyebrow'))}</p>
          <h1><span class="title-grad">${M.esc(M.t('timeline.title'))}</span> <bdi class="title-grad nowrap" dir="ltr">2006 – 2046</bdi></h1>
          <p class="lead">${M.esc(M.t('timeline.lead'))}</p>
          <div class="cluster cluster--center">${M.ui.badge('real')}<span class="muted">2006 – 2026</span>${M.ui.badge('imagined')}<span class="muted">2027 – 2046</span></div>
        </div></div>
      </header>

      <section class="section section--tight" aria-labelledby="explorer-title"><div class="wrap">
        <h2 id="explorer-title" class="sr-only">${M.esc(M.t('timeline.explorer'))}</h2>
        <div class="chips cluster--center periods" role="group" aria-label="${M.esc(M.t('timeline.decades'))}">${d.periods.map((p) => `<button type="button" class="chip" data-period="${p.id}" aria-pressed="false">${p.from} – ${p.to}</button>`).join('')}</div>
        <div class="years" role="tablist" aria-label="${M.esc(M.t('timeline.pick'))}" data-lenis-prevent-wheel>${yearStrip()}</div>
        <div class="explorer card" id="year-panel" role="tabpanel" aria-labelledby="year-title">
          <div class="explorer__info">
            <p class="explorer__period" id="year-period"></p>
            <div class="explorer__year"><button type="button" class="icon-btn" data-step="-1" aria-label="${M.esc(M.t('timeline.prevYear'))}">${M.icon('chevron-left', 'icon-dir')}</button><h3 id="year-title" aria-live="polite"></h3><button type="button" class="icon-btn" data-step="1" aria-label="${M.esc(M.t('timeline.nextYear'))}">${M.icon('chevron-right', 'icon-dir')}</button></div>
            <p id="year-badge"></p>
            <ul id="year-events" class="stack" data-lenis-prevent></ul>
          </div>
          <figure class="explorer__stage"><div id="year-viewer"></div><figcaption id="year-caption"></figcaption></figure>
        </div>
      </div></section>

      <section class="section section--tint" aria-labelledby="walk-title"><div class="wrap">
        <div class="section-head section-head--center" data-reveal="up"><p class="eyebrow">${M.esc(M.t('timeline.walkEyebrow'))}</p><h2 id="walk-title">${M.esc(M.t('timeline.walk'))}</h2></div>
        <div class="walk"><div class="walk__progress" aria-hidden="true"><i></i></div>${wholeLine()}</div>
      </div></section>`);
    select(year, { scroll: false });
    requestAnimationFrame(() => {
      const on = M.$('.year-dot[aria-selected="true"]');
      const track = M.$('.years');
      if (on && track) track.scrollBy({ left: on.getBoundingClientRect().left - track.getBoundingClientRect().left - track.clientWidth / 2 });
    });
    if (M.anim.enabled()) {
      const bar = M.$('.walk__progress i');
      progressTrigger = window.ScrollTrigger.create({ trigger: '.walk', start: 'top 60%', end: 'bottom 60%', onUpdate: (s) => { bar.style.transform = `scaleY(${s.progress})`; } });
    }
  }

  M.page = {
    init() {
      const asked = Number(M.param('year'));
      if (asked >= 2006 && asked <= 2046) year = asked;
      const root = content();
      root.addEventListener('click', (e) => {
        const dot = e.target.closest('.year-dot');
        const step = e.target.closest('[data-step]');
        const period = e.target.closest('[data-period]');
        const shown = e.target.closest('[data-show]');
        if (dot) select(Number(dot.dataset.year));
        if (step) select(year + Number(step.dataset.step));
        if (period) select(d.periods.find((p) => p.id === period.dataset.period).from);
        if (shown) {
          M.$$('[data-show]').forEach((b) => { b.setAttribute('aria-pressed', String(b === shown)); b.closest('.year-event').classList.toggle('is-active', b === shown); });
          show(Number(shown.dataset.show));
          if (window.innerWidth < 1024) M.anim.scrollTo(M.$('.explorer__stage'));
        }
      });
      root.addEventListener('keydown', (e) => {
        if (!e.target.closest('.year-dot')) return;
        const forward = M.isRTL() ? 'ArrowLeft' : 'ArrowRight';
        const back = M.isRTL() ? 'ArrowRight' : 'ArrowLeft';
        const map = { [forward]: year + 1, [back]: year - 1, Home: 2006, End: 2046, PageDown: year + 10, PageUp: year - 10 };
        if (e.key in map) { e.preventDefault(); select(map[e.key], { focus: true }); }
      });
    },
    render
  };
})(window.MUSEUM);
