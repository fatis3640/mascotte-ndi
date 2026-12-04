/* Home page: the scroll-driven time journey and the museum lobby below it. */
(function (M) {
  const YEARS = [2006, 2010, 2020, 2026, 2031, 2041, 2046];
  const RANGES = [null, '2006 – 2015', '2016 – 2025', '2026', '2027 – 2035', '2036 – 2046', '2046'];
  const HIGHLIGHTS = { 1: ['ips-cells', 'm-pesa', 'curiosity'], 2: ['alphago', 'zipline-rwanda', 'webb'], 4: ['green-corridor', 'water-libraries', 'grown-organs'], 5: ['mars-home', 'sight-lens', 'ocean-return'] };
  const FEATURED = ['yaghi-mof', 'black-hole', 'crispr', 'artemis-ii', 'hope-probe', 'museum-2046'];

  let journey = null;
  let trigger = null;
  let root = null;
  let scenes = [];
  let dots = [];
  let yearEl = null;
  let activeStage = -1;
  let position = 0;

  const isStatic = () => !M.anim.enabled();

  function highlights(i) {
    return `<ul class="journey__links">${HIGHLIGHTS[i].map((id) => {
      const e = M.data.get(id);
      const domain = M.data.domain(e.domain);
      return `<li><a href="${M.pageUrl('exhibit', { id })}"><span class="journey__thumb" style="--accent:${domain.color}">${M.thumbs.img(e.model, domain.color, '', e.status)}</span><span><b>${e.year}</b>${M.esc(M.L(e).name)}</span>${M.icon('arrow-right', 'icon-dir')}</a></li>`;
    }).join('')}</ul>`;
  }

  function scene(i) {
    if (i === 0) {
      return `<div class="journey__scene journey__scene--hero" data-scene-index="0"><div class="journey__panel">
        <p class="eyebrow">${M.esc(M.t('home.eyebrow'))}</p>
        <h1 class="hero-title"><span>MUSEUM</span> <span class="title-grad">2046</span></h1>
        <p class="hero-tagline">${M.esc(M.t('home.tagline'))}</p>
        <p class="lead">${M.esc(M.t('home.desc'))}</p>
        <div class="cluster btn-row-stretch">
          <a class="btn btn--primary" data-magnetic href="${M.pageUrl('explore')}">${M.icon('compass')}${M.esc(M.t('home.explore'))}</a>
          <button type="button" class="btn btn--glass" data-magnetic data-goto="1">${M.icon('history')}${M.esc(M.t('home.journey'))}</button>
        </div>
      </div></div>`;
    }
    const imagined = i === 4 || i === 5;
    let extra = '';
    if (HIGHLIGHTS[i]) extra = highlights(i);
    if (i === 3) extra = `<div class="cluster cluster--center">${M.ui.badge('real')}${M.ui.badge('imagined')}</div>`;
    if (i === 6) {
      extra = `<div class="cluster cluster--center btn-row-stretch">
        <a class="btn btn--primary" href="${M.pageUrl('halls')}">${M.icon('door-open')}${M.esc(M.t('nav.allHalls'))}</a>
        <a class="btn btn--glass" href="${M.pageUrl('guided-tours')}">${M.icon('route')}${M.esc(M.t('nav.tours'))}</a>
        <a class="btn btn--glass" href="${M.pageUrl('future-lab')}">${M.icon('lightbulb')}${M.esc(M.t('nav.future'))}</a>
      </div>`;
    }
    const kind = i === 3 || i === 6 ? 'center' : i === 2 || i === 5 ? 'end' : 'start';
    return `<div class="journey__scene journey__scene--${kind}${imagined ? ' is-imagined' : ''}" data-scene-index="${i}"><div class="journey__panel">
      <p class="journey__range">${RANGES[i]}</p>
      ${HIGHLIGHTS[i] ? `<p>${M.ui.badge(imagined ? 'imagined' : 'real')}</p>` : ''}
      <h2>${M.esc(M.t(`home.stage.${i}.title`))}</h2>
      <p class="lead">${M.esc(M.t(`home.stage.${i}.text`))}</p>
      ${extra}
    </div></div>`;
  }

  function sceneTop(i) {
    const rect = root.getBoundingClientRect();
    return rect.top + window.scrollY + (i / (M.journey.count - 1)) * (rect.height - window.innerHeight);
  }

  function goTo(i) {
    if (isStatic()) M.anim.scrollTo(scenes[i]);
    else M.anim.scrollTo(Math.round(sceneTop(i)), 0);
  }

  /* remembered so the 3D scene, created after the first paint, starts in the right place */
  function aim(value) {
    position = value;
    if (journey) journey.setPosition(value);
  }

  function paint(progress) {
    const pos = progress * (M.journey.count - 1);
    scenes.forEach((el, i) => {
      const d = pos - i;
      const opacity = M.clamp((0.56 - Math.abs(d)) / 0.3);
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = Math.abs(d) < 1.2 ? 'visible' : 'hidden';
      el.style.pointerEvents = opacity > 0.6 ? 'auto' : 'none';
      /* an era that is fading or gone is neither focusable nor announced; the dots still reach it */
      const gone = opacity <= 0.6;
      if (el.inert !== gone) el.inert = gone;
      el.firstElementChild.style.transform = `translate3d(0, ${(-d * 110).toFixed(1)}px, 0) scale(${(1 - Math.min(Math.abs(d), 1) * 0.08).toFixed(3)})`;
    });
    const low = Math.min(Math.floor(pos), YEARS.length - 2);
    yearEl.textContent = Math.round(M.lerp(YEARS[low], YEARS[low + 1], pos - low));
    const stage = Math.round(pos);
    root.classList.toggle('is-future', pos > 3.35);
    root.classList.toggle('is-moving', progress > 0.02);
    if (stage !== activeStage) {
      activeStage = stage;
      dots.forEach((d, i) => { if (i === stage) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    }
    aim(pos);
  }

  function renderJourney() {
    if (trigger) { trigger.kill(); trigger = null; }
    const still = isStatic();
    root.classList.toggle('journey--static', still);
    const count = M.journey.count;
    root.style.setProperty('--stages', count);
    M.$('.journey__scenes', root).innerHTML = Array.from({ length: count }, (_, i) => scene(i)).join('');
    const nav = M.$('.journey__dots', root);
    nav.setAttribute('aria-label', M.t('home.dots'));
    nav.innerHTML = Array.from({ length: count }, (_, i) => {
      const label = i === 0 ? M.t('home.stage.0') : `${RANGES[i]} — ${M.t(`home.stage.${i}.title`)}`;
      return `<button type="button" data-goto="${i}" aria-label="${M.esc(label)}" title="${M.esc(label)}"><span></span></button>`;
    }).join('');
    M.$('.journey__cue span', root).textContent = M.t('home.scroll');
    scenes = M.$$('.journey__scene', root);
    dots = M.$$('button', nav);
    activeStage = -1;
    if (journey) journey.relayout();
    if (still) {
      scenes.forEach((s) => { s.removeAttribute('style'); s.inert = false; s.firstElementChild.removeAttribute('style'); });
      aim(0);
      return;
    }
    trigger = window.ScrollTrigger.create({
      trigger: root, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => paint(self.progress),
      onRefresh: (self) => paint(self.progress)
    });
    paint(trigger.progress);
  }

  function renderLobby() {
    const d = M.data;
    const temp = d.temporary.find((t) => d.temporaryStatus(t) === 'open') || d.temporary[0];
    const text = M.L(temp);
    M.anim.swap(M.$('#lobby'), `
      <section class="section section--tight"><div class="wrap">
        <div class="grid grid--4" data-reveal-group>
          ${M.ui.stat(d.exhibits.length, M.t('home.stat.exhibits'))}
          ${M.ui.stat(40, M.t('home.stat.years'))}
          ${M.ui.stat(d.halls.length, M.t('home.stat.halls'))}
          ${M.ui.stat(d.tours.length, M.t('home.stat.tours'))}
        </div>
      </div></section>

      <section class="section section--tint" aria-labelledby="home-halls"><div class="wrap">
        <div class="section-head" data-reveal="up">
          <p class="eyebrow">${M.esc(M.t('home.halls.eyebrow'))}</p>
          <h2 id="home-halls">${M.esc(M.t('home.halls.title'))}</h2>
          <p>${M.esc(M.t('home.halls.text'))}</p>
        </div>
        <div class="bento" data-reveal-group>${d.halls.map((h, i) => M.ui.hallCard(h, i)).join('')}</div>
      </div></section>

      <section class="section" aria-labelledby="home-featured"><div class="wrap">
        <div class="section-head section-head--split" data-reveal="up">
          <div><p class="eyebrow">${M.esc(M.t('home.featured.eyebrow'))}</p><h2 id="home-featured">${M.esc(M.t('home.featured.title'))}</h2></div>
          <a class="btn" href="${M.pageUrl('exhibitions')}">${M.esc(M.t('home.featured.all'))}${M.icon('arrow-right', 'icon-dir')}</a>
        </div>
        ${M.ui.exhibitGrid(FEATURED.map(d.get), { features: true })}
      </div></section>

      <section class="section section--tint" aria-labelledby="home-tours"><div class="wrap">
        <div class="section-head section-head--split" data-reveal="up">
          <div><p class="eyebrow">${M.esc(M.t('home.tours.eyebrow'))}</p><h2 id="home-tours">${M.esc(M.t('home.tours.title'))}</h2></div>
          <a class="btn" href="${M.pageUrl('guided-tours')}">${M.esc(M.t('home.tours.all'))}${M.icon('arrow-right', 'icon-dir')}</a>
        </div>
        <div class="rail" tabindex="0" role="region" aria-label="${M.esc(M.t('home.tours.rail'))}" data-lenis-prevent-wheel data-reveal-group>${d.tours.map((t) => M.ui.tourCard(t)).join('')}</div>
      </div></section>

      <section class="section" data-scene><div class="wrap">
        <div class="banner card card--soft" style="--accent:${temp.color}">
          <div>
            <p class="eyebrow">${M.esc(M.t('home.temp.eyebrow'))}</p>
            <h2>${M.esc(text.name)}</h2>
            <p>${M.ui.temporaryBadge(temp)}</p>
            <p class="lead">${M.esc(text.desc)}</p>
            <a class="btn btn--primary" href="${M.pageUrl('temporary')}#${temp.id}">${M.esc(M.t('home.temp.cta'))}${M.icon('arrow-right', 'icon-dir')}</a>
          </div>
          <div class="banner__art" data-parallax="0.12">${M.thumbs.img(temp.model, temp.color, '', 'real', 'float')}</div>
        </div>
      </div></section>

      <section class="section section--lab" aria-labelledby="home-lab">
        <canvas class="ambient" data-ambient="bubbles" data-color="#8b6cf0" aria-hidden="true"></canvas>
        <div class="wrap wrap--narrow" style="text-align:center" data-reveal="scale">
          <p class="eyebrow">${M.esc(M.t('home.lab.eyebrow'))}</p>
          <h2 id="home-lab" class="title-grad">${M.esc(M.t('home.lab.title'))}</h2>
          <p class="lead">${M.esc(M.t('home.lab.text'))}</p>
          <a class="btn btn--primary" data-magnetic href="${M.pageUrl('future-lab')}">${M.icon('lightbulb')}${M.esc(M.t('home.lab.cta'))}</a>
        </div>
      </section>`);
    M.$$('#lobby .banner__art img, .journey__thumb img').forEach((img) => img.setAttribute('aria-hidden', 'true'));
  }

  M.page = {
    init() {
      root = M.$('.journey');
      yearEl = M.$('.journey__year b', root);
      M.afterPaint(() => {
        journey = M.journey.create(M.$('.journey__canvas', root));
        if (journey) journey.setPosition(position);
        else root.classList.add('journey--no3d');
      });
      root.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-goto]');
        if (btn) goTo(Number(btn.dataset.goto));
      });
      /* keyboard users: the dots travel between eras (hidden eras are inert) */
      root.addEventListener('focusin', (e) => {
        const el = e.target.closest('.journey__scene');
        if (!el || isStatic() || !e.target.matches(':focus-visible')) return;
        const i = Number(el.dataset.sceneIndex);
        if (i !== activeStage) window.scrollTo({ top: sceneTop(i) });
      });
    },
    render() {
      renderJourney();
      renderLobby();
      M.emit('content', { root });
    }
  };
})(window.MUSEUM);
