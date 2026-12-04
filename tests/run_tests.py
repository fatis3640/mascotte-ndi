"""Tests de bout en bout d'AÏRA sur la démo réelle (Chrome headless via Playwright).
Usage : python tests/run_tests.py   (pip install playwright ; Chrome ou Edge installé)
Écrit le rapport dans tests/resultats.txt."""
import pathlib, sys, json
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()
results = []

def check(group, name, ok, detail=''):
    results.append((group, name, bool(ok), detail))
    print(('PASS' if ok else 'FAIL'), f'[{group}]', name, ('— ' + str(detail)) if detail and not ok else '')

def lum(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]

def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + .05) / (lb + .05)

with sync_playwright() as pw:
    try:
        browser = pw.chromium.launch(channel='chrome')
    except Exception:
        browser = pw.chromium.launch(channel='msedge')

    def fresh(reduced=False, qs=''):
        ctx = browser.new_context(viewport={'width': 1280, 'height': 820}, reduced_motion='reduce' if reduced else 'no-preference')
        page = ctx.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.clock.install()
        page.goto(URL + qs)
        page.wait_for_timeout(200)
        return ctx, page

    def bub(page):
        return page.evaluate("(() => { const b = document.querySelector('.aira-bubble'); return b.classList.contains('is-on') ? {text: b.querySelector('.aira-text').textContent, kind: b.dataset.kind} : {text: '', kind: null}; })()")

    state = lambda page: page.evaluate('Aira.state')
    ring_on = lambda page: page.evaluate("document.querySelector('.aira-ring').classList.contains('is-on')")

    def enter(page, wait=2300):
        page.click('#enter')
        page.wait_for_timeout(wait)

    def menu(page, label):
        page.click('.aira-btn')
        page.wait_for_timeout(150)
        page.click(f'.aira-menu [data-help="{label}"]')
        page.wait_for_timeout(900)

    # ================= 1. Originale & intégrée : 8 états, transitions =================
    ctx, p = fresh()
    check('1-États', 'Arrivée : compteur 2026 → 2046', p.wait_for_function("document.getElementById('arr-to').textContent === '2046'", timeout=5000) is not None)
    p.click('#enter'); p.wait_for_timeout(250)
    check('1-États', 'Portail temporel au premier contact', p.evaluate("document.querySelector('.aira').classList.contains('is-portal')"))
    p.wait_for_timeout(2100)
    b = bub(p)
    check('1-États', 'Premier contact → état "welcome" + message', state(p) == 'welcome' and b['kind'] == 'first', (state(p), b))
    acts = p.evaluate("[...document.querySelectorAll('.aira-act')].map(x => x.textContent)")
    check('1-États', 'Premier contact passable (« Plus tard »)', 'Plus tard' in acts, acts)
    seen = set()
    p.evaluate("""window.__st = new Set(); new MutationObserver(() => __st.add(document.querySelector('.aira').dataset.state))
      .observe(document.querySelector('.aira'), {attributes: true, attributeFilter: ['data-state']});""")
    tr = p.evaluate("getComputedStyle(document.querySelector('.ai-armr')).transitionDuration")
    check('1-États', 'Transitions CSS entre états (bras, ailes, visage)', tr not in ('0s', ''), tr)

    # ================= 2. Contexte =================
    p.click('#nav-web'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'room_entered : message propre à la salle Web', b['kind'] == 'intro' and 'Web ouvert' in b['text'], b)
    p.click('#nav-ia'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'room_entered : message différent pour la salle IA', b['kind'] == 'intro' and 'IA compagne' in b['text'], b)
    p.keyboard.press('Escape'); p.wait_for_timeout(100)
    p.click('#nav-web'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'Pas de répétition de l’intro au retour (niveau équilibré)', b['kind'] != 'intro', b)
    for i in (1, 2, 3):
        p.click(f'#ex-web-{i}'); p.wait_for_timeout(120)
    p.wait_for_timeout(200)
    b = bub(p)
    check('2-Contexte', 'Salle terminée → félicitation + étape suivante', b['kind'] == 'roomDone' and 'Ensuite' in b['text'], b)
    check('3-Mémoire', 'Mémoire : objets découverts', p.evaluate('Aira.journey.exhibits.length') == 3)

    # Mission : vraie erreur puis vraie réussite
    p.click('#nav-mission'); p.wait_for_timeout(400)
    p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'action_failed (vide) : explication + champ nommé', state(p) == 'worried' and 'Année d’ouverture' in b['text'] and 'vide' in b['text'], b)
    check('2-Contexte', 'action_failed : halo sur le champ fautif', ring_on(p) and p.evaluate("document.querySelector('.aira-ring').dataset.mode") == 'warn')
    covered = p.evaluate("""(() => { const f = document.getElementById('cap-year'), r = f.getBoundingClientRect();
        return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === f; })()""")
    check('3-Aide', 'Le halo ne couvre pas le champ (clic possible au centre)', covered)
    check('2-Contexte', 'Le formulaire marque aria-invalid', p.get_attribute('#cap-year', 'aria-invalid') == 'true')
    p.fill('#cap-year', '2050'); p.wait_for_timeout(150)
    p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'Plage invalide → « entre 2027 et 2046 »', 'entre 2027 et 2046' in b['text'], b)
    p.fill('#cap-year', '2040'); p.wait_for_timeout(150)
    check('2-Contexte', 'Champ corrigé → halo retiré, visage apaisé', (not ring_on(p)) and state(p) == 'calm', state(p))
    p.fill('#cap-msg', 'salut'); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'Message trop court → nombre exact de caractères', 'au moins 20' in b['text'] and 'il y en a 5' in b['text'], b)
    p.fill('#cap-msg', 'Bonjour le futur, gardez la planète belle.')
    p.fill('#cap-code', 'ABCDE-12'); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'Mauvais code → indice (plaque de la salle Mars)', 'plaque' in b['text'], b)
    p.fill('#cap-code', 'orbit-46'); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'task_completed → état "happy" + bravo + étape suivante', state(p) == 'happy' and 'Bravo' in b['text'] and 'Ensuite' in b['text'], (state(p), b))
    check('2-Contexte', 'Succès réel : capsule scellée affichée', p.is_visible('.sealed'))

    # Aide (menu)
    menu(p, 'where')
    b = bub(p)
    check('3-Aide', '« Où suis-je ? » : lieu actuel + précédent + salles', 'Tu es dans' in b['text'] and 'Avant' in b['text'] and 'sur 4' in b['text'], b)
    check('3-Aide', '« Où suis-je ? » désigne le lien réel du lieu', ring_on(p))
    menu(p, 'explain')
    b1 = bub(p)['text']
    menu(p, 'explain')
    b2 = bub(p)['text']
    check('3-Aide', '« Explique ce lieu » : explication réelle, puis « Rappel » sans répéter', 'Trois champs' in b1 and b2.startswith('Rappel'), (b1[:40], b2[:40]))
    menu(p, 'next')
    b = bub(p)
    check('3-Aide', '« Et ensuite ? » : suggestion + ce qui reste', 'Il reste' in b['text'], b)
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-help="guide"]')
    p.wait_for_timeout(300)
    check('1-États', 'Recherche d’aide → visage "thinking"', state(p) == 'thinking', state(p))
    p.wait_for_timeout(700)
    check('1-États', 'Guide-moi → état "guiding" (bras orienté)', state(p) == 'guiding' and p.evaluate("document.querySelector('.aira').dataset.arm") in ('l', 'r'))
    target = p.evaluate("(() => { const r = document.querySelector('.aira-ring').getBoundingClientRect(); return [r.width > 0, r.height > 0]; })()")
    check('3-Aide', '« Guide-moi » entoure un élément réel', ring_on(p) and all(target))
    before = p.evaluate('location.hash')
    p.click('.aira-act'); p.wait_for_timeout(400)
    check('3-Aide', 'Bouton « Y aller » : navigation réelle', p.evaluate('location.hash') != before, (before, p.evaluate('location.hash')))
    p.click('#nav-mission'); p.wait_for_timeout(300)
    p.click('#cap-again'); p.wait_for_timeout(200)
    menu(p, 'assist')
    b = bub(p)
    check('3-Aide', '« Aide-moi » sur la mission : consigne + champ désigné', 'formulaire' in b['text'] and ring_on(p), b)
    check('3-Aide', 'Aucun bouton factice : 5 aides branchées', p.evaluate("document.querySelectorAll('.aira-menu [data-help]').length") == 5)

    # Inactivité : une fois par lieu, jamais pendant une lecture
    p.click('#nav-map'); p.wait_for_timeout(300); p.keyboard.press('Escape')
    p.mouse.move(5, 5)
    p.clock.fast_forward(47000); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'user_idle (45 s) → suggestion douce', b['kind'] == 'idle', b)
    p.keyboard.press('Escape'); p.mouse.move(8, 8)
    p.clock.fast_forward(47000); p.wait_for_timeout(300)
    check('2-Contexte', 'user_idle : pas de répétition au même endroit', bub(p)['kind'] != 'idle')
    p.click('#nav-climat'); p.wait_for_timeout(300); p.keyboard.press('Escape')
    p.evaluate("(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.lead')); getSelection().removeAllRanges(); getSelection().addRange(r); })()")
    p.clock.fast_forward(47000); p.wait_for_timeout(300)
    check('2-Contexte', 'user_idle : ne coupe pas une lecture (texte sélectionné)', bub(p)['kind'] != 'idle')
    p.evaluate('getSelection().removeAllRanges()')
    p.clock.fast_forward(160000); p.wait_for_timeout(300)
    check('1-États', 'Longue inactivité → état "resting"', state(p) == 'resting', state(p))
    p.mouse.move(300, 300); p.wait_for_timeout(200)
    check('1-États', 'Activité → réveil (calm)', state(p) == 'calm', state(p))
    j = p.evaluate('Aira.journey')
    check('3-Mémoire', 'Mémoire : lieu actuel/précédent, salles, missions, explications', j['place'] == 'climat' and j['prev'] == 'map' and 'capsule' in j['tasks'] and 'mission' in j['explained'], j)
    stored = p.evaluate("sessionStorage.getItem('aira:journey') !== null && localStorage.getItem('aira:journey') === null")
    check('3-Mémoire', 'Mémoire en sessionStorage uniquement', stored)
    p.click('#nav-end'); p.wait_for_timeout(400)
    b = bub(p)
    check('1-États', 'Fin de visite → état "farewell" + bilan', state(p) == 'farewell' and 'Merci pour ce voyage' in b['text'], (state(p), b))
    st = set(p.evaluate('[...__st]'))
    eight = {'calm', 'welcome', 'happy', 'thinking', 'guiding', 'worried', 'resting', 'farewell'}
    check('1-États', 'Les 8 états atteints par de vrais événements', eight <= st, sorted(eight - st))
    p.reload(); p.wait_for_timeout(2500)
    check('2-Contexte', 'Premier contact : une seule fois (rechargement)', bub(p)['kind'] != 'first' and not p.evaluate("document.querySelector('.aira').classList.contains('is-portal')"))
    check('Qualité', 'Aucune erreur JS (parcours complet)', not p.errors, p.errors)
    ctx.close()

    # Passer le portail
    ctx, p = fresh()
    p.click('#enter'); p.wait_for_timeout(200); p.keyboard.press('Escape'); p.wait_for_timeout(150)
    check('Créativité', 'Portail passable (Échap) → message immédiat', not p.evaluate("document.querySelector('.aira').classList.contains('is-portal')") and bub(p)['kind'] == 'first')
    ctx.close()

    # ================= 4. Contrôle utilisateur =================
    ctx, p = fresh(); enter(p); p.keyboard.press('Escape')
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-pref="min"]'); p.wait_for_timeout(200)
    check('4-Contrôle', 'Réduire : AÏRA devient une pastille', p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    p.click('#nav-web'); p.wait_for_timeout(300)
    check('4-Contrôle', 'Réduite : aucun message automatique', bub(p)['kind'] is None)
    p.reload(); p.wait_for_timeout(300)
    check('4-Contrôle', 'Réduction mémorisée (localStorage)', p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    p.click('.aira-btn'); p.wait_for_timeout(200)
    check('4-Contrôle', 'Restaurer en un clic', not p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    # Silence
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-pref="muted"]'); p.wait_for_timeout(200)
    p.keyboard.press('Escape')
    p.click('#nav-ia'); p.wait_for_timeout(300)
    check('4-Contrôle', 'Silence : pas d’intro de salle', bub(p)['kind'] is None, bub(p))
    p.click('#nav-mission'); p.wait_for_timeout(300); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    check('4-Contrôle', 'Silence : erreur → visage seulement, ni bulle ni halo', bub(p)['kind'] is None and not ring_on(p) and state(p) == 'worried')
    p.mouse.move(3, 3); p.clock.fast_forward(60000); p.wait_for_timeout(300)
    check('4-Contrôle', 'Silence : pas de message d’inactivité', bub(p)['kind'] is None)
    check('4-Contrôle', 'Clippy ne contourne jamais le silence', p.evaluate('Aira.clippy(true)') is False and p.evaluate('Aira.prefs.clippy') is False)
    p.reload(); p.wait_for_timeout(300)
    check('4-Contrôle', 'Silence mémorisé (localStorage)', p.evaluate('Aira.prefs.muted') is True)
    menu(p, 'where')
    check('4-Contrôle', 'Silence : l’aide demandée répond quand même', 'Tu es dans' in bub(p)['text'])
    p.evaluate('Aira.mute(false)'); p.wait_for_timeout(100)
    # Clippy
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-pref="clippy"]'); p.wait_for_timeout(300)
    b = bub(p)
    check('4-Contrôle', 'Mode Clippy activable + bouton « Arrêter »', b['kind'] == 'clippy' and p.evaluate("[...document.querySelectorAll('.aira-act')].some(x => /Arrêter/.test(x.textContent))"))
    p.keyboard.press('Escape'); p.wait_for_timeout(100)
    check('4-Contrôle', 'Clippy : Échap l’éteint', p.evaluate('Aira.prefs.clippy') is False)
    p.evaluate('Aira.clippy(true)'); p.wait_for_timeout(100); p.evaluate("document.querySelector('.aira-x').click()")
    p.mouse.move(9, 9); p.clock.fast_forward(20000); p.wait_for_timeout(300)
    b = bub(p)
    check('4-Contrôle', 'Clippy : relance (volontairement) envahissante', b['kind'] == 'clippy', b)
    overlap = p.evaluate("""(() => { const b = document.querySelector('.aira-bubble').getBoundingClientRect(), m = document.querySelector('.view h1').getBoundingClientRect();
        return !(b.right < m.left || b.left > m.right || b.bottom < m.top || b.top > m.bottom); })()""")
    check('4-Contrôle', 'Clippy : ne recouvre pas le titre du contenu', not overlap)
    p.evaluate('Aira.clippy(false)')
    check('Qualité', 'Aucune erreur JS (contrôles)', not p.errors, p.errors)
    ctx.close()

    # Niveaux : effets réels
    def level_run(level):
        c, q = fresh(); enter(q); q.keyboard.press('Escape')
        q.evaluate(f'Aira.setLevel({level})')
        q.click('#nav-mars'); q.wait_for_timeout(300)
        r = bub(q)
        q.keyboard.press('Escape'); q.click('#ex-mars-1'); q.wait_for_timeout(300)
        r2 = bub(q)
        c.close()
        return r, r2
    r0, e0 = level_run(0); r1, e1 = level_run(1); r2, e2 = level_run(2)
    check('4-Contrôle', 'Discrète : aucune intro de salle', r0['kind'] is None, r0)
    check('4-Contrôle', 'Équilibrée : intro sans anecdote', r1['kind'] == 'intro' and 'boîte aux lettres' not in r1['text'], r1)
    check('4-Contrôle', 'Bavarde : intro + anecdote', r2['kind'] == 'intro' and 'boîte aux lettres' in r2['text'], r2)
    check('4-Contrôle', 'Bavarde seulement : réaction à chaque objet', e2['kind'] == 'exhibit' and e1['kind'] != 'exhibit' and e0['kind'] != 'exhibit', (e0, e1, e2))

    # Personnalités : seulement les mots
    ctx, p = fresh(); enter(p); p.keyboard.press('Escape')
    texts = {}
    for per in ('gentle', 'explorer', 'playful'):
        p.evaluate(f"Aira.setPersona('{per}'); Aira.resetFirstVisit(); Aira.notify('first_visit', {{force: true}})")
        p.wait_for_timeout(2200)
        texts[per] = bub(p)['text']
    check('Créativité', 'Trois personnalités = trois formulations', len(set(texts.values())) == 3, texts)
    p.evaluate("Aira.mute(true)")
    p.evaluate("Aira.setPersona('playful'); Aira.resetFirstVisit()")
    check('Créativité', 'Personnalité ne lève jamais le silence', p.evaluate("Aira.notify('first_visit', {force: true})") is False)
    ctx.close()

    # ================= 5. Accessibilité =================
    ctx, p = fresh(); enter(p); p.keyboard.press('Escape')
    p.click('#nav-map'); p.wait_for_timeout(200)
    p.keyboard.press('Alt+a'); p.wait_for_timeout(100)
    check('5-Accessibilité', 'Alt+A amène le focus sur AÏRA', p.evaluate("document.activeElement === document.querySelector('.aira-btn')"))
    p.keyboard.press('Enter'); p.wait_for_timeout(200)
    check('5-Accessibilité', 'Entrée ouvre le menu, focus sur la 1re aide', p.evaluate("!document.getElementById('aira-menu').hidden && document.activeElement.dataset.help === 'guide'"))
    p.keyboard.press('Tab'); p.keyboard.press('Tab')
    check('5-Accessibilité', 'Tab parcourt les actions du menu', p.evaluate("document.activeElement.dataset.help === 'where'"))
    p.keyboard.press('Shift+Tab'); p.keyboard.press('Enter'); p.wait_for_timeout(900)
    check('5-Accessibilité', 'Aide déclenchable au clavier', bub(p)['text'] != '')
    live = p.evaluate("document.querySelector('.aira-live').textContent")
    check('5-Accessibilité', 'aria-live annonce le message', live == bub(p)['text'] and live != '', live)
    p.click('.aira-btn'); p.wait_for_timeout(150); p.keyboard.press('Escape'); p.wait_for_timeout(100)
    check('5-Accessibilité', 'Échap ferme le menu et rend le focus', p.evaluate("document.getElementById('aira-menu').hidden && document.activeElement === document.querySelector('.aira-btn')"))
    p.click('.aira-btn'); p.wait_for_timeout(150)
    unnamed = p.evaluate("""[...document.querySelectorAll('.aira button, .aira select, .aira input')].filter(b => {
        const n = (b.getAttribute('aria-label') || b.textContent || (b.closest('label') && b.closest('label').textContent) || '').trim();
        return !n; }).length""")
    check('5-Accessibilité', 'Tous les contrôles d’AÏRA ont un nom', unnamed == 0, unnamed)
    outline = p.evaluate("(() => { document.querySelector('.aira-menu button').focus(); return getComputedStyle(document.querySelector('.aira-menu button:focus-visible') || document.querySelector('.aira-menu button')).outlineStyle; })()")
    check('5-Accessibilité', 'Focus visible (outline) sur les contrôles', outline != 'none', outline)
    fs = p.evaluate("parseFloat(getComputedStyle(document.querySelector('.aira-text')).fontSize)")
    check('5-Accessibilité', 'Texte de bulle ≥ 15 px', fs >= 15, fs)
    pairs = [('#f2fbff', '#0c1530', 'texte bulle'), ('#f2fbff', '#142047', 'texte bulle (haut)'), ('#061226', '#5ff0ff', 'bouton action'),
             ('#a9c8e0', '#0c1530', 'titres menu'), ('#c9dcef', '#142047', 'bouton ×'), ('#b3c3dd', '#070d22', 'texte secondaire démo'),
             ('#b3c3dd', '#111d42', 'texte secondaire carte'), ('#ffb05c', '#111d42', 'message d’erreur'), ('#ffd36b', '#111d42', 'marque visité'),
             ('#061226', '#ffb05c', 'étiquette halo alerte')]
    worst = min((ratio(a, b), n) for a, b, n in pairs)
    check('5-Accessibilité', f'Contraste AA ≥ 4.5:1 (pire : {worst[1]} {worst[0]:.2f}:1)', worst[0] >= 4.5)
    check('5-Accessibilité', 'Aucune dépendance au son (pas d’audio)', p.evaluate("!document.querySelector('audio, video') && !('speechSynthesis' in window && speechSynthesis.speaking)"))
    ctx.close()

    ctx, p = fresh(reduced=True)
    check('5-Accessibilité', 'Mouvement réduit : arrivée statique (2046 direct)', p.evaluate("document.getElementById('arr-to').textContent") == '2046')
    p.click('#enter'); p.wait_for_timeout(250)
    check('5-Accessibilité', 'Mouvement réduit : pas de portail animé, message direct', not p.evaluate("document.querySelector('.aira').classList.contains('is-portal')") and bub(p)['kind'] == 'first')
    p.evaluate("Aira.notify('task_completed', {task: 'x', title: 'Test'})"); p.wait_for_timeout(200)
    anims = p.evaluate("document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.aira')).length")
    spark = p.evaluate("getComputedStyle(document.querySelector('.ai-spark')).opacity")
    check('5-Accessibilité', 'Mouvement réduit : 0 animation, état lisible en statique', anims == 0 and spark == '1', (anims, spark))
    ctx.close()

    ctx, p = fresh(qs='?lang=ar')
    enter(p)
    d = p.evaluate("[document.documentElement.dir, document.querySelector('.aira').dir, document.querySelector('.aira').getBoundingClientRect().left < 200]")
    check('5-Accessibilité', 'Arabe : RTL page + AÏRA à gauche', d == ['rtl', 'rtl', True], d)
    check('5-Accessibilité', 'Arabe : premier message traduit', 'آيرا' in bub(p)['text'], bub(p))
    p.evaluate("Aira.setLang('en')"); p.wait_for_timeout(200)
    check('5-Accessibilité', 'Changement de langue → page et AÏRA en anglais, LTR', p.evaluate("document.documentElement.dir === 'ltr' && document.querySelector('#nav-map').textContent === 'Map'"))
    check('Qualité', 'Aucune erreur JS (a11y/langues)', not p.errors, p.errors)
    ctx.close()

    # Intégration en 2 lignes sur une page vierge
    ctx = browser.new_context(); p = ctx.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto((ROOT / 'tests').as_uri())
    p.set_content(f"""<!DOCTYPE html><html lang="en"><head><link rel="stylesheet" href="{(ROOT / 'aira/aira.css').as_uri()}">
      <script src="{(ROOT / 'aira/aira.js').as_uri()}"></script></head><body><h1>Other app</h1></body></html>""")
    p.wait_for_timeout(2900)
    ok = p.evaluate("!!document.querySelector('.aira') && Aira.lang === 'en'")
    p.evaluate("Aira.notify('page_changed', {page: 'x', title: 'X'}); Aira.notify('action_failed', {reason: 'required', label: 'Email'})")
    p.wait_for_timeout(200)
    check('Intégration', 'Deux lignes suffisent : montage auto + notify sans config', ok and 'Email' in bub(p)['text'] and not errs, (ok, bub(p), errs))
    ctx.close()
    browser.close()

passed = sum(1 for r in results if r[2])
lines = [f'Résultats : {passed}/{len(results)} tests réussis', '']
for g, n, ok, d in results:
    lines.append(f"{'✅' if ok else '❌'} [{g}] {n}" + ('' if ok else f'  ({d})'))
(ROOT / 'tests' / 'resultats.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(f'\n{passed}/{len(results)} PASS')
sys.exit(0 if passed == len(results) else 1)
