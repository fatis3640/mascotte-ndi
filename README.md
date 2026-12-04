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

Le bouton **Parcours jury** (fermé par défaut) rejoue chacun des 5 éléments du défi en vrai. Une coche ✓ n'apparaît que lorsque la page a observé le résultat.

## Lancer

Ouvrir `index.html`, ou servir le dossier (`python -m http.server`). Il n'y a ni build ni dépendance.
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

Le moteur (Prefs → Core → Context → UI) ne connaît aucun contenu. Les lieux, les objets et les missions lui sont passés par `Aira.init({ places, order, tasks })`. Voir [demo/demo.js](demo/demo.js).

## API

| Appel | Effet |
|---|---|
| `Aira.init(cfg)`, `Aira.configure(cfg)` | Lieux, objets, missions |
| `Aira.notify(event, data)` | Événements ci-dessus, plus `exhibit_viewed` (option `note` : objet clé retenu par AÏRA), `visit_ended`, `first_visit` |
| `Aira.help('guide'\|'explain'\|'where'\|'next'\|'assist')` | Les 5 aides du menu |
| `Aira.mute()`, `Aira.minimize()`, `Aira.setLevel(0-2)`, `Aira.clippy()`, `Aira.setPersona()`, `Aira.setLang()` | Réglages, persistants (localStorage) |
| `Aira.prefs`, `Aira.state`, `Aira.journey` | Lecture des réglages, de l'état et de la mémoire de session |
| Événements DOM `aira:said`, `aira:state`, `aira:prefs`, `aira:lang`, `aira:fixed` | Pour observer AÏRA de l'extérieur (le Parcours jury s'en sert) |

## Les 5 éléments et comment les tester

| Élément | Ce qui est fait | Comment le tester |
|---|---|---|
| 1. Originalité | 8 états (calme, accueil, joie, réflexion, guide, inquiétude, repos, au revoir), tous déclenchés par de vrais événements, avec un bras qui pointe vers la cible | Parcours jury → 1, ou utiliser la mission : réflexion, puis inquiétude, puis joie |
| 2. Contexte | Premier contact une seule fois, message propre à chaque lieu, inactivité sans répétition et jamais pendant une lecture, félicitations + étape suivante, erreur expliquée + champ désigné + correction sûre | Cliquer « Sceller la capsule » à vide, puis taper 46 dans l'année |
| 3. Aide | Guide-moi, Explique ce lieu, Où suis-je ?, Et ensuite ?, Aide-moi : chacune agit (halo sur un élément réel, navigation, focus) | Cliquer sur AÏRA → Guide-moi |
| 4. Contrôle | Réduire et restaurer, Silence total (rien d'automatique, Clippy compris), 3 niveaux qui changent vraiment le comportement, personnalités, tout conservé après rechargement | Réglages (icône curseurs) → Silence, puis changer de salle et recharger la page |
| 5. Accessibilité | Clavier complet (Alt+A, Entrée, Tab, Échap), focus visible, noms explicites, `aria-live`, contraste AA, RTL arabe, mouvement réduit | Alt+A, puis Entrée et Échap ; menu langue → العربية |

## Accessibilité

- Navigation au clavier :
  - Alt+A amène le focus sur AÏRA ;
  - Entrée ouvre son menu ;
  - Échap ferme, dans cet ordre : un menu de la page, puis le menu d'AÏRA, puis le message.
- Les messages sont annoncés par une région `aria-live="polite"`. Rien ne dépend du son.
- Contraste AA mesuré sur les couleurs réelles : la paire la plus faible est à 9,1:1. Le texte de bulle fait 15 px minimum.
- En arabe, la page et AÏRA passent en RTL et AÏRA se place à gauche.
- Avec `prefers-reduced-motion`, il n'y a plus aucune animation et les états restent lisibles en statique.
- Ce qu'AÏRA désigne, ou le champ en cours de saisie, n'est jamais laissé sous sa bulle ni sous un en-tête collant : la page défile pour le dégager. À partir de 1100 px, une colonne lui est réservée.

## Limites connues

- Pas de test manuel avec un lecteur d'écran (NVDA ou VoiceOver). L'accessibilité est vérifiée par des tests automatiques.
- Les tests automatiques tournent sous Chromium (Chrome et Edge) uniquement. Firefox et Safari ne sont pas testés.
- En dessous de 1100 px, la bulle peut recouvrir un moment du contenu qui n'est pas désigné. Elle se ferme seule, ou avec × et Échap.
- La mémoire de visite dure le temps de la session (sessionStorage). Elle ne contient aucune donnée personnelle.

Licence MIT. Police Readex Pro (OFL).
