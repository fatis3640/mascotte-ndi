/* Guided tours: an introduction, a walk from stop to stop with a 3D object in each
   "room", a progress indicator, previous / next / end controls and a farewell. */
(function (M) {
  const d = M.data;
  const content = () => M.$('#content');
  let tour = null;
  let step = -1;          /* -1 introduction · 0…n-1 stops · n farewell */
  let furthest = -1;
  let viewer = null;

  function disposeViewer() { if (viewer) { viewer.dispose(); viewer = null; } }

  function url() {
    const p = new URLSearchParams();
    if (tour) p.set('tour', tour.id);
    if (tour && step >= 0 && step < tour.stops.length) p.set('stop', step + 1);
    window.history.replaceState(null, '', window.location.pathname + (tour ? '?' + p : ''));
  }

  function renderList() {
    disposeViewer();
    M.anim.swap(content(), `
      <header class="page-hero page-hero--feature">
        <canvas class="ambient" data-ambient="cubes" data-color="#0ea5e9" data-feature="people" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('tours.eyebrow'))}</p>
          <h1 class="title-grad">${M.esc(M.t('nav.tours'))}</h1>
          <p class="lead">${M.esc(M.t('tours.lead'))}</p>
        </div></div>
      </header>
      <section class="section section--tight" aria-label="${M.esc(M.t('tours.choose'))}"><div class="wrap">
        <div class="tour-grid" data-reveal-group>${d.tours.map((t) => M.ui.tourCard(t).replace(/<h3>/, '<h2 class="h3">').replace(/<\/h3>/, '</h2>')).join('')}</div>
      </div></section>`);
  }

  function frame() {
    const text = M.L(tour);
    document.title = text.name + ' — MUSEUM 2046 · ' + M.t('meta.aira');
    M.anim.swap(content(), `
      <section class="tour" style="--accent:${tour.color}" aria-labelledby="tour-name">
        <canvas class="ambient" data-ambient="rings" data-color="${tour.color}" aria-hidden="true"></canvas>
        <div class="wrap tour__wrap">
          <div class="tour__bar">
            <div><ol class="breadcrumbs"><li><a href="${M.pageUrl('guided-tours')}">${M.esc(M.t('nav.tours'))}</a></li></ol><h1 id="tour-name">${M.esc(text.name)}</h1></div>
            <button type="button" class="btn btn--sm btn--glass" data-end>${M.icon('x')}${M.esc(M.t('tours.end'))}</button>
          </div>
          <div class="tour__progress">
            <div class="tour__meter" role="progressbar" aria-label="${M.esc(M.t('tours.progress'))}" aria-valuemin="0" aria-valuemax="${tour.stops.length}" aria-valuenow="0"><i></i></div>
            <ol class="tour__dots">${tour.stops.map((s, i) => `<li><button type="button" data-go="${i}" aria-label="${M.esc(M.t('tours.stopN', { n: i + 1, total: tour.stops.length }))}: ${M.esc(M.L(d.get(s.id)).name)}">${i + 1}</button></li>`).join('')}</ol>
          </div>
          <div class="tour__room">
            <div class="tour__stage card card--glass"><div class="tour__arch" aria-hidden="true"></div><div id="tour-viewer"></div></div>
            <div class="tour__story card" id="tour-story" tabindex="0" aria-live="polite" data-lenis-prevent></div>
          </div>
          <div class="tour__controls">
            <button type="button" class="btn" data-prev>${M.icon('arrow-left', 'icon-dir')}${M.esc(M.t('common.previous'))}</button>
            <p id="tour-count" class="muted"></p>
            <button type="button" class="btn btn--primary" data-next></button>
          </div>
        </div>
      </section>`);
  }

  function storyHTML() {
    const text = M.L(tour);
    const n = tour.stops.length;
    if (step < 0) {
      return `<p class="eyebrow">${M.esc(M.t('tours.intro'))}</p><h2>${M.esc(text.name)}</h2><p class="lead">${M.esc(text.intro)}</p>
        <div class="cluster"><span class="badge badge--plain">${M.icon('map-pin')}${M.esc(M.t('tours.stops', { n }))}</span><span class="badge badge--plain">${M.icon('clock')}${M.esc(M.t('tours.minutes', { n: tour.minutes }))}</span></div>
        <ol class="tour__plan">${tour.stops.map((s) => { const e = d.get(s.id); return `<li><b>${e.year}</b><span>${M.esc(M.L(e).name)}</span>${e.status === 'imagined' ? M.ui.badge('imagined') : ''}</li>`; }).join('')}</ol>`;
    }
    if (step >= n) {
      return `<p class="eyebrow">${M.esc(M.t('tours.farewellEyebrow'))}</p><h2>${M.esc(M.t(furthest >= n - 1 ? 'tours.farewell' : 'tours.farewellEarly'))}</h2>
        <p class="lead">${M.esc(M.t('tours.farewellText', { n: Math.max(furthest + 1, 0), total: n }))}</p>
        <ul class="mini-list">${tour.stops.map((s) => { const e = d.get(s.id); return `<li><a href="${M.pageUrl('exhibit', { id: e.id })}"><b>${e.year}</b><span>${M.esc(M.L(e).name)}</span></a></li>`; }).join('')}</ul>
        <div class="cluster btn-row-stretch"><a class="btn btn--primary" href="${M.pageUrl('guided-tours')}">${M.icon('route')}${M.esc(M.t('tours.another'))}</a><a class="btn" href="${M.pageUrl('future-lab')}">${M.icon('lightbulb')}${M.esc(M.t('nav.future'))}</a></div>`;
    }
    const s = tour.stops[step];
    const e = d.get(s.id);
    return `<div class="cluster">${M.ui.badge(e.status)}<span class="badge badge--plain">${e.year}</span></div>
      <h2>${M.esc(M.L(e).name)}</h2>
      <blockquote class="tour__note">${M.icon('quote')}<p>${M.esc(M.L(s.note))}</p></blockquote>
      <p>${M.esc(M.L(e).story)}</p>
      <p><strong>${M.esc(M.t(e.status === 'imagined' ? 'exhibit.impactImagined' : 'exhibit.impact'))} :</strong> ${M.esc(M.L(e).impact)}</p>
      <p><a class="text-link" href="${M.pageUrl('exhibit', { id: e.id })}">${M.esc(M.t('tours.fullStory'))}${M.icon('arrow-right', 'icon-dir')}</a></p>`;
  }

  /* direction: +1 walking forward, -1 walking back, 0 no walk */
  function paint(direction = 0) {
    const n = tour.stops.length;
    const story = M.$('#tour-story');
    story.innerHTML = storyHTML();
    story.scrollTop = 0;
    const stopIndex = M.clamp(step, 0, n - 1);
    const e = d.get(tour.stops[stopIndex].id);
    const showing = step < 0 || step >= n
      ? { model: tour.model, color: tour.color, status: 'real', label: M.L(tour).name }
      : { model: e.model, color: d.domain(e.domain).color, status: e.status, label: M.L(e).name };
    if (viewer) viewer.set(showing); else viewer = M.viewer.create(M.$('#tour-viewer'), showing);

    const done = M.clamp(step + 1, 0, n);
    const meter = M.$('.tour__meter');
    meter.setAttribute('aria-valuenow', String(done));
    meter.firstElementChild.style.transform = `scaleX(${done / n})`;
    M.$$('[data-go]').forEach((b, i) => {
      if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('is-visited', i <= furthest);
    });
    M.$('#tour-count').textContent = step >= 0 && step < n ? M.t('tours.stopN', { n: step + 1, total: n }) : '';
    M.$('[data-prev]').disabled = step < 0;
    const next = M.$('[data-next]');
    next.hidden = step >= n;
    const label = step < 0 ? M.t('tours.begin') : step === n - 1 ? M.t('tours.finish') : M.t('common.next');
    next.innerHTML = M.esc(label) + M.icon(step === n - 1 ? 'flag' : 'arrow-right', step === n - 1 ? '' : 'icon-dir');
    M.$('[data-end]').hidden = step >= n;
    M.$('.tour').classList.toggle('is-imagined', step >= 0 && step < n && e.status === 'imagined');

    if (direction && window.gsap && !M.reducedMotion()) {
      const side = direction * (M.isRTL() ? -1 : 1);
      window.gsap.fromTo(story, { x: 90 * side, autoAlpha: 0, rotationY: -14 * side, transformPerspective: 1100 }, { x: 0, autoAlpha: 1, rotationY: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' });
      window.gsap.fromTo('.tour__arch', { scale: 0.55, autoAlpha: 1 }, { scale: 1.7, autoAlpha: 0, duration: 1.1, ease: 'power2.out' });
    }
    url();
  }

  function go(next, { focus = false } = {}) {
    const n = tour.stops.length;
    const target = M.clamp(next, -1, n);
    const direction = Math.sign(target - step);
    step = target;
    if (step < n) furthest = Math.max(furthest, step);
    if (step === n && furthest >= n - 1) {
      const done = M.store.getJSON('toursDone', []);
      if (!done.includes(tour.id)) { done.push(tour.id); M.store.setJSON('toursDone', done); M.ui.toast(M.t('tours.savedDone'), 'trophy'); }
      M.emit('tourDone', { tour: tour.id });
    }
    paint(direction);
    const story = M.$('#tour-story');
    if (focus) story.focus({ preventScroll: true });
    if (story.getBoundingClientRect().top < 0 || window.innerWidth < 1024) M.anim.scrollTo(M.$('.tour__progress'));
  }

  M.page = {
    init() {
      tour = d.tour(M.param('tour')) || null;
      if (tour) {
        const asked = Number(M.param('stop'));
        if (asked >= 1 && asked <= tour.stops.length) { step = asked - 1; furthest = step; }
      }
      content().addEventListener('click', (e) => {
        if (!tour) return;
        const goTo = e.target.closest('[data-go]');
        if (e.target.closest('[data-next]')) go(step + 1);
        if (e.target.closest('[data-prev]')) go(step - 1);
        if (e.target.closest('[data-end]')) go(tour.stops.length, { focus: true });
        if (goTo) go(Number(goTo.dataset.go));
      });
      document.addEventListener('keydown', (e) => {
        if (!tour || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.target.closest('input, textarea, select, canvas, dialog, .panel')) return;
        if (e.key === (M.isRTL() ? 'ArrowLeft' : 'ArrowRight') && step < tour.stops.length) go(step + 1);
        if (e.key === (M.isRTL() ? 'ArrowRight' : 'ArrowLeft') && step > -1) go(step - 1);
      });
    },
    render() {
      if (!tour) { renderList(); return; }
      disposeViewer();
      frame();
      paint(0);
    }
  };
})(window.MUSEUM);
