/* Reusable interface pieces: footer, toasts, dialog, badges and cards. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  let toastRegion = null;
  let modal = null;
  let modalOpener = null;

  function footerColumn(titleKey, links) {
    return `<nav aria-label="${M.esc(M.t(titleKey))}"><h2>${M.esc(M.t(titleKey))}</h2><ul>${links.map(([page, key, params]) => `<li><a href="${M.pageUrl(page, params)}">${M.esc(M.t(key))}</a></li>`).join('')}</ul></nav>`;
  }

  const ui = {
    footer() {
      const mount = M.$('#site-footer');
      mount.innerHTML = `<div class="wrap">
        <div class="footer-grid">
          <div>
            <a class="logo" href="${M.pageUrl('home')}">${M.nav.logo}<span>MUSEUM <b>2046</b></span></a>
            <p class="muted" style="margin-top:1rem;max-width:34ch">${M.esc(M.t('footer.about'))}</p>
          </div>
          ${footerColumn('footer.visit', [['explore', 'nav.explore'], ['halls', 'nav.allHalls'], ['guided-tours', 'nav.tours'], ['temporary', 'nav.temporary']])}
          ${footerColumn('footer.discover', [['exhibitions', 'nav.achievements'], ['timeline', 'nav.timeline'], ['collections', 'nav.collections'], ['future-lab', 'nav.future']])}
          ${footerColumn('footer.museum', [['home', 'nav.home'], ['about', 'nav.about']])}
        </div>
        <div class="footer-note">
          <p>© 2026 MUSEUM 2046 — ${M.esc(M.t('footer.rights'))}</p>
          <p>${M.esc(M.t('footer.honesty'))}</p>
        </div>
      </div>`;
    },

    toast(message, icon = 'check') {
      if (!toastRegion) {
        toastRegion = document.createElement('div');
        toastRegion.className = 'toast-region';
        toastRegion.setAttribute('role', 'status');
        toastRegion.setAttribute('aria-live', 'polite');
        document.body.appendChild(toastRegion);
      }
      const node = document.createElement('div');
      node.className = 'toast';
      node.innerHTML = `${M.icon(icon)}<span>${M.esc(message)}</span>`;
      toastRegion.appendChild(node);
      setTimeout(() => node.classList.add('is-leaving'), 3200);
      setTimeout(() => node.remove(), 3700);
    },

    /* Native <dialog> gives focus trapping and Escape handling for free */
    modal(html, { label = '', onClose } = {}) {
      ui.closeModal();
      modalOpener = document.activeElement;
      modal = document.createElement('dialog');
      modal.className = 'modal';
      modal.setAttribute('aria-label', label);
      modal.setAttribute('data-lenis-prevent', '');
      modal.innerHTML = `<button type="button" class="icon-btn modal__close" data-close aria-label="${M.esc(M.t('common.close'))}">${M.icon('x')}</button><div class="modal__body">${html}</div>`;
      document.body.appendChild(modal);
      const node = modal;
      node.addEventListener('click', (e) => { if (e.target === node || e.target.closest('[data-close]')) node.close(); });
      node.addEventListener('close', () => {
        if (onClose) onClose();
        node.remove();
        if (modal === node) modal = null;
        if (M.anim) M.anim.lock(false);
        if (modalOpener && modalOpener.isConnected) modalOpener.focus();
      });
      node.showModal();
      if (M.anim) M.anim.lock(true);
      return node;
    },
    closeModal() { if (modal) modal.close(); },

    badge(status) {
      const real = status === 'real';
      return `<span class="badge badge--${real ? 'real' : 'imagined'}">${M.icon(real ? 'badge-check' : 'sparkles')}${M.esc(M.t(real ? 'status.real' : 'status.imagined'))}</span>`;
    },

    exhibitCard(exhibit, { feature = false, heading = 'h3' } = {}) {
      const domain = M.data.domain(exhibit.domain);
      const href = M.pageUrl('exhibit', { id: exhibit.id });
      return `<article class="card card--hover tilt exhibit-card${feature ? ' exhibit-card--feature' : ''}" data-status="${exhibit.status}" style="--accent:${domain.color}">
        <div class="exhibit-card__media">
          <span class="exhibit-card__year">${exhibit.year}</span>
          ${M.thumbs.img(exhibit.model, domain.color, M.t('exhibit.imageAlt', { name: M.L(exhibit).name }), exhibit.status)}
          ${M.icon(domain.icon, 'fallback-icon')}
        </div>
        <div class="exhibit-card__body">
          <div>${ui.badge(exhibit.status)}</div>
          <${heading}><a class="stretched" href="${href}" style="color:inherit;text-decoration:none">${M.esc(M.L(exhibit).name)}</a></${heading}>
          <p>${M.esc(M.L(exhibit).summary)}</p>
          <div class="exhibit-card__foot">
            <span class="exhibit-card__domain">${M.icon(domain.icon)}${M.esc(M.L(domain.name))}</span>
            <span class="text-link" aria-hidden="true">${M.icon('arrow-right', 'icon-dir')}</span>
          </div>
        </div>
      </article>`;
    },

    hallCard(hall, index = 0) {
      const list = M.data.byHall(hall.id);
      const text = M.L(hall);
      const imagined = list.filter((e) => e.status === 'imagined').length;
      return `<article class="card card--hover tilt exhibit-card hall-card hall-card--${index}" style="--accent:${hall.color}">
        <div class="exhibit-card__media">
          ${M.thumbs.img(hall.model, hall.color, M.t('hall.imageAlt', { name: text.name }))}
          ${M.icon(hall.icon, 'fallback-icon')}
        </div>
        <div class="exhibit-card__body">
          <span class="card-icon card-icon--sm">${M.icon(hall.icon)}</span>
          <h3><a class="stretched" href="${M.pageUrl('halls', { hall: hall.id })}" style="color:inherit;text-decoration:none">${M.esc(text.name)}</a></h3>
          <p>${M.esc(text.tagline)}</p>
          <div class="exhibit-card__foot">
            <span class="exhibit-card__domain">${M.esc(M.t('hall.count', { n: list.length, f: imagined }))}</span>
            <span class="text-link" aria-hidden="true">${M.esc(M.t('hall.enter'))}${M.icon('arrow-right', 'icon-dir')}</span>
          </div>
        </div>
      </article>`;
    },

    tourCard(tour) {
      const text = M.L(tour);
      const done = M.store.getJSON('toursDone', []).includes(tour.id);
      return `<article class="card card--hover tilt exhibit-card tour-card" style="--accent:${tour.color}">
        <div class="exhibit-card__media">${M.thumbs.img(tour.model, tour.color, M.t('tours.imageAlt', { name: text.name }))}${M.icon('route', 'fallback-icon')}</div>
        <div class="exhibit-card__body">
          <div class="cluster">
            <span class="badge badge--plain">${M.icon('map-pin')}${M.esc(M.t('tours.stops', { n: tour.stops.length }))}</span>
            <span class="badge badge--plain">${M.icon('clock')}${M.esc(M.t('tours.minutes', { n: tour.minutes }))}</span>
            ${done ? `<span class="badge badge--real">${M.icon('check')}${M.esc(M.t('tours.completed'))}</span>` : ''}
          </div>
          <h3><a class="stretched" href="${M.pageUrl('guided-tours', { tour: tour.id })}" style="color:inherit;text-decoration:none">${M.esc(text.name)}</a></h3>
          <p>${M.esc(text.intro)}</p>
          <div class="exhibit-card__foot"><span class="text-link" aria-hidden="true">${M.esc(M.t('tours.start'))}${M.icon('arrow-right', 'icon-dir')}</span></div>
        </div>
      </article>`;
    },

    temporaryBadge(item) {
      const status = M.data.temporaryStatus(item);
      const icon = { open: 'play', upcoming: 'calendar', ended: 'history' }[status];
      return `<span class="badge badge--${status === 'open' ? 'real' : 'plain'}">${M.icon(icon)}${M.esc(M.t('temp.status.' + status))}</span>`;
    },

    exhibitGrid(list, options = {}) {
      return `<div class="exhibit-grid" data-reveal-group>${list.map((e, i) => ui.exhibitCard(e, { feature: options.features && i % 7 === 0, heading: options.heading })).join('')}</div>`;
    },

    stat(value, label, suffix = '') {
      return `<div class="card card--soft stat"><span class="stat__value" data-count="${value}" data-suffix="${M.esc(suffix)}">${M.i18n.number(value)}${M.esc(suffix)}</span><span class="stat__label">${M.esc(label)}</span></div>`;
    },

    empty(title, text, action = '') {
      return `<div class="empty">${M.icon('search-x')}<h3>${M.esc(title)}</h3><p>${M.esc(text)}</p>${action}</div>`;
    }
  };

  M.ui = ui;
})(window.MUSEUM);
