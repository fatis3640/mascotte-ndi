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
    p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    check('6-Capsule', 'Un seul champ à la fois : « Suivant » passe au message', p.is_visible('#cap-msg') and p.is_hidden('#cap-year') and p.is_hidden('#cap-code'))
    p.fill('#cap-msg', 'salut'); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
    b = bub(p)
    check('2-Contexte', 'Message trop court → nombre exact de caractères', 'au moins 20' in b['text'] and 'il y en a 5' in b['text'], b)
    p.fill('#cap-msg', 'Bonjour le futur, gardez la planète belle.'); p.click('#capsule button[type=submit]'); p.wait_for_timeout(300)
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
    menu(p, 'where'); p.click('.aira-act >> text=Explique ce lieu'); p.wait_for_timeout(900)
    b1 = bub(p)['text']
    p.evaluate("Aira.help('explain')"); p.wait_for_timeout(900)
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
    p.evaluate("Aira.help('assist')"); p.wait_for_timeout(900)
    b = bub(p)
    check('3-Aide', '« Aide-moi » sur la mission : consigne + champ désigné', 'formulaire' in b['text'] and ring_on(p), b)
    check('3-Aide', 'Aucun bouton factice : 3 aides + Réglages en orbite, « Explique ce lieu » dans « Où suis-je ? »', p.evaluate("document.querySelectorAll('.aira-menu [data-ring=help] .aira-orb').length") == 4 and 'Le hall réunit' in b1)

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
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-go="set"]'); p.wait_for_timeout(150); p.click('.aira-menu [data-pref="min"]'); p.wait_for_timeout(200)
    check('4-Contrôle', 'Réduire : AÏRA devient une pastille', p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    p.click('#nav-web'); p.wait_for_timeout(300)
    check('4-Contrôle', 'Réduite : aucun message automatique', bub(p)['kind'] is None)
    p.reload(); p.wait_for_timeout(300)
    check('4-Contrôle', 'Réduction mémorisée (localStorage)', p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    p.click('.aira-btn'); p.wait_for_timeout(200)
    check('4-Contrôle', 'Restaurer en un clic', not p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    # Silence
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-go="set"]'); p.wait_for_timeout(150); p.click('.aira-menu [data-pref="muted"]'); p.wait_for_timeout(200)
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
    p.click('.aira-btn'); p.wait_for_timeout(150); p.click('.aira-menu [data-go="set"]'); p.wait_for_timeout(150); p.click('.aira-menu [data-pref="clippy"]'); p.wait_for_timeout(300)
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
    p.keyboard.press('ArrowDown'); p.keyboard.press('ArrowDown')
    check('5-Accessibilité', 'Flèches : on tourne autour d’AÏRA', p.evaluate("document.activeElement.dataset.help === 'next'"))
    p.keyboard.press('ArrowUp'); p.keyboard.press('Enter'); p.wait_for_timeout(900)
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
    check('5-Accessibilité', 'Changement de langue → page et AÏRA en anglais, LTR', p.evaluate("document.documentElement.dir === 'ltr' && document.querySelector('#jury-btn').getAttribute('aria-label').startsWith('Jury tour')"))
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
    submit(p); p.fill('#cap-msg', 'court'); submit(p)
    b, a = bub(p), acts_of(p)
    check('Intelligence', 'Message trop court : AÏRA n’écrit jamais le message à la place du visiteur', 'jamais à ta place' in b['text'] and a == ['Montrer le champ'], (b, a))
    msg = 'Bonjour 2046, ici la Nuit de l’Info !'
    p.fill('#cap-msg', msg); submit(p); p.fill('#cap-code', 'orbit 46'); submit(p)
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
    lit = lambda: p.evaluate("document.querySelectorAll('#jury-btn .star.is-lit').length")
    check('Clarté', 'Parcours jury : 5 étoiles éteintes, panneau fermé', p.is_hidden('#jury') and lit() == 0 and p.evaluate("document.querySelectorAll('#jury-btn .star').length") == 5)
    for k, w in (('ctx', 1500), ('help', 1800), ('ctl', 3500), ('acc', 600), ('orig', 9000)):
        if p.is_hidden('#jury'): p.click('#jury-btn'); p.wait_for_timeout(200)
        p.click(f'[data-jury="{k}"]'); p.wait_for_timeout(w)
        p.click('#jury-btn'); p.wait_for_timeout(200)
        ok = p.evaluate(f"document.querySelector('[data-jury=\"{k}\"]').closest('li').classList.contains('is-ok')")
        check('Parcours jury', f'Scénario « {k} » réellement joué et vérifié (✓)', ok)
        p.click('#jury-btn'); p.wait_for_timeout(100)
    check('Parcours jury', '5 étoiles allumées + nom accessible « 5 sur 5 »', lit() == 5 and '5 élément' in p.get_attribute('#jury-btn', 'aria-label'), p.get_attribute('#jury-btn', 'aria-label'))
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
        p.fill('#cap-year', ''); p.click('#capsule button[type=submit]'); p.wait_for_timeout(1200)
        free = p.evaluate("""(() => { const f = document.getElementById('cap-year'), r = f.getBoundingClientRect();
            return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === f; })()""")
        check('Affichage', f'{w}px : le champ en erreur reste visible et cliquable (ni bulle ni AÏRA dessus)', free)
        check('Qualité', f'{w}px : 0 erreur console, 0 fichier manquant', not p.errors, p.errors)
        ctx.close()

    # ================= Orbite, corps, trait de lumière, ligne du temps, alignement (360 et 1280) =================
    for (w, h, lg) in ((1280, 820, 'fr'), (360, 740, 'ar')):
        ctx, p = fresh(size=(w, h), qs='?lang=' + lg); enter(p); p.keyboard.press('Escape')
        p.keyboard.press('Alt+a'); p.keyboard.press('Enter'); p.wait_for_timeout(600)
        geo = p.evaluate("""(() => { const bs = [...document.querySelectorAll('.aira-orbit:not([hidden]) .aira-orb')].map(b => b.getBoundingClientRect());
            const out = bs.filter(r => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).length;
            // chevauchement réel : cercle/cercle, ou cercle/rectangle pour le curseur de présence
            const C = (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, r: r.width / 2 });
            const isRect = (r) => Math.abs(r.width - r.height) > 2;
            const clash = (a, b) => { if (isRect(a) && isRect(b)) return true; if (isRect(a)) [a, b] = [b, a];
              const c = C(a); if (!isRect(b)) { const d = C(b); return Math.hypot(c.x - d.x, c.y - d.y) < c.r + d.r; }
              const x = Math.max(b.left, Math.min(c.x, b.right)), y = Math.max(b.top, Math.min(c.y, b.bottom)); return Math.hypot(c.x - x, c.y - y) < c.r; };
            let hit = 0; bs.forEach((a, i) => bs.forEach((b, j) => { if (i < j && clash(a, b)) hit++; }));
            return [bs.length, out, hit, document.activeElement.dataset.help]; })()""")
        check('1-Orbite', f'{w}px : 4 bulles autour d’AÏRA, dans l’écran, sans chevauchement, focus sur Guide-moi', geo == [4, 0, 0, 'guide'], geo)
        p.keyboard.press('End'); p.keyboard.press('Enter'); p.wait_for_timeout(600)
        geo2 = p.evaluate("""(() => { const bs = [...document.querySelectorAll('.aira-orbit:not([hidden]) .aira-orb, .aira-orbit:not([hidden]) .aira-presence')].map(b => b.getBoundingClientRect());
            const out = bs.filter(r => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).length;
            // chevauchement réel : cercle/cercle, ou cercle/rectangle pour le curseur de présence
            const C = (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, r: r.width / 2 });
            const isRect = (r) => Math.abs(r.width - r.height) > 2;
            const clash = (a, b) => { if (isRect(a) && isRect(b)) return true; if (isRect(a)) [a, b] = [b, a];
              const c = C(a); if (!isRect(b)) { const d = C(b); return Math.hypot(c.x - d.x, c.y - d.y) < c.r + d.r; }
              const x = Math.max(b.left, Math.min(c.x, b.right)), y = Math.max(b.top, Math.min(c.y, b.bottom)); return Math.hypot(c.x - x, c.y - y) < c.r; };
            let hit = 0; bs.forEach((a, i) => bs.forEach((b, j) => { if (i < j && clash(a, b)) hit++; }));
            return [bs.length, out, hit, document.activeElement.dataset.pref]; })()""")
        check('1-Orbite', f'{w}px : Réglages = 2e orbite (Retour, Silence, Réduire, Clippy, Langue + Présence), focus sur Silence', geo2 == [6, 0, 0, 'muted'], geo2)
        p.focus('.aira-presence input'); p.keyboard.press('ArrowRight' if lg != 'ar' else 'ArrowLeft'); p.wait_for_timeout(150)
        lvl = p.evaluate('Aira.prefs.level')
        check('1-Orbite', f'{w}px : le curseur Présence change le niveau (Discrète ↔ Bavarde)', lvl in (0, 2) and lvl != 1, lvl)
        check('2-Corps', f'{w}px : l’éclat des ailes suit la présence', p.evaluate("document.querySelector('.aira').dataset.level") == str(lvl))
        p.keyboard.press('Escape'); p.wait_for_timeout(150)
        check('1-Orbite', f'{w}px : Échap → retour à la 1re orbite, focus sur Réglages', p.evaluate("document.querySelector('.aira-menu').dataset.ring === 'help' && document.activeElement.dataset.go === 'set'"))
        p.keyboard.press('Escape'); p.wait_for_timeout(150)
        check('1-Orbite', f'{w}px : Échap → fermeture, focus rendu à AÏRA', p.evaluate("document.getElementById('aira-menu').hidden && document.activeElement === document.querySelector('.aira-btn')"))
        p.evaluate('Aira.setLevel(1); Aira.mute(true)'); p.wait_for_timeout(600)
        shh = p.evaluate("[getComputedStyle(document.querySelector('.ai-shh')).opacity, document.querySelector('.aira').dataset.muted]")
        check('2-Corps', f'{w}px : silence → doigt sur la bouche, ailes repliées', shh == ['1', '1'], shh)
        p.evaluate('Aira.mute(false); Aira.minimize(true)'); p.wait_for_timeout(700)
        crys = p.evaluate("(() => { const r = document.querySelector('.aira').getBoundingClientRect(); return [Math.round(r.width), getComputedStyle(document.querySelector('.ai-head')).opacity, getComputedStyle(document.querySelector('.ai-core')).opacity]; })()")
        check('2-Corps', f'{w}px : réduite → petite bulle de cristal (tête cachée, cristal visible)', crys[0] <= 48 and crys[1] == '0' and crys[2] == '1', crys)
        p.click('.aira-btn'); p.wait_for_timeout(300)
        check('2-Corps', f'{w}px : un clic sur le cristal rappelle AÏRA', not p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
        p.keyboard.press('Escape'); p.click('#nav-web'); p.wait_for_timeout(400); p.keyboard.press('Escape')
        p.evaluate("Aira.help('guide')"); p.wait_for_timeout(1300)
        tr_ = p.evaluate("""(() => { const t = document.querySelector('.aira-trail'), e = t.querySelector('.aira-te');
            const x = +e.getAttribute('cx'), y = +e.getAttribute('cy'), n = document.querySelector('#ex-web-1').getBoundingClientRect();
            const inside = x > n.left && x < n.right && y > n.top && y < n.bottom;
            return [t.classList.contains('is-on'), !!t.querySelector('.aira-tf').getAttribute('d'), inside, document.elementFromPoint(n.left + n.width / 2, n.top + n.height / 2) === document.querySelector('#ex-web-1')]; })()""")
        check('4-Trait', f'{w}px : trait de lumière d’AÏRA jusqu’au bord de l’élément, sans entrer dedans ni le couvrir', tr_ == [True, True, False, True], tr_)
        dots = p.evaluate("[document.querySelectorAll('.tl-dot').length, document.querySelector('#nav-web').getAttribute('aria-current'), getComputedStyle(document.querySelector('.tl-rooms')).getPropertyValue('--p').trim(), /visit/.test(document.querySelector('#nav-web').getAttribute('aria-label')) || /زيارتها/.test(document.querySelector('#nav-web').getAttribute('aria-label'))]")
        check('5-Ligne du temps', f'{w}px : 4 salles = 4 pastilles, salle courante marquée, progression et « visitée » annoncées', dots[0] == 4 and dots[1] == 'page' and dots[3], dots)
        p.click('#nav-climat'); p.wait_for_timeout(400)
        check('5-Ligne du temps', f'{w}px : la progression avance (salle 3 → 2/3 de la ligne)', abs(float(p.evaluate("getComputedStyle(document.querySelector('.tl-rooms')).getPropertyValue('--p')")) - 2 / 3) < .01)
        p.click('#nav-hall'); p.wait_for_timeout(500); p.keyboard.press('Escape')
        p.fill('#cap-year', '2040'); p.click('#capsule button[type=submit]'); p.wait_for_timeout(900)
        al = p.evaluate("""(() => { const a = document.querySelector('.aira-btn').getBoundingClientRect(), f = document.getElementById('cap-msg').getBoundingClientRect();
            return [document.querySelector('.aira').style.bottom !== '', Math.abs((a.top + a.bottom) / 2 - (f.top + f.bottom) / 2) < 140, !(a.left < f.right && a.right > f.left && a.top < f.bottom && a.bottom > f.top)]; })()""")
        if w >= 1100:
            check('6-Capsule', f'{w}px : AÏRA se range à hauteur du champ actif, sans le couvrir', al == [True, True, True], al)
        else:
            check('6-Capsule', f'{w}px : pas de place à côté → AÏRA reste dans son coin, sans couvrir le champ', al[0] is False and al[2], al)
        check('Qualité', f'{w}px : 0 erreur console (orbite, corps, trait, ligne du temps, capsule)', not p.errors, p.errors)
        ctx.close()

    ctx, p = fresh(reduced=True, wait=250); p.keyboard.press('Escape')
    p.click('.aira-btn'); p.wait_for_timeout(200); p.click('.aira-menu [data-go="set"]'); p.wait_for_timeout(200)
    an = p.evaluate("document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.aira')).length")
    check('5-Accessibilité', 'Mouvement réduit : orbite et cristal sans aucune animation', an == 0, an)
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
