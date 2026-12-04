# MUSEUM 2046 · avec AÏRA, la fée du temps

Défi CESI Arras « Faire revenir une mascotte d'antan », Nuit de l'Info 2026, équipe Code Lab.
**En ligne :** https://fatis3640.github.io/mascotte-ndi/

## L'idée

**MUSEUM 2046** est un musée numérique en 3D des réussites de l'Humanité, de 2006 à 2046, en français, anglais et arabe. Tout ce qui date de 2006 à 2026 est documenté et sourcé. Tout ce qui va de 2027 à 2046 est de la fiction, toujours signalée.

**AÏRA** est la mascotte du musée : une petite fée venue de 2046, avec des ailes translucides, un cadran doré et un noyau de cristal qui change de couleur selon son humeur. Elle est entièrement originale, faite en SVG et CSS, sans image ni bibliothèque. Elle est présente sur chaque page, dans le coin bas, et réagit à ce que fait vraiment le visiteur :

- **Première visite** : elle se présente une seule fois, et on peut passer.
- **Salle ou année** : en entrant dans une des 7 salles, elle dit ce qui la rend unique. Les autres pages ont aussi leur message propre. Au niveau « Bavarde », elle ajoute une anecdote. Dans la chronologie, chaque année choisie est annoncée avec ses vrais jalons, et le futur imaginé est signalé comme tel.
- **Pièce** : elle présente la pièce ouverte (année, statut, résumé). Le bouton « Demander à AÏRA » explique le problème résolu et l'impact.
- **Erreur** : au Labo du futur, elle nomme le champ fautif, le désigne sans le couvrir et dit comment corriger, par exemple le nombre exact de caractères manquants.
- **Réussite** : idée envoyée ou visite guidée terminée. Elle se réjouit et propose l'étape suivante.
- **Inactivité** : elle propose une seule piste douce par lieu, et jamais pendant une lecture.

Un clic sur AÏRA ouvre son **menu en orbite** : Guide-moi, Où suis-je ? (puis Explique ce lieu), Et ensuite ?, Réglages. Les réglages sont les suivants : Présence (Discrète, Équilibrée, Bavarde), Silence, Réduire, mode Clippy et Langue. Tout est conservé après rechargement.

Le corps d'AÏRA montre ses réglages :
- l'éclat des ailes suit le niveau de présence ;
- en silence, ses ailes se replient et elle pose un doigt sur sa bouche ;
- réduite, elle devient une petite bulle de cristal.

## Lancer

Il n'y a ni build ni dépendance : c'est un site statique.

```bash
python -m http.server 8000
```

Ouvrir ensuite http://localhost:8000. GitHub Pages sert le même dossier depuis la branche `main`.

Tests : `pip install playwright` puis `python tests/run_tests.py` (Chrome ou Edge doit être installé). Il y a 117 tests de bout en bout sur les 13 pages. Les résultats sont dans [TESTS.md](TESTS.md) et le scénario de présentation dans [JURY.md](JURY.md).

## Structure

```
index.html, pages/     les pages du musée
css/, js/, assets/     le musée (thèmes, i18n, données, 3D, polices, bibliothèques locales)
aira/aira.css, aira.js AÏRA : moteur générique (Prefs → Core → Context → UI)
aira/museum.js         le pont : les vrais événements du musée → Aira.notify()
tests/                 tests Playwright
```

Le musée émet ses événements (`museum:year`, `museum:lab`, `museum:tourDone`, `museum:lang`). [aira/museum.js](aira/museum.js) les traduit pour AÏRA. Il lui passe aussi les lieux (les pages, les 7 salles avec leurs pièces, les années) et les missions. La langue est partagée dans les deux sens. L'ancienne démo autonome d'AÏRA est conservée dans la branche `backup-standalone`.

## Intégration en 2 lignes (dans n'importe quel site)

```html
<link rel="stylesheet" href="aira/aira.css">
<script src="aira/aira.js"></script>
```

```js
Aira.notify('page_changed',   { page: 'timeline' });
Aira.notify('room_entered',   { room: 'hall:space' });
Aira.notify('task_completed', { task: 'idea' });
Aira.notify('action_failed',  { field: '#f-name', reason: 'required', label: 'Nom' });
Aira.notify('user_idle');  Aira.notify('help_requested');
```

## API

| Appel | Effet |
|---|---|
| `Aira.init(cfg)`, `Aira.configure(cfg)` | Lieux (`title`, `intro`, `fact`, `explain`, `link`, `exhibits`), ordre de visite, missions |
| `Aira.notify(event, data)` | Les événements ci-dessus, plus `exhibit_viewed`, `visit_ended` et `first_visit` |
| `Aira.help('guide'\|'explain'\|'where'\|'next'\|'assist')` | Les aides du menu |
| `Aira.mute()`, `Aira.minimize()`, `Aira.setLevel(0-2)`, `Aira.clippy()`, `Aira.setPersona()`, `Aira.setLang()` | Réglages persistants (localStorage) |
| `Aira.prefs`, `Aira.state`, `Aira.journey`, `Aira.lang` | Lecture des réglages, de l'état, de la mémoire de visite et de la langue |
| Événements DOM `aira:said`, `aira:state`, `aira:prefs`, `aira:lang`, `aira:fixed` | Observer AÏRA de l'extérieur |

## Les 5 éléments et comment les tester

| Élément | Ce qui est fait | Comment le tester |
|---|---|---|
| 1. Originalité | Fée du temps originale en SVG. 8 états (calme, accueil, joie, réflexion, guide, inquiétude, repos, au revoir), tous déclenchés par de vrais événements | Labo du futur : envoyer vide (inquiétude), puis remplir (joie) |
| 2. Contexte | Premier contact unique. Message propre à chaque salle, année et pièce. Erreur expliquée sur le bon champ. Réussite suivie de l'étape suivante. Inactivité sans répétition | Salles → Espace, puis Santé ; Chronologie → 2016, puis 2040 |
| 3. Aide | Guide-moi, Où suis-je ?, Et ensuite ? : chaque aide agit (halo et trait de lumière vers un vrai élément, navigation). « Demander à AÏRA » sur chaque pièce | Cliquer sur AÏRA → Guide-moi |
| 4. Contrôle | Silence total (Clippy compris), Réduire, 3 niveaux qui changent vraiment le comportement, mode Clippy, personnalités, tout conservé après rechargement | AÏRA → Réglages → Silence, puis changer de salle et recharger |
| 5. Accessibilité | Clavier complet (Alt+A, Entrée, flèches, Échap), `aria-live`, RTL arabe partagé avec le musée, mouvement réduit, contenu caché inerte (ni focus ni lecture), AÏRA ne couvre aucune commande du musée | Alt+A, Entrée, Échap ; langue → العربية |

## Limites connues

- Pas de test manuel avec un lecteur d'écran (NVDA ou VoiceOver). L'accessibilité est vérifiée par des tests automatiques.
- Les tests automatiques tournent sous Chromium (Chrome et Edge) uniquement.
- Sur petit écran, la bulle d'AÏRA peut recouvrir un moment du contenu. Elle se ferme seule, ou avec × et Échap. L'avatar, lui, ne couvre jamais une commande.
- La mémoire de visite dure le temps de la session (sessionStorage). Elle ne contient aucune donnée personnelle.

Licence MIT (AÏRA). Polices : Readex Pro, Sora, Manrope, IBM Plex Sans Arabic et Alexandria (OFL). Bibliothèques : three.js, GSAP et Lenis (voir `assets/vendor`).
