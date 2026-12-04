"""Tests de bout en bout : MUSEUM 2046 avec AÏRA (Chrome headless via Playwright).
Usage : pip install playwright  puis  python tests/run_tests.py   (Chrome ou Edge installé)
Le site est servi en HTTP local (comme GitHub Pages).
Écrit le rapport dans tests/resultats.txt. Code de sortie 0 si tout passe."""
import pathlib, sys, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/'

PAGES = ['index.html', 'pages/explore.html', 'pages/halls.html', 'pages/halls.html?hall=space', 'pages/exhibitions.html',
         'pages/exhibit.html?id=smartphone', 'pages/timeline.html', 'pages/guided-tours.html',
         'pages/guided-tours.html?tour=great-inventions', 'pages/collections.html', 'pages/temporary.html',
         'pages/future-lab.html', 'pages/about.html']
SPY = """window.__said = []; window.__st = new Set();
document.addEventListener('aira:said', e => window.__said.push(e.detail.kind + '|' + e.detail.text));
document.addEventListener('aira:state', e => window.__st.add(e.detail.state));"""
results = []

def check(group, name, ok, detail=''):
    results.append((group, name, bool(ok), detail))
    print(('PASS' if ok else 'FAIL'), f'[{group}]', name, ('— ' + str(detail)[:300]) if detail and not ok else '')

# Contrôles fixes (en-tête, panneaux, commandes de visite) recouverts par l'avatar d'AÏRA
COVERED = """() => {
  const a = document.querySelector('.aira-btn'); if (!a) return ['no aira'];
  const r = a.getBoundingClientRect(), out = [];
  const seen = (el) => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (e.inert || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05) return false; } return true; };
  const fixed = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return !!el.closest('.tour__controls'); };
  document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])').forEach(el => {
    if (el.closest('.aira') || !seen(el) || !fixed(el)) return;
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
    if (b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom) {
      const top = document.elementFromPoint(Math.max(r.left, b.left) + 2, Math.max(r.top, b.top) + 2);
      if (top && top.closest('.aira')) out.push(el.outerHTML.slice(0, 90));
    }
  });
  return out;
}"""
# Contenu caché (scènes du voyage invisibles) : ni focalisable ni annoncé
HIDDEN_FOCUSABLE = """() => [...document.querySelectorAll('.journey__scene')].filter(s => {
  const o = +getComputedStyle(s).opacity, v = getComputedStyle(s).visibility;
  return (o < 0.6 || v === 'hidden') && !s.inert && v !== 'hidden' && s.querySelector('a[href],button');
}).map(s => s.dataset.sceneIndex)"""

with sync_playwright() as pw:
    try:
        browser = pw.chromium.launch(channel='chrome')
    except Exception:
        browser = pw.chromium.launch(channel='msedge')

    def fresh(size=(1366, 820), reduced=False, clock=False, locale='fr-FR'):
        ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, locale=locale,
                                  reduced_motion='reduce' if reduced else 'no-preference')
        ctx.add_init_script(SPY)
        p = ctx.new_page()
        p.errors = []
        p.on('pageerror', lambda e: p.errors.append(str(e)))
        p.on('console', lambda m: p.errors.append('console: ' + m.text) if m.type == 'error' else None)
        p.on('requestfailed', lambda r: p.errors.append('missing: ' + r.url))
        if clock: p.clock.install()
        return ctx, p

    def go(p, path, wait=1500):
        p.goto(BASE + path); p.wait_for_timeout(wait)

    said = lambda p: p.evaluate('window.__said')
    last = lambda p, kind: next((s.split('|', 1)[1] for s in reversed(said(p)) if s.startswith(kind + '|')), None)
    bubble_on = lambda p: p.evaluate("document.querySelector('.aira-bubble').classList.contains('is-on')")

    # ================= Le site : toutes les pages, deux tailles =================
    for size in [(1366, 820), (390, 844)]:
        ctx, p = fresh(size)
        for path in PAGES:
            go(p, path, 1300)
            n = p.evaluate("[document.querySelectorAll('.aira').length, document.querySelectorAll('.guide-launcher,#guide-panel').length]")
            check('Musée', f'{size[0]} px {path} : une seule AÏRA, ancien assistant absent', n == [1, 0], n)
            cov = p.evaluate(COVERED)
            check('Musée', f'{size[0]} px {path} : AÏRA ne couvre aucune commande', not cov, cov)
            if size[0] == 1366:
                t = p.title()
                check('Musée', f'{path} : titre « … · avec AÏRA, la fée du temps »', 'avec AÏRA, la fée du temps' in t, t)
        check('Qualité', f'{size[0]} px : aucune erreur console ni ressource manquante (13 pages)', not p.errors, p.errors)
        ctx.close()

    for size in [(390, 844), (1366, 820)]:
        ctx, p = fresh(size)
        go(p, 'index.html', 2000)
        bad = p.evaluate(HIDDEN_FOCUSABLE)
        for y in (1200, 2600, 4200):
            p.mouse.wheel(0, y); p.wait_for_timeout(700)
            bad += p.evaluate(HIDDEN_FOCUSABLE)
        check('5-Accessibilité', f'{size[0]} px : scènes cachées de l’accueil inertes (ni focus ni lecteur d’écran)', not bad, bad)
        p.keyboard.press('Tab'); p.keyboard.press('Tab'); p.keyboard.press('Tab')
        foc = p.evaluate("(() => { const s = document.activeElement.closest('.journey__scene'); return s ? +getComputedStyle(s).opacity : 1; })()")
        check('5-Accessibilité', f'{size[0]} px : Tab ne mène jamais à un élément invisible', foc > 0.6, foc)
        ctx.close()

    ctx, p = fresh(reduced=True)
    go(p, 'index.html')
    n = p.evaluate("[...document.querySelectorAll('.journey__scene')].filter(s => s.inert).length")
    check('5-Accessibilité', 'Mouvement réduit : voyage statique, aucune scène inerte', n == 0, n)
    anim = p.evaluate("document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.aira') && a.playState === 'running').length")
    check('5-Accessibilité', 'Mouvement réduit : AÏRA sans animation', anim == 0, anim)
    check('Qualité', 'Mouvement réduit : aucune erreur', not p.errors, p.errors)
    ctx.close()

    # ================= 2. Contexte : les vrais événements du musée =================
    ctx, p = fresh()
    go(p, 'index.html', 3000)
    first = last(p, 'first')
    check('2-Contexte', 'Première visite : AÏRA se présente une seule fois', first and 'AÏRA' in first, said(p))
    check('1-États', 'Première visite → état « welcome »', 'welcome' in p.evaluate('[...__st]'))
    p.reload(); p.wait_for_timeout(2500)
    check('2-Contexte', 'Pas de second premier contact après rechargement', last(p, 'first') is None, said(p))

    go(p, 'pages/halls.html?hall=health')
    a = last(p, 'intro')
    go(p, 'pages/halls.html?hall=space')
    b = last(p, 'intro')
    check('2-Contexte', 'Salle entrée : message propre à la salle (Santé)', a and 'Médecine et santé' in a, a)
    check('2-Contexte', 'Salle entrée : message différent pour une autre salle (Espace)', b and b != a and 'spatiale' in b, b)
    go(p, 'pages/halls.html?hall=health')
    check('2-Contexte', 'Retour dans une salle : pas de répétition de l’intro', last(p, 'intro') is None, said(p))

    go(p, 'pages/timeline.html', 2400)
    p.click('.year-dot[data-year="2016"]'); p.wait_for_timeout(1000)
    y = last(p, 'intro')
    check('2-Contexte', 'Année choisie (2016) : jalons réels de cette année', y and y.startswith('2016') and 'histoire documentée' in y, y)
    p.click('.year-dot[data-year="2040"]'); p.wait_for_timeout(1000)
    y = last(p, 'intro')
    check('2-Contexte', 'Année choisie (2040) : signalée comme futur imaginé', y and y.startswith('2040') and 'futur imaginé' in y, y)

    go(p, 'pages/exhibit.html?id=smartphone')
    check('2-Contexte', 'Pièce ouverte : AÏRA la présente (année, statut, résumé)', (last(p, 'intro') or '').find('2007') >= 0, said(p))
    p.click('[data-ask]'); p.wait_for_timeout(1200)
    h = last(p, 'help')
    check('3-Aide', '« Demander à AÏRA » sur une pièce → explication réelle (problème + impact)', h and 'smartphone' in h.lower(), h)
    check('3-Mémoire', 'Mémoire : pièce découverte', 'smartphone' in p.evaluate('Aira.journey.exhibits'))

    go(p, 'pages/future-lab.html')
    p.click('.lab__form button[type=submit]'); p.wait_for_timeout(800)
    f = last(p, 'fail')
    check('2-Contexte', 'Erreur réelle (formulaire vide) : champ nommé + correction', f and 'Nom de l’invention' in f and 'Remplis' in f, f)
    check('1-États', 'Erreur → état « worried »', p.evaluate('Aira.state') == 'worried')
    ring = p.evaluate("document.querySelector('.aira-ring') && document.querySelector('.aira-ring').classList.contains('is-on')")
    check('3-Aide', 'Erreur : le champ fautif est désigné (halo)', ring)
    p.fill('#f-name', 'Jardin orbital'); p.select_option('#f-domain', index=1)
    p.fill('#f-problem', 'Trop court')
    p.click('.lab__form button[type=submit]'); p.wait_for_timeout(800)
    f = last(p, 'fail')
    check('2-Contexte', 'Texte trop court : nombre exact de caractères demandé', f and 'au moins 20' in f and '10' in f, f)
    p.fill('#f-problem', 'Les villes manquent de surfaces cultivables.'); p.fill('#f-idea', 'Des serres en orbite qui renvoient des récoltes.')
    p.click('.lab__form button[type=submit]'); p.wait_for_timeout(800)
    d = last(p, 'done')
    check('2-Contexte', 'Réussite réelle (idée envoyée) : bravo + étape suivante', d and 'Bravo' in d and 'Ensuite' in d, d)
    check('1-États', 'Réussite → état « happy »', 'happy' in p.evaluate('[...__st]'))

    go(p, 'pages/guided-tours.html?tour=great-inventions')
    p.keyboard.press('Escape')
    for _ in range(8):
        p.keyboard.press('ArrowRight'); p.wait_for_timeout(250)
    p.wait_for_timeout(900)
    d = last(p, 'done')
    check('2-Contexte', 'Visite guidée terminée → félicitations', d and 'Bravo' in d, said(p)[-2:])
    check('Qualité', 'Parcours complet sans erreur', not p.errors, p.errors)
    ctx.close()

    ctx, p = fresh(clock=True)
    go(p, 'pages/collections.html', 2500)
    p.keyboard.press('Escape'); p.mouse.move(5, 5)
    p.clock.fast_forward(47000); p.wait_for_timeout(400)
    check('2-Contexte', 'Inactivité (45 s) → suggestion douce', last(p, 'idle') is not None, said(p))
    n = len([s for s in said(p) if s.startswith('idle|')])
    p.mouse.move(9, 9); p.clock.fast_forward(47000); p.wait_for_timeout(400)
    check('2-Contexte', 'Inactivité : pas de répétition au même endroit', len([s for s in said(p) if s.startswith('idle|')]) == n)
    p.clock.fast_forward(160000); p.wait_for_timeout(300)
    check('1-États', 'Longue inactivité → état « resting »', p.evaluate('Aira.state') == 'resting', p.evaluate('Aira.state'))
    ctx.close()

    # ================= 3. Aide =================
    ctx, p = fresh()
    go(p, 'pages/halls.html?hall=space', 2500)
    p.click('.aira-btn'); p.wait_for_timeout(300)
    p.click('.aira-menu [data-help="where"]'); p.wait_for_timeout(1300)
    w = last(p, 'help')
    check('3-Aide', '« Où suis-je ? » nomme la salle réelle', w and 'spatiale' in w, w)
    p.click('.aira-btn'); p.wait_for_timeout(300)
    p.click('.aira-menu [data-help="guide"]'); p.wait_for_timeout(1300)
    check('3-Aide', '« Guide-moi » désigne un vrai élément de la page', p.evaluate("document.querySelector('.aira-ring').classList.contains('is-on')"), last(p, 'help'))
    check('1-États', 'Aide → états « thinking » puis « guiding »', {'thinking', 'guiding'} <= set(p.evaluate('[...__st]')))
    ctx.close()

    # ================= 4. Contrôle =================
    ctx, p = fresh()
    go(p, 'index.html', 2500)
    p.evaluate('Aira.mute(true)'); go(p, 'pages/halls.html?hall=tech')
    check('4-Contrôle', 'Silence : aucune intervention automatique en entrant dans une salle', last(p, 'intro') is None, said(p))
    check('4-Contrôle', 'Silence conservé après rechargement', p.evaluate('Aira.prefs.muted'))
    check('4-Contrôle', 'Silence : Clippy refusé', p.evaluate('Aira.clippy(true)') is False)
    p.evaluate('Aira.mute(false)'); p.evaluate('Aira.setLevel(0)'); go(p, 'pages/halls.html?hall=education')
    check('4-Contrôle', 'Niveau « Discrète » : pas d’intro de salle', last(p, 'intro') is None, said(p))
    p.evaluate('Aira.setLevel(2)'); go(p, 'pages/halls.html?hall=humanity')
    check('4-Contrôle', 'Niveau « Bavarde » : intro + anecdote de la salle', (last(p, 'intro') or '').find('Le savais-tu') >= 0, said(p))
    p.evaluate('Aira.setLevel(1); Aira.clippy(true)'); go(p, 'pages/halls.html?hall=environment')
    check('4-Contrôle', 'Mode Clippy : AÏRA intervient à chaque salle', last(p, 'clippy') is not None, said(p))
    p.evaluate('Aira.clippy(false); Aira.minimize(true)'); p.reload(); p.wait_for_timeout(1200)
    check('4-Contrôle', 'Réduire : AÏRA réduite, conservé après rechargement', p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    p.click('.aira-btn'); p.wait_for_timeout(300)
    check('4-Contrôle', 'Un clic restaure AÏRA', not p.evaluate("document.querySelector('.aira').classList.contains('is-min')"))
    p.evaluate("Aira.setPersona('playful')")
    check('4-Contrôle', 'Personnalité enregistrée', p.evaluate('Aira.prefs.persona') == 'playful')
    ctx.close()

    # ================= 5. Accessibilité =================
    ctx, p = fresh()
    go(p, 'pages/explore.html', 2500)
    p.keyboard.press('Escape')
    p.keyboard.press('Alt+a')
    check('5-Accessibilité', 'Alt+A amène le focus sur AÏRA', p.evaluate("!!document.activeElement.closest('.aira')"))
    p.keyboard.press('Enter'); p.wait_for_timeout(400)
    check('5-Accessibilité', 'Entrée ouvre le menu d’aide', p.evaluate("!document.querySelector('#aira-menu').hidden"))
    p.keyboard.press('Escape'); p.wait_for_timeout(300)
    check('5-Accessibilité', 'Échap ferme le menu et rend le focus à AÏRA',
          p.evaluate("document.querySelector('#aira-menu').hidden && !!document.activeElement.closest('.aira')"))
    check('5-Accessibilité', 'Région aria-live pour les messages', p.evaluate("!!document.querySelector('.aira [aria-live=polite]')"))
    p.evaluate("MUSEUM.i18n.setLang('ar')"); p.wait_for_timeout(400)
    check('5-Accessibilité', 'Musée en arabe → AÏRA en arabe et en RTL', p.evaluate("Aira.lang === 'ar' && document.querySelector('.aira').getAttribute('dir') === 'rtl'"))
    p.evaluate("Aira.setLang('en')"); p.wait_for_timeout(400)
    check('5-Accessibilité', 'Langue choisie dans AÏRA → tout le musée suit', p.evaluate('document.documentElement.lang') == 'en')
    check('Musée', 'Titre et description traduits (anglais)', 'with AÏRA, the time fairy' in p.title() and
          'AÏRA' in p.evaluate("document.querySelector('meta[name=description]').content"))
    p.evaluate("Aira.setLang('fr')")
    check('Qualité', 'Accessibilité : aucune erreur', not p.errors, p.errors)
    ctx.close()

    # ================= Intégration en 2 lignes sur une page vierge =================
    ctx = browser.new_context(); p = ctx.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(BASE + 'tests/')
    p.set_content(f"""<!DOCTYPE html><html lang="en"><head><link rel="stylesheet" href="{BASE}aira/aira.css">
      <script src="{BASE}aira/aira.js"></script></head><body><h1>Other app</h1></body></html>""")
    p.wait_for_timeout(2900)
    ok = p.evaluate("!!document.querySelector('.aira') && Aira.lang === 'en'")
    p.evaluate("Aira.notify('page_changed', {page: 'x', title: 'X'}); Aira.notify('action_failed', {reason: 'required', label: 'Email'})")
    p.wait_for_timeout(200)
    txt = p.evaluate("document.querySelector('.aira-text').textContent")
    check('Intégration', 'Deux lignes suffisent : montage auto + notify sans config', ok and 'Email' in txt and not errs, (ok, txt, errs))
    ctx.close()
    browser.close()
srv.shutdown()

passed = sum(1 for r in results if r[2])
lines = [f'Résultats : {passed}/{len(results)} tests réussis', '']
for g, n, ok, d in results:
    lines.append(f"{'✅' if ok else '❌'} [{g}] {n}" + ('' if ok else f'  ({str(d)[:300]})'))
(ROOT / 'tests' / 'resultats.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(f'\n{passed}/{len(results)} PASS')
sys.exit(0 if passed == len(results) else 1)
