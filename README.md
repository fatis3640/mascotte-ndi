# AÏRA, la fée du temps

Défi CESI Arras « Faire revenir une mascotte d'antan », Nuit de l'Info 2026, équipe Code Lab.
**Démo en ligne :** https://fatis3640.github.io/mascotte-ndi/

## L'idée

AÏRA est une petite fée venue de 2046, avec des ailes translucides, un cadran doré et un noyau de cristal qui change de couleur selon son humeur. Elle est entièrement originale, faite en SVG et CSS, sans image ni bibliothèque.

Elle n'explique pas ce qu'elle sait faire : on le découvre en s'en servant. Dès l'ouverture, le visiteur a une vraie mission sous les yeux : sceller une capsule temporelle. Il essaie, AÏRA observe.

- Elle **comprend la vraie erreur**, désigne le champ concerné sans le couvrir et dit comment corriger.
- Elle **économise une étape quand c'est sûr**, mais toujours après un clic du visiteur :
  - « 46 » devient « Mettre 2046 » ;
  - « orbit 46 » devient « Corriger en ORBIT-46 » ;
  - si le visiteur a lu le code dans une salle, elle propose « Remplir ORBIT-46 ».
- Elle **refuse quand ce n'est pas sûr** : elle n'écrit jamais le message à la place du visiteur.
- Elle **guide** : « Aller à la plaque » ouvre la bonne salle et donne le focus au bon objet. Le brouillon de capsule est conservé pendant ce temps.
- Elle **se tait sur demande**, totalement, même en mode Clippy.

Une interface simple, et le corps d'AÏRA dit tout :
- **Menu en orbite** : un clic sur AÏRA fait apparaître 4 bulles autour d'elle (Guide-moi, Où suis-je ?, Et ensuite ?, Réglages). Réglages ouvre une seconde orbite : curseur Présence (Discrète ↔ Bavarde), Silence, Réduire, Clippy, Langue.
- **Le corps montre les réglages** :
  - l'éclat des ailes suit le niveau de présence ;
  - en silence, les ailes se replient et AÏRA pose un doigt sur sa bouche ;
  - réduite, elle devient une petite bulle de cristal lumineuse, qu'un clic rappelle.
- **Trait de lumière** : quand AÏRA guide, un fil lumineux part d'elle et s'arrête au bord de l'élément visé, sans le recouvrir.
- **Ligne du temps** cliquable en haut de la page, de 2006 à 2046 : une pastille par salle, et la progression se remplit au fil de la visite.
- **Capsule pas à pas** : un seul champ à la fois. Sur grand écran, AÏRA se range à la hauteur du champ actif.
- **Parcours jury** : 5 petites étoiles qui s'allument quand un élément du défi est vérifié en direct. Un clic sur les étoiles rejoue chaque scénario.

## Lancer

Servir le dossier (`python -m http.server`) puis ouvrir http://localhost:8000. Il n'y a ni build ni dépendance. Le site est le Museum 2046 (pages `index.html` et `pages/`), avec AÏRA sur chaque page. L'ancienne démo autonome est conservée dans la branche `backup-standalone` (les tests de `tests/` la visent).
Tests : `pip install playwright`, puis `python tests/run_tests.py` (Chrome ou Edge doit être installé). Résultats dans [TESTS.md](TESTS.md). Scénario de présentation dans [JURY.md](JURY.md).

## Intégration en 2 lignes

```html
<link rel="stylesheet" href="aira/aira.css">
<script src="aira/aira.js"></script>
```

AÏRA se monte seule. La page lui signale ensuite ce qui se passe :

```js
Aira.notify('page_changed',   { page: 'hall' });
Aira.notify('room_entered',   { room: 'mars' });
Aira.notify('task_completed', { task: 'capsule' });
Aira.notify('action_failed',  { field: '#cap-code', reason: 'pattern', label: 'Code', example: 'ABCDE-12',
                                fix: { label: 'Corriger en ORBIT-46', run: () => { /* appliquée après un clic */ } } });
Aira.notify('user_idle');  Aira.notify('help_requested');
```

Le moteur (Prefs → Core → Context → UI) ne connaît aucun contenu. Les lieux, les objets et les missions lui sont passés par `Aira.init({ places, order, tasks })`. Dans le Museum 2046, ce câblage est fait par [aira/museum.js](aira/museum.js) : premier contact, salle ou année choisie (message propre au lieu), réussite (idée envoyée au Labo du futur, visite guidée terminée), erreur de formulaire, inactivité. Le bouton « Demander à AÏRA » d'une pièce lance « Explique ce lieu ».

## API

| Appel | Effet |
|---|---|
| `Aira.init(cfg)`, `Aira.configure(cfg)` | Lieux, objets, missions |
| `Aira.notify(event, data)` | Événements ci-dessus, plus `exhibit_viewed` (option `note` : objet clé retenu par AÏRA), `visit_ended`, `first_visit` |
| `Aira.help('guide'\|'explain'\|'where'\|'next'\|'assist')` | Les aides (« Explique ce lieu » est proposé dans la réponse à « Où suis-je ? ») |
| `Aira.align(sel)` | Range AÏRA à la hauteur d'un élément, seulement si la place à côté est libre (`null` pour revenir dans le coin) |
| `Aira.mute()`, `Aira.minimize()`, `Aira.setLevel(0-2)`, `Aira.clippy()`, `Aira.setPersona()`, `Aira.setLang()` | Réglages, persistants (localStorage) |
| `Aira.prefs`, `Aira.state`, `Aira.journey` | Lecture des réglages, de l'état et de la mémoire de session |
| Événements DOM `aira:said`, `aira:state`, `aira:prefs`, `aira:lang`, `aira:fixed` | Pour observer AÏRA de l'extérieur (le Parcours jury s'en sert) |

## Les 5 éléments et comment les tester

| Élément | Ce qui est fait | Comment le tester |
|---|---|---|
| 1. Originalité | 8 états (calme, accueil, joie, réflexion, guide, inquiétude, repos, au revoir), tous déclenchés par de vrais événements, avec un bras qui pointe vers la cible | Parcours jury → 1, ou utiliser la mission : réflexion, puis inquiétude, puis joie |
| 2. Contexte | Premier contact une seule fois, message propre à chaque lieu, inactivité sans répétition et jamais pendant une lecture, félicitations + étape suivante, erreur expliquée + champ désigné + correction sûre | Cliquer « Sceller la capsule » à vide, puis taper 46 dans l'année |
| 3. Aide | Guide-moi, Où suis-je ? (puis Explique ce lieu), Et ensuite ? : chacune agit (halo + trait de lumière vers un élément réel, navigation, focus) | Cliquer sur AÏRA → bulle Guide-moi |
| 4. Contrôle | Réduire et restaurer, Silence total (rien d'automatique, Clippy compris), 3 niveaux qui changent vraiment le comportement, personnalités, tout conservé après rechargement | AÏRA → Réglages → Silence (doigt sur la bouche), puis changer de salle et recharger la page |
| 5. Accessibilité | Clavier complet (Alt+A, Entrée, Tab, Échap), focus visible, noms explicites, `aria-live`, contraste AA, RTL arabe, mouvement réduit | Alt+A, Entrée, flèches, Échap ; menu langue → العربية |

## Accessibilité

- Navigation au clavier :
  - Alt+A amène le focus sur AÏRA ;
  - Entrée ouvre son menu en orbite ;
  - les flèches tournent d'une bulle à l'autre ;
  - Échap revient des Réglages à la première orbite, puis ferme et rend le focus à AÏRA.
- Les messages sont annoncés par une région `aria-live="polite"`. Rien ne dépend du son.
- Contraste AA mesuré sur les couleurs réelles : la paire la plus faible est à 9,1:1. Le texte de bulle fait 15 px minimum.
- En arabe, la page et AÏRA passent en RTL et AÏRA se place à gauche.
- Avec `prefers-reduced-motion`, il n'y a plus aucune animation et les états restent lisibles en statique.
- En mouvement réduit, l'orbite, le cristal et le trait de lumière sont statiques.
- Ce qu'AÏRA désigne, ou le champ en cours de saisie, n'est jamais laissé sous sa bulle ni sous un en-tête collant : la page défile pour le dégager. À partir de 1100 px, une colonne lui est réservée.

## Limites connues

- Pas de test manuel avec un lecteur d'écran (NVDA ou VoiceOver). L'accessibilité est vérifiée par des tests automatiques.
- Les tests automatiques tournent sous Chromium (Chrome et Edge) uniquement. Firefox et Safari ne sont pas testés.
- En dessous de 1100 px, la bulle peut recouvrir un moment du contenu qui n'est pas désigné. Elle se ferme seule, ou avec × et Échap.
- La personnalité ne se règle plus depuis l'orbite d'AÏRA : elle reste dans le panneau Réglages de la page et via `Aira.setPersona()`.
- La mémoire de visite dure le temps de la session (sessionStorage). Elle ne contient aucune donnée personnelle.

Licence MIT. Police Readex Pro (OFL).
