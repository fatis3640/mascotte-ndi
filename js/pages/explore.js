/* Explore: what the museum holds, a three-dimensional floor plan, the ways to
   visit it, its collection in figures and a doorway into the halls. */
(function (M) {
  const d = M.data;
  const content = () => M.$('#content');
  let triggers = [];

  const WAYS = [
    ['halls', 'landmark', 'nav.allHalls', 'explore.way.halls', 'left'],
    ['timeline', 'history', 'nav.timeline', 'explore.way.timeline', 'up'],
    ['guided-tours', 'route', 'nav.tours', 'explore.way.tours', 'right'],
    ['collections', 'puzzle', 'nav.collections', 'explore.way.collections', 'depth'],
    ['temporary', 'timer', 'nav.temporary', 'explore.way.temporary', 'scale'],
    ['future-lab', 'lightbulb', 'nav.future', 'explore.way.future', 'rotate']
  ];
  /* position of each hall on the 3 × 3 floor plan; the centre is the atrium */
  const PLAN = { tech: [1, 1], health: [2, 1], environment: [3, 1], space: [3, 2], education: [3, 3], humanity: [2, 3], 'africa-arab': [1, 2] };

  function bar(label, real, imagined, max) {
    return `<li class="bar">
      <span>${M.esc(label)}</span>
      <span class="bar__track" aria-hidden="true">${real ? `<span class="bar__fill" style="width:${(real / max) * 100}%"></span>` : ''}${imagined ? `<span class="bar__fill bar__fill--imagined" style="width:${(imagined / max) * 100}%"></span>` : ''}</span>
      <span class="bar__num" aria-hidden="true">${real + imagined}</span>
      <span class="sr-only">${M.esc(M.t('explore.chart.value', { real, imagined }))}</span>
    </li>`;
  }

  function chart(titleKey, rows) {
    const max = Math.max(...rows.map((r) => r[1] + r[2]));
    return `<figure class="card chart" data-reveal="up"><figcaption><h3>${M.esc(M.t(titleKey))}</h3></figcaption><ul class="bars">${rows.map((r) => bar(r[0], r[1], r[2], max)).join('')}</ul></figure>`;
  }

  const split = (list) => [list.filter((e) => e.status === 'real').length, list.filter((e) => e.status === 'imagined').length];

  function floorPlan() {
    const rooms = d.halls.map((h) => {
      const [col, row] = PLAN[h.id];
      return `<li style="grid-column:${col};grid-row:${row};--accent:${h.color}"><a class="room" href="${M.pageUrl('halls', { hall: h.id })}" data-hall="${h.id}">
        <span class="room__label">${M.icon(h.icon)}<span>${M.esc(M.L(h).name)}</span><small>${M.esc(M.t('explore.items', { n: d.byHall(h.id).length }))}</small></span></a></li>`;
    }).join('');
    return `<ul class="plan__floor">${rooms}
      <li class="plan__atrium" style="grid-column:2;grid-row:2" aria-hidden="true"><span class="plan__ring"></span><span class="room__label"><b>2046</b></span></li>
      <li class="plan__door" style="grid-column:1;grid-row:3"><a class="room room--door" href="${M.pageUrl('future-lab')}" style="--accent:#8b6cf0"><span class="room__label">${M.icon('lightbulb')}<span>${M.esc(M.t('nav.future'))}</span></span></a></li>
    </ul>`;
  }

  function render() {
    triggers.forEach((t) => t.kill());
    triggers = [];
    const real = d.exhibits.filter((e) => e.status === 'real');
    const stats = [
      [d.exhibits.length, 'explore.stat.exhibits'], [real.length, 'explore.stat.real'], [d.exhibits.length - real.length, 'explore.stat.imagined'],
      [d.halls.length, 'explore.stat.halls'], [d.tours.length, 'explore.stat.tours'], [41, 'explore.stat.years']
    ];
    const sample = (id) => M.ui.exhibitCard(d.get(id));

    M.anim.swap(content(), `
      <header class="page-hero page-hero--feature">
        <canvas class="ambient" data-ambient="mix" data-color="#0ea5e9" data-feature="globe" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('explore.eyebrow'))}</p>
          <h1 class="title-grad">${M.esc(M.t('explore.title'))}</h1>
          <p class="lead">${M.esc(M.t('explore.lead'))}</p>
          <div class="cluster btn-row-stretch"><a class="btn btn--primary" href="#plan">${M.icon('map-pin')}${M.esc(M.t('explore.toPlan'))}</a><a class="btn btn--glass" href="${M.pageUrl('guided-tours')}">${M.icon('route')}${M.esc(M.t('nav.tours'))}</a></div>
        </div></div>
      </header>

      <section class="section section--tight" aria-labelledby="figures-title"><div class="wrap">
        <h2 id="figures-title" class="sr-only">${M.esc(M.t('explore.figures'))}</h2>
        <div class="grid grid--stats" data-reveal-group>${stats.map(([n, key]) => M.ui.stat(n, M.t(key))).join('')}</div>
      </div></section>

      <section class="section" id="plan" aria-labelledby="plan-title"><div class="wrap">
        <div class="section-head section-head--center" data-reveal="up"><p class="eyebrow">${M.esc(M.t('explore.planEyebrow'))}</p><h2 id="plan-title">${M.esc(M.t('explore.plan'))}</h2><p>${M.esc(M.t('explore.planText'))}</p></div>
        <div class="plan">${floorPlan()}</div>
      </div></section>

      <section class="section section--tint" aria-labelledby="ways-title"><div class="wrap">
        <div class="section-head" data-reveal="left"><p class="eyebrow">${M.esc(M.t('explore.waysEyebrow'))}</p><h2 id="ways-title">${M.esc(M.t('explore.ways'))}</h2></div>
        <div class="grid grid--3">${WAYS.map(([page, icon, title, text, from]) => `<article class="card card--hover tilt way" data-reveal="${from}"><span class="card-icon">${M.icon(icon)}</span><h3><a class="stretched" href="${M.pageUrl(page)}">${M.esc(M.t(title))}</a></h3><p>${M.esc(M.t(text))}</p><span class="text-link" aria-hidden="true">${M.esc(M.t('common.discover'))}${M.icon('arrow-right', 'icon-dir')}</span></article>`).join('')}</div>
      </div></section>

      <section class="section" aria-labelledby="charts-title"><div class="wrap">
        <div class="section-head section-head--center" data-reveal="up"><p class="eyebrow">${M.esc(M.t('explore.chartsEyebrow'))}</p><h2 id="charts-title">${M.esc(M.t('explore.charts'))}</h2></div>
        <div class="legend legend--center"><span><i style="background:var(--grad-sky)"></i>${M.esc(M.t('status.real'))}</span><span><i class="bar__fill--imagined"></i>${M.esc(M.t('status.imagined'))}</span></div>
        <div class="grid grid--2 charts">
          ${chart('explore.chart.domains', d.domains.map((x) => [M.L(x.name), ...split(d.exhibits.filter((e) => e.domain === x.id))]))}
          ${chart('explore.chart.periods', d.periods.map((p) => [`${p.from}–${p.to}`, ...split(d.exhibits.filter((e) => e.year >= p.from && e.year <= p.to))]))}
        </div>
      </div></section>

      <section class="section section--tint" aria-labelledby="read-title"><div class="wrap">
        <div class="read">
          <div data-reveal="left"><p class="eyebrow">${M.esc(M.t('explore.readEyebrow'))}</p><h2 id="read-title">${M.esc(M.t('explore.read'))}</h2>
            <p class="lead">${M.esc(M.t('explore.readText'))}</p>
            <ul class="read__keys"><li>${M.ui.badge('real')}<span>${M.esc(M.t('explore.readReal'))}</span></li><li>${M.ui.badge('imagined')}<span>${M.esc(M.t('explore.readImagined'))}</span></li></ul></div>
          <div class="read__pair" data-reveal-group>${sample('hope-probe')}${sample(d.exhibits.find((e) => e.status === 'imagined' && e.domain === 'space').id)}</div>
        </div>
      </div></section>

      <section class="doorway" aria-labelledby="door-title">
        <div class="doorway__light" aria-hidden="true"></div>
        <div class="wrap doorway__content">
          <h2 id="door-title">${M.esc(M.t('explore.door'))}</h2>
          <ul class="doorway__halls">${d.halls.map((h) => `<li style="--accent:${h.color}"><a class="chip" href="${M.pageUrl('halls', { hall: h.id })}">${M.icon(h.icon)}${M.esc(M.L(h).name)}</a></li>`).join('')}</ul>
          <a class="btn btn--primary" href="${M.pageUrl('halls')}" data-magnetic>${M.icon('door-open')}${M.esc(M.t('explore.enter'))}</a>
        </div>
      </section>`);

    if (!M.anim.enabled()) return;
    const gsap = window.gsap;
    if (!M.isSmall()) {
      /* the floor plan turns to face the visitor while it scrolls into place */
      triggers.push(gsap.fromTo('.plan__floor', { '--tilt': '64deg', '--turn': '-52deg', '--size': 0.82 }, { '--tilt': '50deg', '--turn': '-34deg', '--size': 1, ease: 'none', scrollTrigger: { trigger: '.plan', start: 'top bottom', end: 'center 45%', scrub: 0.6 } }).scrollTrigger);
    }
    triggers.push(gsap.fromTo('.doorway__light', { clipPath: 'circle(6% at 50% 50%)' }, { clipPath: 'circle(85% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: '.doorway', start: 'top 85%', end: 'center 50%', scrub: 0.5 } }).scrollTrigger);
  }

  M.page = { render };
})(window.MUSEUM);
