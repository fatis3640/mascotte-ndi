# AÏRA, la fée du temps

Petite fée numérique venue de **2046**. Elle accompagne les visiteurs du **Museum 2046** (le musée des réussites humaines de 2006 à 2046) sans jamais s'imposer.
Défi CESI Arras « Faire revenir une mascotte d'antan », Nuit de l'Info 2026, équipe Code Lab.

**Démo en ligne :** https://fatis3640.github.io/mascotte-ndi/

AÏRA est entièrement originale : son corps flotte, ses ailes translucides portent des graduations d'horloge, un petit cadran doré lui sert d'auréole et un noyau de cristal bat au centre de sa robe. Le noyau change de couleur selon son humeur. Tout est fait en SVG et CSS, sans image ni dépendance.

---

## Lancer

| Quoi | Comment |
|---|---|
| Démo | Ouvrir `index.html` dans un navigateur (aucun serveur ni build), ou la démo en ligne. |
| Langue | `?lang=en` ou `?lang=ar` dans l'URL. Un choix fait dans les réglages l'emporte sur l'URL. |
| Tests | `pip install playwright`, puis `python tests/run_tests.py` (utilise Chrome ou Edge déjà installés). Le rapport est écrit dans `tests/resultats.txt`. |

## Intégration dans une autre application (2 lignes)

```html
<link rel="stylesheet" href="aira/aira.css">
<script src="aira/aira.js"></script>
```

AÏRA démarre seule (premier contact inclus) et choisit sa langue dans cet ordre : préférence enregistrée, `?lang=`, `<html lang>`, langue du navigateur, puis `fr`. Ensuite, l'application lui signale ses événements :

```js
Aira.notify('page_changed',   { page: 'checkout', title: 'Paiement' });
Aira.notify('room_entered',   { room: 'web' });
Aira.notify('task_completed', { task: 'capsule', title: 'Capsule', next: { text: 'Va au plan', target: '#nav-map' } });
Aira.notify('action_failed',  { field: '#email', reason: 'required', label: 'E-mail' });
Aira.notify('user_idle');                       // facultatif : AÏRA détecte déjà l'inactivité
Aira.notify('help_requested', { topic: 'guide' }); // ou sans topic : ouvre le menu d'aide
```

Pour des messages propres à chaque lieu, il suffit de les décrire une fois (textes `{fr, en, ar}` ou simple chaîne) :

```js
Aira.init({
  greet: false,                      // la page déclenche elle-même le premier contact
  places: { web: { title, intro, fact, explain, link: '#nav-web',
                   exhibits: [{ id: 'web-1', title, sel: '#ex-web-1' }] } },
  order: ['web', 'ia', 'climat', 'mars'],          // ordre de visite conseillé
  tasks: { capsule: { title, place: 'mission', sel: '#cap-year', link: '#nav-mission' } },
  end: '#nav-end',
});
```

## Architecture

Un seul fichier, `aira/aira.js` (≈ 1 100 lignes commentées), découpé en 4 modules isolés. La démo vit à part.

| Module | Rôle | Dépend de |
|---|---|---|
| **Prefs** | Réglages persistants (`localStorage`), validation, abonnements. | rien |
| **Core** | États, anti-dérangement, mémoire de visite, choix des messages, aide. **Aucun accès au DOM, aucun contenu de la démo.** | Prefs + interfaces `ui` / `ctx` injectées |
| **Context Adapter** | Lit la page : activité, frappe, lecture, inactivité, champ fautif, raccourcis clavier. | Core, UI |
| **UI** | Dessin SVG, bulle, menu, halo de désignation, portail, `aria-live`. | Prefs, Core |
| **Démo** (`index.html`, `demo/`) | Musée, salles, mission, panneau de réglages. Parle à AÏRA **uniquement** par `Aira.init` / `Aira.notify` / l'API publique. | API publique |

## API publique

| Appel | Effet |
|---|---|
| `Aira.init(opts)` / `Aira.configure(cfg)` | Montage et description des lieux (voir ci-dessus). |
| `Aira.notify(event, data)` | Événements : `page_changed`, `room_entered`, `task_completed`, `action_failed`, `user_idle`, `help_requested`, ainsi que `exhibit_viewed`, `visit_ended` et `first_visit` (`{force:true}` pour rejouer). |
| `Aira.help('guide' \| 'explain' \| 'where' \| 'next' \| 'assist')` | Lance une aide sans passer par le menu. |
| `Aira.open()` | Ouvre le menu. |
| `Aira.mute(on)`, `Aira.minimize(on)` | Silence ; réduction en pastille. |
| `Aira.setLevel(0\|1\|2)`, `Aira.setPersona('gentle'\|'explorer'\|'playful')`, `Aira.clippy(on)`, `Aira.setLang('fr'\|'en'\|'ar')` | Réglages. `clippy(true)` renvoie `false` si le silence est actif. |
| `Aira.prefs`, `Aira.state`, `Aira.journey`, `Aira.lang` | Lecture seule. |
| `Aira.resetJourney()`, `Aira.resetFirstVisit()` | Effacer la mémoire de visite ; rejouer le premier contact. |
| Événements DOM `aira:lang`, `aira:prefs` | La page peut suivre la langue et les réglages. |

`action_failed` accepte `reason` : `required`, `too_short` (`min`, `length`), `out_of_range` (`min`, `max`), `pattern` (`example`), `mismatch` et `generic`. On peut aussi passer `message` pour un conseil sur mesure.

## États contextuels

| État | Déclencheur réel | Expression |
|---|---|---|
| **calm** (calme) | Par défaut, après chaque action | Sourire, immobile. Seul un clignement rare montre qu'elle est là. |
| **welcome** (accueil) | Premier contact, entrée dans un lieu | Rafale de battements d'ailes, salut de la main, noyau turquoise. |
| **happy** (joie) | `task_completed`, salle terminée, objet découvert (niveau bavard) | Saut, étincelles dorées, yeux rieurs. |
| **thinking** (réflexion) | Recherche de l'aide demandée | Regard en l'air, aiguilles de l'auréole qui tournent, points de réflexion. |
| **guiding** (guide) | « Guide-moi », « Où suis-je ? », « Aide-moi » | Bras tendu **vers la cible réelle** (angle calculé), regard orienté. |
| **worried** (inquiète) | `action_failed` | Sourcils inquiets, bouche ondulée, noyau ambré, petit tremblement unique. |
| **resting** (repos) | 2 min 30 sans activité | Yeux clos, ailes repliées, respiration lente, « z ». Elle se réveille au moindre geste. |
| **farewell** (au revoir) | `visit_ended` (fin de visite seulement) | Salut, ailes, portail qui se referme, puis bilan de la visite. |

Aucun mouvement ne tourne en continu sans raison : les seules boucles sont la respiration et les « z » du repos, et les points pendant la réflexion.

## Aide réelle (menu)

| Bouton | Ce qu'il fait vraiment |
|---|---|
| **Guide-moi** | Calcule l'étape suivante : objet non vu de la salle, puis mission du lieu, puis salle non visitée, puis sortie. AÏRA entoure l'élément, pointe vers lui et propose « Y aller » (focus et clic réel). |
| **Explique ce lieu** | Donne l'explication du lieu actuel. La deuxième fois, elle commence par « Rappel : », car elle s'en souvient. |
| **Où suis-je ?** | Lieu actuel, lieu précédent, salles visitées sur le total. Le lien du lieu est entouré. |
| **Et ensuite ?** | La suggestion et ce qui reste (salles, missions). |
| **Aide-moi** | Si une erreur est en cours, elle la réexplique et désigne le champ. Sur une page de mission, elle donne la consigne. Sinon, elle rappelle les raccourcis clavier. |

Le halo ne dessine qu'un contour (`pointer-events: none`) : l'élément reste visible et cliquable (testé avec `elementFromPoint`).

## Anti-dérangement

- Un seul message à la fois. Disparition automatique, en pause tant que la souris ou le focus sont dans la bulle.
- **Jamais pendant la frappe** : un message non urgent attend que l'utilisateur ait fini (20 s au plus, sinon il est abandonné).
- **Lecture respectée** : pas de suggestion d'inactivité si du texte est sélectionné, si la page vient de défiler ou si le pointeur repose sur un paragraphe.
- **Pas de répétition** : intro d'un lieu une seule fois, inactivité une seule fois par lieu, explication suivie de « Rappel ».
- **Double refus** (× ou Échap) d'un même type de message automatique : ce type se tait pour toute la session.
- Délai minimal entre deux messages spontanés, selon le niveau.

## Réglages (tous mémorisés dans `localStorage`, clé `aira:prefs`)

| Réglage | Effet réel |
|---|---|
| **Réduire / restaurer** | AÏRA devient une pastille de 56 px ; aucun message automatique. Un clic ou Entrée la restaure. |
| **Silence** | Plus **aucun** message automatique, ni halo. Seul le visage change, et l'aide demandée répond toujours. Le silence l'emporte sur Clippy et sur les personnalités. |
| **Discrète** | Parle seulement en cas d'erreur, de réussite ou à la demande. Pas d'intro, pas d'inactivité. |
| **Équilibrée** (défaut) | Intro de chaque lieu, suggestion après 45 s d'inactivité, étape suivante après une réussite, félicitation quand une salle est terminée. |
| **Bavarde** | En plus : anecdote dans chaque salle, réaction à chaque objet, mot au retour dans une salle, inactivité après 25 s. |
| **Mode Clippy** | Pour rire, AÏRA devient volontairement envahissante (« On dirait que vous visitez un musée ! »). Elle ne parle jamais pendant la frappe, ne couvre pas le contenu et s'éteint par Échap, par « Arrêter Clippy » ou dans le menu. Impossible pendant le silence. |
| **Personnalité** | *Compagne douce*, *Exploratrice curieuse* ou *Fée espiègle* : seuls les mots changent, jamais le comportement. |
| **Langue** | Français, anglais ou arabe (RTL : AÏRA passe à gauche). |

Le premier contact est mémorisé (`aira:met`). La mémoire de visite est en `sessionStorage` (`aira:journey`).

## Accessibilité

- **Clavier complet** : Alt+A pour aller à AÏRA, Entrée pour ouvrir le menu (le focus va sur la première aide), Tab pour parcourir, Échap pour fermer le menu (le focus revient), faire taire une bulle, passer le portail ou couper Clippy. Le focus est visible partout (contour doré de 3 px).
- **Lecteurs d'écran** : AÏRA est un vrai `<button>` avec un nom explicite (« AÏRA, fée du temps : ouvrir l'aide »), `aria-expanded` et `aria-controls`. Le menu a `role="dialog"`, les réglages utilisent `aria-pressed` et des radios natifs. Chaque message est annoncé par une zone `aria-live="polite"`. Le dessin SVG est `aria-hidden`.
- **Aucune dépendance au son.**
- **Contraste AA** : le pire couple mesuré est 9.09:1 (texte d'erreur ambre sur carte). Les bulles sont en 15 px.
- **`prefers-reduced-motion`** : zéro animation (portail, saut, ailes, compteur d'arrivée). Chaque état garde un équivalent statique : étincelles visibles, points fixes, bras levé, « Z ».
- **`forced-colors`** pris en charge (bordures système).

## Créativité

- **A. Premier contact** : AÏRA sort d'un petit portail temporel en anneau (1,8 s). On peut passer avec Échap, un clic ou le bouton « Passer ». Avec le mouvement réduit, elle apparaît directement. L'accueil n'a lieu qu'une seule fois.
- **B. Expressions vivantes** : battements d'ailes à l'accueil, bras qui pointe la vraie cible, visage pensif avec l'auréole-horloge qui tourne, saut et étincelles de joie, respiration au repos.
- **C. Mémoire de visite** : lieu actuel et précédent, salles, objets, missions, explications déjà données. Elle sert à éviter les répétitions et à proposer la suite. Session seulement, aucune donnée personnelle (identifiants de lieux uniquement). La démo l'affiche en toute transparence dans « Réglages AÏRA ».
- **D. Trois personnalités** : seuls les mots changent.
- **E. Au revoir** : seulement à la fin de la visite, avec le bilan (salles, objets).

## Les 5 éléments du défi

| Élément | Fonctionnalité | Comment le tester (60 s) |
|---|---|---|
| **1. Originale & intégrée** | Fée 100 % SVG/CSS liée à l'univers 2046 ; 8 états, transitions CSS | Entrer dans le musée (portail), puis ouvrir le menu → « Guide-moi » (réflexion, puis guide), et terminer la mission (joie). |
| **2. Compréhension du contexte** | 6 événements réels + détection de l'inactivité et de la lecture | Changer de salle (message propre à chaque salle). Envoyer la mission vide (erreur expliquée, champ entouré). Corriger (le halo disparaît). |
| **3. Aide réelle** | 5 aides calculées et halo qui ne masque rien | Menu → « Où suis-je ? », « Explique ce lieu » (deux fois), « Et ensuite ? », puis « Y aller ». |
| **4. Contrôle** | Réduire, silence, 3 niveaux, Clippy, personnalités, langue, tout persistant | Menu → Silence, puis changer de salle (aucun message) et recharger (toujours en silence). Activer Clippy puis appuyer sur Échap. |
| **5. Accessibilité** | Clavier, `aria-live`, AA, mouvement réduit, RTL | Alt+A, Entrée, Tab, Échap. Activer « réduire les animations » dans le système. `?lang=ar`. |

## Rapport de tests

Exécutés réellement le 04/12/2026 avec `python tests/run_tests.py` (Playwright, Chrome headless, fenêtre de 1280×820, horloge simulée pour l'inactivité). **Résultat : 82/82 réussis.** Le détail ligne par ligne est dans [`tests/resultats.txt`](tests/resultats.txt).

| Groupe | Tests | Exemples vérifiés |
|---|---|---|
| 1. États | 11 | Les 8 états atteints par de vrais événements, portail, transitions |
| 2. Contexte | 17 | Intro propre à chaque salle, pas de répétition, 5 types d'erreurs expliqués avec le bon champ, inactivité une seule fois et pas pendant une lecture |
| 3. Aide et mémoire | 12 | 5 aides, halo sans masquage, « Y aller » qui navigue, mémoire uniquement en session |
| 4. Contrôle | 18 | Réduire, silence (ni intro, ni erreur bavarde, ni inactivité, ni Clippy), persistance après rechargement, effet réel des 3 niveaux |
| 5. Accessibilité | 17 | Clavier, nom de chaque contrôle, `aria-live`, contraste, mouvement réduit (0 animation), arabe RTL |
| Créativité, intégration, qualité | 7 | Portail passable, 3 personnalités, intégration en 2 lignes sur une page vierge, 0 erreur JS |

Pendant le développement, la suite a trouvé et fait corriger 3 vrais défauts :
1. Les réactions aux objets étaient bloquées par le délai anti-spam.
2. Le survol d'un lien de navigation était pris pour une lecture.
3. `?lang=` écrasait le choix explicite de langue.

## Limites connues

- La détection de lecture est une **heuristique** : sélection de texte, défilement récent, pointeur sur un paragraphe. Sur un écran tactile, seuls la sélection et le défilement comptent.
- **Non testé manuellement** avec un lecteur d'écran (NVDA, VoiceOver) : la sémantique ARIA est vérifiée automatiquement, pas l'écoute réelle. Pas d'audit axe-core.
- Le contraste a été calculé sur les couleurs pleines ; les dégradés de fond restent dans la même plage sombre.
- Tests automatisés en Chromium uniquement (pas Firefox ni Safari) et à une seule taille d'écran. Le mobile n'a été vérifié qu'à l'œil.
- Une seule AÏRA par page. Le halo suit un seul élément à la fois.
- Échap est écouté globalement : une application qui l'utilise déjà (modales) devra en tenir compte.

## Scénario de démo pour le jury (≈ 75 s)

1. **0-10 s** : écran d'arrivée, le compteur passe de 2026 à 2046. On clique sur « Entrer » : AÏRA sort du portail et se présente, avec « Guide-moi » ou « Plus tard ».
2. **10-25 s** : « Guide-moi ». Visage pensif, puis elle **pointe** la salle Web et l'entoure. « Y aller » : message d'accueil propre à la salle.
3. **25-40 s** : on examine les 3 objets ; à la fin, elle félicite et propose la salle suivante. Menu → « Où suis-je ? » : elle se souvient d'où l'on vient.
4. **40-55 s** : Mission. On envoie le formulaire vide : AÏRA s'inquiète, nomme le champ et l'entoure sans le masquer. On tape « ABCDE-12 » : « c'est gravé sur la plaque de la salle Cap sur Mars ». On saisit ORBIT-46 : joie, étincelles et étape suivante.
5. **55-70 s** : Menu → Mode Clippy (« On dirait que vous visitez un musée ! »), puis Échap pour le couper. On active Silence et on change de salle : plus un mot. Un clic sur AÏRA : l'aide répond toujours.
6. **70-75 s** : « Sortie » : elle salue et fait le bilan de la visite.

## Fichiers

```
index.html          démo Museum 2046 (arrivée, plan, 4 salles, mission, réglages, sortie)
aira/aira.js        AÏRA : Prefs · Core · Context Adapter · UI · API
aira/aira.css       dessin, états, transitions, mouvement réduit
demo/demo.js|css    contenu et navigation de la démo (fr/en/ar)
tests/run_tests.py  82 tests de bout en bout ; tests/resultats.txt : dernier résultat
assets/fonts/       Readex Pro (licence SIL OFL, voir OFL.txt)
```
