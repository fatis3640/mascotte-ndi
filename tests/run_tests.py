"""Tests de bout en bout d'AÏRA sur la démo réelle (Chrome headless via Playwright).
Usage : python tests/run_tests.py   (pip install playwright ; Chrome ou Edge installé)
La démo est servie en HTTP local (comme GitHub Pages). Écrit le rapport dans tests/resultats.txt."""
import pathlib, sys, json, threading, functools, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/'
URL = BASE + 'index.html' 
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

    def fresh(reduced=False, qs='', size=(1280, 820), wait=200):
        ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, reduced_motion='reduce' if reduced else 'no-preference')
        page = ctx.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.on('console', lambda m: page.errors.append('console: ' + m.text) if m.type == 'error' else None)
        page.on('requestfailed', lambda r: page.errors.append('missing: ' + r.url))
        page.clock.install()
        page.goto(URL + qs)
        page.wait_for_timeout(wait)
        return ctx, page

    def bub(page):
        return page.evaluate("(() => { const b = document.querySelector('.aira-bubble'); return b.classList.contains('is-on') ? {text: b.querySelector('.aira-text').textContent, kind: b.dataset.kind} : {text: '', kind: null}; })()")

    state = lambda page: page.evaluate('Aira.state')
    ring_on = lambda page: page.evaluate("document.querySelector('.aira-ring').classList.contains('is-on')")

    def enter(page, wait=2300):   # plus d'écran d'accueil : AÏRA apparaît dès le chargement
        page.wait_for_timeout(wait)

    def menu(page, label):
        page.click('.aira-btn')
        page.wait_for_timeout(150)
        page.click(f'.aira-menu [data-help="{label}"]')
        page.wait_for_timeout(900)

    # ================= 1. Originale & intégrée : 8 états, transitions =================
    ctx, p = fresh(wait=250)
    check('Clarté', 'Entrée directe : la mission et AÏRA visibles dès le chargement', p.is_visible('#capsule') and p.is_visible('.aira-btn') and not p.query_selector('#arrival'))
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
    p.click('#nav-hall'); p.wait_for_timeout(400)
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
    check('3-Aide', '« Explique ce lieu » : explication réelle, puis « Rappel » sans répéter', 'Le hall réunit' in b1 and b2.startswith('Rappel'), (b1[:40], b2[:40]))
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
    p.click('#nav-hall'); p.wait_for_timeout(300)
    p.click('#cap-again'); p.wait_for_timeout(200)
    menu(p, 'assist')
    b = bub(p)
    check('3-Aide', '« Aide-moi » sur la mission : consigne + champ désigné', 'formulaire' in b['text'] and ring_on(p), b)
    check('3-Aide', 'Aucun bouton factice : 5 aides branchées', p.evaluate("document.querySelectorAll('.aira-menu [data-help]').length") == 5)

    # Inactivité : une fois par lieu, jamais pendant une lecture
    p.click('#nav-hall'); p.wait_for_timeout(300); p.keyboard.press('Escape')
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
    check('3-Mémoire', 'Mémoire : lieu actuel/précédent, salles, missions, explications', j['place'] == 'climat' and j['prev'] == 'hall' and 'capsule' in j['tasks'] and 'hall' in j['explained'], j)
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
    ctx, p = fresh(); p.keyboard.press('Escape'); p.wait_for_timeout(150)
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
    p.click('#nav-hall'); p.wait_for_timeout(300); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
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
    p.click('#nav-hall'); p.wait_for_timeout(200)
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

    ctx, p = fresh(reduced=True, wait=250)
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
    check('5-Accessibilité', 'Changement de langue → page et AÏRA en anglais, LTR', p.evaluate("document.documentElement.dir === 'ltr' && document.querySelector('#jury-btn [data-t]').textContent === 'Jury tour'"))
    check('Qualité', 'Aucune erreur JS (a11y/langues)', not p.errors, p.errors)
    ctx.close()

    # ================= Intelligence en action : corrections sûres, mémoire, reprise =================
    acts_of = lambda page: page.evaluate("[...document.querySelectorAll('.aira-bubble.is-on .aira-act')].map(x => x.textContent)")
    def submit(page):
        page.click('#capsule button[type=submit]'); page.wait_for_timeout(300)
    ctx, p = fresh(); enter(p); p.keyboard.press('Escape')
    p.fill('#cap-year', '46'); submit(p)
    a = acts_of(p)
    check('Intelligence', 'Année « 46 » → AÏRA propose « Mettre 2046 » sans l’imposer', 'Mettre 2046' in a and p.input_value('#cap-year') == '46', a)
    p.click('.aira-act >> text=Mettre 2046'); p.wait_for_timeout(200)
    check('Intelligence', 'Correction appliquée seulement après le clic, halo retiré', p.input_value('#cap-year') == '2046' and not ring_on(p))
    p.fill('#cap-msg', 'court'); submit(p)
    b, a = bub(p), acts_of(p)
    check('Intelligence', 'Message trop court : AÏRA n’écrit jamais le message à la place du visiteur', 'jamais à ta place' in b['text'] and a == ['Montrer le champ'], (b, a))
    msg = 'Bonjour 2046, ici la Nuit de l’Info !'
    p.fill('#cap-msg', msg); p.fill('#cap-code', 'orbit 46'); submit(p)
    a = acts_of(p)
    check('Intelligence', 'Code « orbit 46 » → proposition « Corriger en ORBIT-46 »', 'Corriger en ORBIT-46' in a, a)
    p.fill('#cap-code', 'ZZZZZ-99'); submit(p)
    a = acts_of(p)
    check('Intelligence', 'Mauvais code, plaque jamais vue → « Aller à la plaque »', 'Aller à la plaque' in a and 'plaque' in bub(p)['text'], a)
    p.click('.aira-act >> text=Aller à la plaque'); p.wait_for_timeout(700)
    check('Intelligence', '« Aller à la plaque » : vraie navigation + focus sur l’objet', p.evaluate("location.hash === '#/room/mars' && document.activeElement.id === 'ex-mars-3'"))
    p.keyboard.press('Escape'); p.click('#ex-mars-3'); p.wait_for_timeout(300)
    b = bub(p)
    check('Intelligence', 'Objet clé lu → AÏRA retient le code et propose de revenir au hall', b['kind'] == 'note' and 'ORBIT-46' in b['text'] and 'hall' in b['text'], b)
    p.click('.aira-act'); p.wait_for_timeout(700)
    check('Intelligence', 'Retour au hall : le brouillon de capsule est conservé', p.evaluate('location.hash') == '#/hall' and p.input_value('#cap-msg') == msg and p.input_value('#cap-code') == 'ZZZZZ-99')
    submit(p)
    a = acts_of(p)
    check('Intelligence', 'Mémoire de visite → « Remplir ORBIT-46 » (une étape économisée)', 'Remplir ORBIT-46' in a and 'souviens' in bub(p)['text'], a)
    p.click('.aira-act >> text=Remplir ORBIT-46'); p.wait_for_timeout(200); submit(p)
    check('Intelligence', 'Parcours complet → vraie réussite (capsule scellée)', p.is_visible('.sealed') and bub(p)['kind'] == 'done')
    check('Qualité', 'Aucune erreur (parcours intelligent)', not p.errors, p.errors)
    ctx.close()

    # ================= Parcours jury, réglages, langue =================
    ctx, p = fresh(); enter(p); p.keyboard.press('Escape')
    check('Clarté', 'Parcours jury fermé par défaut (0/5)', p.is_hidden('#jury') and p.text_content('#jury-count') == '0/5')
    for k, w in (('ctx', 1500), ('help', 1800), ('ctl', 3500), ('acc', 600), ('orig', 9000)):
        if p.is_hidden('#jury'): p.click('#jury-btn'); p.wait_for_timeout(200)
        p.click(f'[data-jury="{k}"]'); p.wait_for_timeout(w)
        p.click('#jury-btn'); p.wait_for_timeout(200)
        ok = p.evaluate(f"document.querySelector('[data-jury=\"{k}\"]').closest('li').classList.contains('is-ok')")
        check('Parcours jury', f'Scénario « {k} » réellement joué et vérifié (✓)', ok)
        p.click('#jury-btn'); p.wait_for_timeout(100)
    check('Parcours jury', 'Compteur 5/5', p.text_content('#jury-count') == '5/5', p.text_content('#jury-count'))
    p.click('#jury-btn'); p.wait_for_timeout(150)
    check('Parcours jury', 'Contrôle : « 0 message automatique pendant le silence » mesuré', '0 message' in p.text_content('#jury'), p.text_content('#jury'))
    p.keyboard.press('Escape'); p.wait_for_timeout(100)
    check('Parcours jury', 'Le silence est levé après le scénario', p.evaluate('Aira.prefs.muted') is False)
    menu(p, 'where')
    p.click('#set-btn'); p.wait_for_timeout(200)
    p.keyboard.press('Escape'); p.wait_for_timeout(100)
    check('Clarté', 'Échap ferme les réglages sans congédier le message d’AÏRA', p.is_hidden('#settings') and bub(p)['kind'] == 'help' and p.evaluate("document.activeElement.id") == 'set-btn')
    p.click('#set-btn'); p.wait_for_timeout(200)
    p.click('label:has(#set-muted)'); p.check('input[name=set-level][value="2"]'); p.wait_for_timeout(100)
    p.reload(); p.wait_for_timeout(400)
    p.click('#set-btn'); p.wait_for_timeout(200)
    check('4-Contrôle', 'Réglages (silence + niveau) conservés après rechargement', p.evaluate('Aira.prefs.muted && Aira.prefs.level === 2') and p.is_checked('#set-muted'))
    p.click('label:has(#set-muted)'); p.keyboard.press('Escape')
    check('Clarté', 'Langue : seule la langue courante est affichée', p.text_content('#lang-cur') == 'FR' and p.is_hidden('#lang-menu'))
    p.click('#lang-btn'); p.wait_for_timeout(150)
    opts = p.evaluate("[...document.querySelectorAll('#lang-menu button')].map(b => b.textContent)")
    check('Clarté', 'La flèche propose les deux autres langues', opts == ['English', 'العربية'], opts)
    p.click('#lang-menu [data-lang="ar"]'); p.wait_for_timeout(250)
    check('5-Accessibilité', 'Passage en arabe depuis le menu → RTL + libellé « ع »', p.evaluate("document.documentElement.dir") == 'rtl' and p.text_content('#lang-cur') == 'ع')
    check('Qualité', 'Aucune erreur (jury/réglages/langue)', not p.errors, p.errors)
    ctx.close()

    # ================= Affichage 360 / 768 / 1280 =================
    for (w, h, lg) in ((360, 740, 'ar'), (768, 1024, 'en'), (1280, 820, 'fr')):
        ctx, p = fresh(size=(w, h), qs='?lang=' + lg); enter(p, 2600)
        ov = p.evaluate('document.documentElement.scrollWidth - innerWidth')
        out = p.evaluate("""[...document.querySelectorAll('.brand, .tools button')].filter(n => { const r = n.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + .5; }).length""")
        check('Affichage', f'{w}px : aucun débordement horizontal, en-tête entier', ov <= 0 and out == 0, (ov, out))
        if w >= 1100:
            hit = p.evaluate("""(() => { const b = document.querySelector('.aira-bubble').getBoundingClientRect(), a = document.querySelector('.aira-btn').getBoundingClientRect();
              return [...document.querySelectorAll('.view h1, .view p, .view label, .view input, .view textarea, .view button, .view a')].filter(n => { const r = n.getBoundingClientRect();
                return [b, a].some(z => r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top); }).length; })()""")
            check('Affichage', f'{w}px : la bulle et AÏRA ne recouvrent aucun élément', hit == 0, hit)
        p.keyboard.press('Escape')
        p.fill('#cap-msg', 'x'); p.fill('#cap-year', ''); p.click('#capsule button[type=submit]'); p.wait_for_timeout(1200)
        free = p.evaluate("""(() => { const f = document.getElementById('cap-year'), r = f.getBoundingClientRect();
            return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === f; })()""")
        check('Affichage', f'{w}px : le champ en erreur reste visible et cliquable (ni bulle ni AÏRA dessus)', free)
        check('Qualité', f'{w}px : 0 erreur console, 0 fichier manquant', not p.errors, p.errors)
        ctx.close()

    # Vitesse de chargement (serveur local, sans cache)
    ctx = browser.new_context(); p = ctx.new_page(); p.goto(URL); p.wait_for_load_state('load'); p.wait_for_timeout(300)
    perf = p.evaluate("""(() => { const n = performance.getEntriesByType('navigation')[0];
        const kb = performance.getEntriesByType('resource').reduce((s, r) => s + (r.encodedBodySize || r.transferSize || 0), n.encodedBodySize || 0) / 1024;
        return [Math.round(n.loadEventEnd), Math.round(kb)]; })()""")
    check('Qualité', f'Chargement : {perf[0]} ms, {perf[1]} Ko au total (< 1 s, < 250 Ko)', perf[0] < 1000 and perf[1] < 250, perf)
    ctx.close()

    # Intégration en 2 lignes sur une page vierge
    ctx = browser.new_context(); p = ctx.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(BASE + 'tests/')
    p.set_content(f"""<!DOCTYPE html><html lang="en"><head><link rel="stylesheet" href="{BASE}aira/aira.css">
      <script src="{BASE}aira/aira.js"></script></head><body><h1>Other app</h1></body></html>""")
    p.wait_for_timeout(2900)
    ok = p.evaluate("!!document.querySelector('.aira') && Aira.lang === 'en'")
    p.evaluate("Aira.notify('page_changed', {page: 'x', title: 'X'}); Aira.notify('action_failed', {reason: 'required', label: 'Email'})")
    p.wait_for_timeout(200)
    check('Intégration', 'Deux lignes suffisent : montage auto + notify sans config', ok and 'Email' in bub(p)['text'] and not errs, (ok, bub(p), errs))
    ctx.close()
    browser.close()
srv.shutdown()

passed = sum(1 for r in results if r[2])
lines = [f'Résultats : {passed}/{len(results)} tests réussis', '']
for g, n, ok, d in results:
    lines.append(f"{'✅' if ok else '❌'} [{g}] {n}" + ('' if ok else f'  ({d})'))
(ROOT / 'tests' / 'resultats.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(f'\n{passed}/{len(results)} PASS')
sys.exit(0 if passed == len(results) else 1)
