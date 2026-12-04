/* Future Lab: visitors invent for 2046. A validated form with a live hologram,
   and a wall of ideas that can be liked and explored. Everything stays in
   localStorage on the visitor's own device. */
(function (M) {
  const d = M.data;
  const content = () => M.$('#content');
  const MODEL = { ai: 'brain', health: 'dna', climate: 'tree', energy: 'solar', space: 'rocket', education: 'book', engineering: 'drone', humanity: 'people' };
  const RULES = { name: [3, 60], domain: [1, 20], problem: [20, 300], idea: [20, 500] };

  const idea = (id, domain, en, ar, fr) => {
    const unpack = ([name, problem, text]) => ({ name, problem, idea: text });
    return { id, domain, example: true, en: unpack(en), ar: unpack(ar), fr: unpack(fr) };
  };
  const EXAMPLES = [
    idea('ex-roof', 'climate',
      ['Roof tiles that drink the night', 'Homes far from rivers run out of water long before the rains return.', 'Porous tiles collect moisture from the night air and release it into a family tank when the morning sun warms them.'],
      ['قرميد يشرب الليل', 'بيوت بعيدة عن الأنهار ينفد ماؤها قبل عودة المطر بوقت طويل.', 'قرميد مسامي يلتقط رطوبة هواء الليل ثم يطلقها إلى خزان الأسرة حين تدفئه شمس الصباح.'],
      ['Des tuiles qui boivent la nuit', 'Loin des rivières, les maisons manquent d’eau bien avant le retour des pluies.', 'Des tuiles poreuses captent l’humidité nocturne et la rendent à une citerne familiale quand le soleil du matin les réchauffe.']),
    idea('ex-locust', 'space',
      ['A satellite that warns the farmer', 'Locust swarms are often noticed when fields are already being eaten.', 'Small satellites watch where rain and new vegetation meet, then send a voice message in the local language days before a swarm forms.'],
      ['قمر صناعي ينذر المزارع', 'كثيراً ما تُكتشف أسراب الجراد بعد أن تبدأ بالتهام الحقول.', 'أقمار صغيرة تراقب التقاء المطر بالنبت الجديد، ثم ترسل رسالة صوتية باللغة المحلية قبل أيام من تشكل السرب.'],
      ['Un satellite qui prévient le paysan', 'Les essaims de criquets sont souvent repérés quand les champs sont déjà attaqués.', 'De petits satellites surveillent la rencontre de la pluie et des jeunes pousses, puis envoient un message vocal en langue locale des jours avant l’essaim.']),
    idea('ex-signs', 'education',
      ['A window between sign languages', 'Deaf learners from different countries rarely find lessons in their own sign language.', 'A classroom screen built with deaf teachers turns a lesson from one sign language into another and always lets the class correct it.'],
      ['نافذة بين لغات الإشارة', 'نادراً ما يجد المتعلمون الصم من بلدان مختلفة دروساً بلغة إشارتهم.', 'شاشة صفية تُبنى مع معلمين صم، تنقل الدرس من لغة إشارة إلى أخرى وتتيح للصف تصحيحها دائماً.'],
      ['Une fenêtre entre les langues des signes', 'Les élèves sourds trouvent rarement des cours dans leur propre langue des signes.', 'Un écran de classe conçu avec des enseignants sourds fait passer un cours d’une langue des signes à une autre, et la classe peut toujours le corriger.'])
  ];

  let draft = { name: '', domain: '', problem: '', idea: '' };
  let filter = 'all';
  let order = 'new';
  let viewer = null;
  let shownDomain = null;

  const mine = () => { const list = M.store.getJSON('ideas', []); return Array.isArray(list) ? list : []; };
  const likes = () => { const list = M.store.getJSON('likes', []); return Array.isArray(list) ? list : []; };
  const textOf = (i) => (i.example ? M.L(i) : i);
  const all = () => mine().concat(EXAMPLES);
  const domainOf = (id) => d.domain(id);

  function card(i) {
    const text = textOf(i);
    const domain = domainOf(i.domain);
    const liked = likes().includes(i.id);
    return `<li class="card card--hover idea" data-id="${M.esc(i.id)}" style="--accent:${domain.color}">
      <div class="cluster"><span class="badge badge--plain">${M.icon(domain.icon)}${M.esc(M.L(domain.name))}</span><span class="badge badge--imagined">${M.icon(i.example ? 'sparkles' : 'lightbulb')}${M.esc(M.t(i.example ? 'lab.example' : 'lab.yours'))}</span></div>
      <h3 dir="auto">${M.esc(text.name)}</h3>
      <p class="idea__text" dir="auto">${M.esc(text.idea)}</p>
      <div class="idea__foot">
        <button type="button" class="btn btn--sm like" data-like aria-pressed="${liked}">${M.icon('heart')}<span>${M.esc(M.t(liked ? 'lab.liked' : 'lab.like'))}</span></button>
        <button type="button" class="btn btn--sm btn--glass" data-open>${M.icon('eye')}${M.esc(M.t('lab.explore'))}<span class="sr-only"> : ${M.esc(text.name)}</span></button>
      </div>
    </li>`;
  }

  function visible() {
    const liked = likes();
    let list = all();
    if (filter === 'mine') list = list.filter((i) => !i.example);
    if (filter === 'liked') list = list.filter((i) => liked.includes(i.id));
    if (order === 'liked') list = list.slice().sort((a, b) => Number(liked.includes(b.id)) - Number(liked.includes(a.id)));
    return list;
  }

  function paintWall() {
    const list = visible();
    const wall = M.$('#wall');
    M.anim.clear(wall);
    wall.innerHTML = list.length
      ? `<ul class="ideas" data-reveal-group>${list.map(card).join('')}</ul>`
      : M.ui.empty(M.t(filter === 'mine' ? 'lab.emptyMine' : 'lab.emptyLiked'), M.t('lab.emptyText'), `<a class="btn btn--primary" href="#invent">${M.esc(M.t('lab.inventNow'))}</a>`);
    M.anim.scan(wall);
    M.$('#wall-count').textContent = M.t('lab.count', { n: list.length });
  }

  function paintPreview() {
    const domain = draft.domain ? domainOf(draft.domain) : null;
    const key = draft.domain || 'none';
    if (key !== shownDomain) {
      shownDomain = key;
      const next = { model: domain ? MODEL[domain.id] : 'portal', color: domain ? domain.color : '#8b6cf0', status: 'imagined', label: M.t('lab.hologram') };
      if (viewer) viewer.set(next); else viewer = M.viewer.create(M.$('#lab-viewer'), next);
    }
    M.$('#preview-name').textContent = draft.name.trim() || M.t('lab.previewName');
    M.$('#preview-domain').textContent = domain ? M.L(domain.name) : M.t('lab.previewDomain');
    const done = Object.keys(RULES).filter((f) => draft[f].trim().length >= RULES[f][0]).length;
    M.$('.lab__charge i').style.transform = `scaleX(${done / 4})`;
    M.$('#charge-text').textContent = M.t('lab.charge', { n: done });
  }

  function errorFor(field) {
    const value = draft[field].trim();
    if (!value) return M.t(field === 'domain' ? 'lab.error.domain' : 'lab.error.required');
    if (value.length < RULES[field][0]) return M.t('lab.error.short', { n: RULES[field][0] });
    return '';
  }

  function validate(field) {
    const input = M.$('#f-' + field);
    const message = errorFor(field);
    const slot = M.$('#e-' + field);
    slot.textContent = message;
    slot.hidden = !message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }

  function field(name, control) {
    const counter = name === 'problem' || name === 'idea' ? `<span class="field__count" data-count-for="${name}">${draft[name].length}/${RULES[name][1]}</span>` : '';
    return `<div class="field">
      <label for="f-${name}">${M.esc(M.t('lab.f.' + name))} <span aria-hidden="true">*</span></label>
      ${control}
      <div class="field__hint"><span id="h-${name}">${M.esc(M.t('lab.h.' + name))}</span>${counter}</div>
      <p class="field__error" id="e-${name}" hidden></p>
    </div>`;
  }
  const attrs = (name) => `id="f-${name}" name="${name}" required aria-required="true" aria-describedby="h-${name} e-${name}"`;

  function render() {
    if (viewer) { viewer.dispose(); viewer = null; }
    shownDomain = null;
    M.anim.swap(content(), `
      <header class="page-hero page-hero--feature page-hero--curios">
        <canvas class="ambient" data-ambient="mix" data-color="#8b6cf0" data-feature="portal" data-imagined="true" aria-hidden="true"></canvas>
        <div class="wrap page-hero__content"><div class="page-hero__text">
          <p class="eyebrow">${M.esc(M.t('nav.future'))}</p>
          <h1 class="title-grad" lang="en" dir="ltr">What Would You Invent for 2046?</h1>
          ${M.i18n.lang === 'en' ? '' : `<p class="lab__translation">${M.esc(M.t('lab.question'))}</p>`}
          <p class="lead">${M.esc(M.t('lab.lead'))}</p>
          <div class="cluster btn-row-stretch"><a class="btn btn--primary" href="#invent">${M.icon('wand-sparkles')}${M.esc(M.t('lab.inventNow'))}</a><a class="btn btn--glass" href="#ideas">${M.icon('lightbulb')}${M.esc(M.t('lab.wall'))}</a></div>
        </div></div>
      </header>

      <section class="section section--tight" id="invent" aria-labelledby="invent-title"><div class="wrap">
        <div class="lab">
          <form class="card lab__form" id="lab-form" novalidate data-reveal="left">
            <h2 id="invent-title">${M.esc(M.t('lab.formTitle'))}</h2>
            <p class="muted">${M.esc(M.t('lab.required'))}</p>
            ${field('name', `<input class="input" type="text" ${attrs('name')} maxlength="${RULES.name[1]}" value="${M.esc(draft.name)}" autocomplete="off" dir="auto">`)}
            ${field('domain', `<select class="select" ${attrs('domain')}><option value="">${M.esc(M.t('lab.choose'))}</option>${d.domains.map((x) => `<option value="${x.id}"${draft.domain === x.id ? ' selected' : ''}>${M.esc(M.L(x.name))}</option>`).join('')}</select>`)}
            ${field('problem', `<textarea class="textarea" ${attrs('problem')} maxlength="${RULES.problem[1]}" dir="auto">${M.esc(draft.problem)}</textarea>`)}
            ${field('idea', `<textarea class="textarea" ${attrs('idea')} maxlength="${RULES.idea[1]}" dir="auto">${M.esc(draft.idea)}</textarea>`)}
            <button type="submit" class="btn btn--primary" data-magnetic>${M.icon('send', 'icon-dir')}${M.esc(M.t('lab.submit'))}</button>
            <p class="lab__status" id="lab-status" role="status"></p>
            <p class="lab__privacy">${M.icon('info')}${M.esc(M.t('lab.privacy'))}</p>
          </form>
          <aside class="lab__preview card card--soft" aria-label="${M.esc(M.t('lab.hologram'))}" data-reveal="right">
            <p class="cluster"><span class="badge badge--imagined">${M.icon('sparkles')}${M.esc(M.t('status.imagined'))}</span></p>
            <div class="lab__stage"><div id="lab-viewer"></div></div>
            <p class="lab__name" id="preview-name" dir="auto"></p>
            <p class="muted" id="preview-domain"></p>
            <div class="lab__charge" aria-hidden="true"><i></i></div>
            <p class="muted lab__chargetext" id="charge-text"></p>
          </aside>
        </div>
      </div></section>

      <section class="section section--tint" id="ideas" aria-labelledby="ideas-title"><div class="wrap">
        <div class="section-head section-head--center" data-reveal="up"><p class="eyebrow">${M.esc(M.t('lab.wallEyebrow'))}</p><h2 id="ideas-title" tabindex="-1">${M.esc(M.t('lab.wall'))}</h2><p>${M.esc(M.t('lab.wallText'))}</p></div>
        <div class="lab__tools">
          <div class="chips" role="group" aria-label="${M.esc(M.t('lab.filter'))}">${['all', 'mine', 'liked'].map((f) => `<button type="button" class="chip" data-filter="${f}" aria-pressed="${filter === f}">${M.esc(M.t('lab.filter.' + f))}</button>`).join('')}</div>
          <label class="lab__sort"><span>${M.esc(M.t('lab.sort'))}</span><select class="select" id="lab-sort"><option value="new"${order === 'new' ? ' selected' : ''}>${M.esc(M.t('lab.sort.new'))}</option><option value="liked"${order === 'liked' ? ' selected' : ''}>${M.esc(M.t('lab.sort.liked'))}</option></select></label>
          <button type="button" class="btn btn--sm" data-random>${M.icon('shuffle')}${M.esc(M.t('lab.random'))}</button>
        </div>
        <p class="sr-only" id="wall-count" role="status"></p>
        <div id="wall"></div>
      </div></section>`);
    paintPreview();
    paintWall();
  }

  function openIdea(id, opener) {
    const i = all().find((x) => x.id === id);
    if (!i) return;
    const text = textOf(i);
    const domain = domainOf(i.domain);
    let modelViewer = null;
    let removed = false;
    const dialog = M.ui.modal(`
      <div class="idea-modal">
        <div class="idea-modal__stage"><div></div></div>
        <div>
          <div class="cluster"><span class="badge badge--imagined">${M.icon('sparkles')}${M.esc(M.t(i.example ? 'lab.example' : 'lab.yours'))}</span><span class="badge badge--plain">${M.icon(domain.icon)}${M.esc(M.L(domain.name))}</span></div>
          <h2 dir="auto">${M.esc(text.name)}</h2>
          ${i.example ? '' : `<p class="muted">${M.esc(M.i18n.date(i.date))}</p>`}
          <h3>${M.esc(M.t('lab.f.problem'))}</h3><p dir="auto">${M.esc(text.problem)}</p>
          <h3>${M.esc(M.t('lab.f.idea'))}</h3><p dir="auto">${M.esc(text.idea)}</p>
          <div class="cluster">
            <a class="btn btn--sm" href="${M.pageUrl('exhibitions', { domain: i.domain })}">${M.icon('search')}${M.esc(M.t('lab.related'))}</a>
            ${i.example ? '' : `<button type="button" class="btn btn--sm" data-delete>${M.icon('trash-2')}${M.esc(M.t('lab.delete'))}</button>`}
          </div>
        </div>
      </div>`, {
      label: text.name,
      onClose() {
        if (modelViewer) modelViewer.dispose();
        if (removed) { paintWall(); M.$('#ideas-title').focus({ preventScroll: true }); }
      }
    });
    modelViewer = M.viewer.create(dialog.querySelector('.idea-modal__stage > div'), { model: MODEL[domain.id], color: domain.color, status: 'imagined', label: text.name });
    const del = dialog.querySelector('[data-delete]');
    if (del) {
      let armed = false;
      del.addEventListener('click', () => {
        /* two presses, so an idea is never lost by accident */
        if (!armed) { armed = true; del.innerHTML = M.icon('trash-2') + M.esc(M.t('lab.confirmDelete')); return; }
        M.store.setJSON('ideas', mine().filter((x) => x.id !== i.id));
        M.store.setJSON('likes', likes().filter((x) => x !== i.id));
        removed = true;
        M.ui.toast(M.t('lab.deleted'), 'trash-2');
        dialog.close();
      });
    }
    return opener;
  }

  function submit(form) {
    const invalid = Object.keys(RULES).filter((f) => !validate(f));
    const status = M.$('#lab-status');
    if (invalid.length) {
      status.className = 'lab__status is-error';
      status.textContent = M.t('lab.error.summary', { n: invalid.length });
      M.$('#f-' + invalid[0]).focus();
      M.emit('lab', { ok: false, field: invalid[0], min: RULES[invalid[0]][0], length: draft[invalid[0]].trim().length });
      return;
    }
    const entry = { id: 'idea-' + Date.now().toString(36), date: new Date().toISOString().slice(0, 10), domain: draft.domain };
    ['name', 'problem', 'idea'].forEach((f) => { entry[f] = draft[f].trim(); });
    M.store.setJSON('ideas', [entry].concat(mine()).slice(0, 60));
    const kept = mine().some((x) => x.id === entry.id);
    if (!kept) {
      status.className = 'lab__status is-error';
      status.textContent = M.t('lab.error.storage');
      M.emit('lab', { ok: false, storage: true });
      return;
    }
    draft = { name: '', domain: '', problem: '', idea: '' };
    form.reset();
    ['name', 'problem', 'idea'].forEach((f) => { M.$('#f-' + f).value = ''; });
    M.$('#f-domain').value = '';
    M.$$('[data-count-for]').forEach((c) => { c.textContent = '0/' + RULES[c.dataset.countFor][1]; });
    Object.keys(RULES).forEach((f) => { M.$('#f-' + f).removeAttribute('aria-invalid'); M.$('#e-' + f).hidden = true; });
    status.className = 'lab__status is-success';
    status.textContent = M.t('lab.success');
    M.ui.toast(M.t('lab.success'), 'rocket');
    M.emit('lab', { ok: true });
    filter = 'all';
    order = 'new';
    M.$('#lab-sort').value = 'new';
    M.$$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === 'all')));
    const stage = M.$('.lab__stage');
    stage.classList.remove('is-launching');
    void stage.offsetWidth;
    stage.classList.add('is-launching');
    paintPreview();
    paintWall();
    setTimeout(() => {
      const fresh = M.$(`.idea[data-id="${entry.id}"]`);
      if (!fresh) return;
      fresh.classList.add('is-new');
      M.anim.scrollTo(M.$('#ideas'));
    }, M.reducedMotion() ? 0 : 900);
  }

  M.page = {
    init() {
      const root = content();
      root.addEventListener('input', (e) => {
        if (!e.target.closest('#lab-form')) return;
        const name = e.target.name;
        draft[name] = e.target.value;
        const counter = M.$(`[data-count-for="${name}"]`);
        if (counter) counter.textContent = `${e.target.value.length}/${RULES[name][1]}`;
        if (e.target.getAttribute('aria-invalid') === 'true') validate(name);
        M.$('#lab-status').textContent = '';
        paintPreview();
      });
      root.addEventListener('change', (e) => {
        if (e.target.id === 'lab-sort') { order = e.target.value; paintWall(); }
        if (e.target.id === 'f-domain') { draft.domain = e.target.value; validate('domain'); paintPreview(); }
      });
      root.addEventListener('focusout', (e) => {
        if (e.target.closest('#lab-form') && e.target.name && draft[e.target.name].trim()) validate(e.target.name);
      });
      root.addEventListener('submit', (e) => { e.preventDefault(); submit(e.target); });
      root.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-filter]');
        if (chip) {
          filter = chip.dataset.filter;
          M.$$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === chip)));
          paintWall();
        }
        if (e.target.closest('[data-random]')) {
          const list = all();
          openIdea(list[Math.floor(Math.random() * list.length)].id);
        }
        const item = e.target.closest('.idea');
        if (!item) return;
        if (e.target.closest('[data-open]')) openIdea(item.dataset.id);
        const like = e.target.closest('[data-like]');
        if (like) {
          const list = likes();
          const on = !list.includes(item.dataset.id);
          M.store.setJSON('likes', on ? list.concat(item.dataset.id) : list.filter((x) => x !== item.dataset.id));
          like.setAttribute('aria-pressed', String(on));
          like.querySelector('span').textContent = M.t(on ? 'lab.liked' : 'lab.like');
          like.classList.toggle('is-popping', on);
          if (!on && filter === 'liked') paintWall();
        }
      });
    },
    render
  };
})(window.MUSEUM);
