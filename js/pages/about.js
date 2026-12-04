/* About the museum: story, goal, mission, vision, why achievements matter,
   how fact and fiction are separated, La Nuit de l'Info 2026 and credits. */
(function (M) {
  const content = () => M.$('#content');
  const NDLI = [
    ['https://www.nuitdelinfo.com/', 'about.src.site'],
    ['https://www.nuitdelinfo.com/materiel_communication/2026/sujets/LaNuitDeLInfo2026-Sujet-1-Musee-2026.pdf', 'about.src.subject']
  ];
  const CREDITS = [
    ['Three.js r149', 'MIT'], ['GSAP 3 + ScrollTrigger', 'GreenSock standard licence'], ['Lenis', 'MIT'], ['Lucide icons', 'ISC'],
    ['Sora · Manrope · Alexandria · IBM Plex Sans Arabic', 'SIL OFL']
  ];
  const external = (href, label) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${M.esc(label)}${M.icon('external-link')}<span class="sr-only"> (${M.esc(M.t('about.newTab'))})</span></a>`;

  function render() {
    const real = M.data.exhibits.filter((e) => e.status === 'real');
    const values = [['sprout', 'memory'], ['users', 'courage'], ['puzzle', 'failure'], ['sunrise', 'next']];
    M.anim.swap(content(), `
      <header class="page-hero page-hero--center">
        <canvas class="ambient" data-ambient="rings" data-color="#0ea5e9" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('nav.about'))}</p>
          <h1 class="title-grad">${M.esc(M.t('about.title'))}</h1>
          <p class="lead">${M.esc(M.t('about.lead'))}</p>
        </div></div>
      </header>

      <section class="section section--tight" aria-labelledby="story-title"><div class="wrap story">
        <div data-reveal="left"><p class="eyebrow">${M.esc(M.t('about.storyEyebrow'))}</p><h2 id="story-title">${M.esc(M.t('about.story'))}</h2>
          <p class="lead">${M.esc(M.t('about.story1'))}</p><p>${M.esc(M.t('about.story2'))}</p></div>
        <blockquote class="card card--soft story__quote" data-reveal="depth">${M.icon('quote')}<p>${M.esc(M.t('about.quote'))}</p></blockquote>
      </div></section>

      <section class="section section--tint" aria-label="${M.esc(M.t('about.purpose'))}"><div class="wrap">
        <div class="grid grid--3" data-reveal-group>${[['flag', 'goal'], ['compass', 'mission'], ['telescope', 'vision']].map(([icon, k]) => `<article class="card card--hover tilt"><span class="card-icon">${M.icon(icon)}</span><h2 class="h3">${M.esc(M.t('about.' + k))}</h2><p>${M.esc(M.t('about.' + k + 'Text'))}</p></article>`).join('')}</div>
      </div></section>

      <section class="section" aria-labelledby="why-title"><div class="wrap">
        <div class="section-head section-head--center" data-reveal="up"><p class="eyebrow">${M.esc(M.t('about.whyEyebrow'))}</p><h2 id="why-title">${M.esc(M.t('about.why'))}</h2></div>
        <ol class="values">${values.map(([icon, k], i) => `<li class="card" data-reveal="${i % 2 ? 'right' : 'left'}"><span class="card-icon">${M.icon(icon)}</span><div><h3>${M.esc(M.t('about.why.' + k))}</h3><p>${M.esc(M.t('about.why.' + k + 'Text'))}</p></div></li>`).join('')}</ol>
      </div></section>

      <section class="section section--tint" aria-labelledby="truth-title"><div class="wrap">
        <div class="grid grid--2">
          <article class="card" data-reveal="left">${M.ui.badge('real')}<h2 class="h3" id="truth-title">${M.esc(M.t('about.truthReal'))}</h2><p>${M.esc(M.t('about.truthRealText', { n: real.length }))}</p><a class="text-link" href="${M.pageUrl('exhibitions', { status: 'real' })}">${M.esc(M.t('about.seeReal'))}${M.icon('arrow-right', 'icon-dir')}</a></article>
          <article class="card card--imagined" data-reveal="right">${M.ui.badge('imagined')}<h2 class="h3">${M.esc(M.t('about.truthImagined'))}</h2><p>${M.esc(M.t('about.truthImaginedText', { n: M.data.exhibits.length - real.length }))}</p><a class="text-link" href="${M.pageUrl('exhibitions', { status: 'imagined' })}">${M.esc(M.t('about.seeImagined'))}${M.icon('arrow-right', 'icon-dir')}</a></article>
        </div>
      </div></section>

      <section class="section" id="ndli" aria-labelledby="ndli-title"><div class="wrap">
        <div class="banner card card--soft" data-reveal="clip">
          <div>
            <p class="eyebrow">${M.esc(M.t('about.ndliEyebrow'))}</p>
            <h2 id="ndli-title"><bdi>La Nuit de l’Info 2026</bdi></h2>
            <p>${M.esc(M.t('about.ndli1'))}</p>
            <p>${M.esc(M.t('about.ndli2'))}</p>
            <dl class="facts">
              <div><dt>${M.icon('calendar')}${M.esc(M.t('about.ndliWhen'))}</dt><dd>${M.esc(M.t('about.ndliWhenText'))}</dd></div>
              <div><dt>${M.icon('trophy')}${M.esc(M.t('about.ndliEdition'))}</dt><dd>${M.esc(M.t('about.ndliEditionText'))}</dd></div>
            </dl>
            <ul class="links">${NDLI.map(([href, key]) => `<li>${external(href, M.t(key))}</li>`).join('')}</ul>
          </div>
          <div class="banner__art" data-parallax="0.1">${M.thumbs.img('portal', '#0ea5e9', M.t('about.ndliArt'), 'real', 'float')}</div>
        </div>
      </div></section>

      <section class="section section--tint" aria-labelledby="open-title"><div class="wrap">
        <div class="grid grid--2">
          <article class="card" data-reveal="up"><span class="card-icon">${M.icon('accessibility')}</span><h2 class="h3" id="open-title">${M.esc(M.t('about.access'))}</h2>
            <ul class="ticks">${[1, 2, 3, 4].map((i) => `<li>${M.icon('check')}<span>${M.esc(M.t('about.access' + i))}</span></li>`).join('')}</ul>
            <button type="button" class="btn btn--sm" data-a11y-open aria-controls="a11y-panel" aria-expanded="false">${M.icon('sliders-horizontal')}${M.esc(M.t('a11y.title'))}</button></article>
          <article class="card" data-reveal="up" data-delay="0.1"><span class="card-icon">${M.icon('layers')}</span><h2 class="h3">${M.esc(M.t('about.credits'))}</h2>
            <p>${M.esc(M.t('about.creditsText'))}</p>
            <ul class="credits" dir="ltr">${CREDITS.map(([name, licence]) => `<li><span>${name}</span><small>${licence}</small></li>`).join('')}</ul></article>
        </div>
      </div></section>`);
  }

  M.page = { render };
})(window.MUSEUM);
