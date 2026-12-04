/* Motion system: Lenis smooth scrolling, GSAP ScrollTrigger reveals and parallax,
   pointer tilt, magnetic buttons and counters. Everything is skipped (content
   simply visible) when motion is reduced or a library is unavailable.

   Markup API
     data-reveal="up|left|right|scale|rotate|clip|depth"   single element
     data-reveal-group                                     staggers its children
     data-parallax="0.2"                                   scroll-linked drift
     data-spin="180"                                       rotates with scroll
     data-scene                                            cinematic section entry
     data-count="40"                                       animated counter
     data-magnetic                                         pointer attraction
     data-pause-offscreen                                  pauses CSS loops   */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const hasGsap = () => Boolean(window.gsap && window.ScrollTrigger);
  let lenis = null;
  let lenisTick = null;
  let ctx = null;
  const parallaxCards = new Set();
  let cardObserver = null;
  let pauseObserver = null;

  const enabled = () => hasGsap() && !M.reducedMotion();
  const dirX = () => (M.isRTL() ? -1 : 1);

  function startLenis() {
    if (lenis || !window.Lenis || !enabled() || !M.finePointer()) return;
    lenis = new window.Lenis({ lerp: 0.115, smoothWheel: true, anchors: true });
    lenis.on('scroll', window.ScrollTrigger.update);
    lenisTick = (time) => lenis.raf(time * 1000);
    window.gsap.ticker.add(lenisTick);
    window.gsap.ticker.lagSmoothing(500, 33);
  }
  function stopLenis() {
    if (!lenis) return;
    window.gsap.ticker.remove(lenisTick);
    lenis.destroy();
    lenis = null;
  }

  const FROM = {
    up: () => ({ y: 56 }),
    left: () => ({ x: -70 * dirX() }),
    right: () => ({ x: 70 * dirX() }),
    scale: () => ({ scale: 0.86 }),
    rotate: () => ({ y: 70, rotationX: 22, transformPerspective: 900, transformOrigin: '50% 100%' }),
    depth: () => ({ y: 40, scale: 0.9, rotationY: -10 * dirX(), transformPerspective: 900 }),
    clip: () => ({ clipPath: 'inset(0% 0% 100% 0%)', y: 24 })
  };
  /* four slightly different entrances so a grid never moves as one block */
  const GROUP = [
    () => ({ x: -46 * dirX(), y: 70, rotationY: 14 * dirX() }),
    () => ({ y: 110, scale: 0.9 }),
    () => ({ x: 46 * dirX(), y: 70, rotationY: -14 * dirX() }),
    () => ({ y: 84, rotationX: 18 })
  ];

  function settle(el) {
    el.classList.remove('is-revealing');
    window.gsap.set(el, { clearProps: 'transform,translate,rotate,scale,opacity,transition,clipPath' });
    el.classList.add('is-revealed');
  }

  function revealSingle(el) {
    const type = el.dataset.reveal || 'up';
    /* opacity only: content waiting to enter stays focusable and readable */
    const from = Object.assign({ opacity: 0 }, (FROM[type] || FROM.up)());
    const to = { opacity: 1, x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 1.05, ease: 'power3.out', delay: Number(el.dataset.delay || 0), onComplete: () => settle(el) };
    if (type === 'clip') { to.clipPath = 'inset(0% 0% 0% 0%)'; from.opacity = 1; }
    el.style.transition = 'none';
    el.classList.add('is-revealing');
    window.gsap.fromTo(el, from, Object.assign(to, { scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  }

  function revealGroup(items) {
    if (!items.length) return;
    items.forEach((el, i) => {
      el.style.transition = 'none';
      el.classList.add('is-revealing');
      window.gsap.set(el, Object.assign({ opacity: 0, transformPerspective: 1000 }, GROUP[i % GROUP.length]()));
    });
    window.ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => window.gsap.to(batch, {
        opacity: 1, x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0,
        duration: 1, ease: 'power3.out', stagger: 0.09, overwrite: true,
        onComplete: () => batch.forEach(settle)
      })
    });
  }

  function countUp(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const state = { v: 0 };
    el.textContent = M.i18n.number(0) + suffix;
    window.gsap.to(state, {
      v: target, duration: 1.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => { el.textContent = M.i18n.number(Math.round(state.v)) + suffix; }
    });
  }

  function parallax(el) {
    const speed = Number(el.dataset.parallax || 0.15) * (M.isSmall() ? 0.45 : 1);
    window.gsap.fromTo(el, { y: speed * 220 }, {
      y: speed * -220, ease: 'none',
      scrollTrigger: { trigger: el.closest('section, header') || el, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  }

  function spin(el) {
    window.gsap.to(el, {
      rotation: Number(el.dataset.spin || 180) * dirX(), ease: 'none',
      scrollTrigger: { trigger: el.closest('section, header') || el, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
    });
  }

  function scene(el) {
    const inner = el.firstElementChild;
    if (!inner) return;
    window.gsap.fromTo(inner, { scale: 0.92, y: 70, transformOrigin: '50% 0%' }, {
      scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: 0.5 }
    });
  }

  function observeExtras(root) {
    if (!cardObserver) {
      cardObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) parallaxCards.add(e.target); else parallaxCards.delete(e.target);
      }));
      pauseObserver = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)));
    }
    M.$$('.exhibit-card__media', root).forEach((el) => cardObserver.observe(el));
    M.$$('[data-pause-offscreen]', root).forEach((el) => pauseObserver.observe(el));
  }

  /* the image inside each visible card drifts slightly against the scroll */
  function bindCardDrift() {
    let queued = false;
    window.addEventListener('scroll', () => {
      if (queued || M.reducedMotion()) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const vh = window.innerHeight;
        const updates = [];
        parallaxCards.forEach((el) => {
          if (!el.isConnected) { parallaxCards.delete(el); return; }
          const rect = el.getBoundingClientRect();
          updates.push([el, M.clamp((rect.top + rect.height / 2 - vh / 2) / vh, -0.8, 0.8)]);
        });
        updates.forEach(([el, k]) => el.style.setProperty('--par', (k * -16).toFixed(1) + 'px'));
      });
    }, { passive: true });
  }

  function bindPointer() {
    let tilted = null;
    let magnet = null;
    let frame = 0;
    let last = null;
    const resetTilt = (el) => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
    function update() {
      frame = 0;
      const target = last.target instanceof Element ? last.target : null;
      const card = target && target.closest('.tilt');
      if (tilted && tilted !== card) resetTilt(tilted);
      tilted = card;
      if (card && !card.classList.contains('is-revealing')) {
        const r = card.getBoundingClientRect();
        const x = (last.clientX - r.left) / r.width;
        const y = (last.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      }
      const button = target && target.closest('[data-magnetic]');
      if (magnet && magnet !== button) magnet.style.translate = '';
      magnet = button;
      if (button) {
        const r = button.getBoundingClientRect();
        button.style.translate = `${((last.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px ${((last.clientY - r.top - r.height / 2) * 0.28).toFixed(1)}px`;
      }
    }
    document.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || M.reducedMotion()) return;
      last = event;
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      if (tilted) resetTilt(tilted);
      if (magnet) magnet.style.translate = '';
    });
  }

  const anim = {
    get lenis() { return lenis; },
    enabled,

    init() {
      if (hasGsap()) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        window.ScrollTrigger.config({ ignoreMobileResize: true });
        ctx = window.gsap.context(() => {});
      }
      bindPointer();
      bindCardDrift();
      startLenis();
      const refresh = M.debounce(() => anim.refresh(), 200);
      M.on('layout', refresh);
      if (document.fonts) document.fonts.ready.then(refresh);
      window.addEventListener('load', refresh);
    },

    /* Register the motion declared in a (possibly re-rendered) part of the page */
    scan(root = document.body) {
      observeExtras(root);
      if (!enabled()) return;
      const fresh = (sel) => M.$$(sel, root).filter((el) => !el.dataset.animated && (el.dataset.animated = '1'));
      ctx.add(() => {
        fresh('[data-reveal]').forEach(revealSingle);
        M.$$('[data-reveal-group]', root).concat(root.matches && root.matches('[data-reveal-group]') ? [root] : []).forEach((group) => {
          revealGroup(Array.from(group.children).filter((el) => !el.dataset.animated && (el.dataset.animated = '1')));
        });
        fresh('[data-count]').forEach(countUp);
        fresh('[data-parallax]').forEach(parallax);
        fresh('[data-spin]').forEach(spin);
        fresh('[data-scene]').forEach(scene);
        fresh('.bar__fill').forEach((el) => window.gsap.from(el, { scaleX: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } }));
      });
      anim.refresh();
    },

    /* Kill scroll triggers belonging to nodes that are about to be replaced */
    clear(root) {
      if (!hasGsap()) return;
      window.ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger && root.contains(st.trigger)) {
          if (st.animation) st.animation.kill();
          st.kill();
        }
      });
    },

    /* Replace a container's content and animate the new nodes */
    swap(container, html) {
      anim.clear(container);
      container.innerHTML = html;
      anim.scan(container);
      M.emit('content', { root: container });
    },

    refresh() { if (enabled()) window.ScrollTrigger.refresh(); },

    reset() {
      if (!hasGsap()) return;
      ctx.revert();
      window.ScrollTrigger.getAll().forEach((st) => st.kill());
      ctx = window.gsap.context(() => {});
      M.$$('[data-animated]').forEach((el) => { delete el.dataset.animated; el.classList.remove('is-revealing'); el.removeAttribute('data-animated'); el.style.transition = ''; });
      stopLenis();
      startLenis();
    },

    lock(locked) { if (lenis) { locked ? lenis.stop() : lenis.start(); } },

    /* element targets stop below the sticky header (html scroll-padding-top) */
    scrollTo(target, offset = 0) {
      if (lenis) { lenis.scrollTo(target, { offset }); return; }
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const top = typeof target === 'number' ? target + offset : target.getBoundingClientRect().top + window.scrollY - pad + offset;
      window.scrollTo({ top, behavior: M.reducedMotion() ? 'auto' : 'smooth' });
    }
  };

  M.anim = anim;
})(window.MUSEUM);
