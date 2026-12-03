# Loby, la mascotte d’interface qui sait se taire

**Nuit de l’Info 2026 · défi CESI Arras « Faire revenir une mascotte d’antan »**

**Loby — Born in Code Lab, made to help.** Loby est une petite boule de poils à l’écharpe violette, la mascotte de l’équipe Code Lab, qui vit dans une page web. Elle comprend ce que fait l’utilisateur (un e-mail mal tapé, un bouton qui ne répond pas, une hésitation), aide une fois, clairement, puis se tait. C’est Clippy repensé autour de l’ergonomie : utile d’abord, sympathique ensuite, et toujours sous le contrôle de l’utilisateur.

![Page de démonstration : Loby accueille le visiteur](docs/screenshots/hero.png)

- **Démo en ligne** : `https://<votre-compte>.github.io/<depot>/` (voir [Déployer](#déployer-sur-github-pages))
- **Intégration** : une balise `<script>`, aucun framework, aucun serveur, aucune dépendance
- **Langues** : français, anglais, arabe (de droite à gauche)
- **Licence** : MIT

---

## Sommaire

1. [Pourquoi Loby : l’anti-Clippy](#pourquoi-nour--lanti-clippy)
2. [Ce qu’elle sait faire](#ce-quelle-sait-faire)
3. [Intégrer en une ligne](#intégrer-en-une-ligne)
4. [Configuration](#configuration)
5. [API JavaScript](#api-javascript)
6. [Règles personnalisées](#règles-personnalisées)
7. [Accessibilité](#accessibilité)
8. [Structure du projet](#structure-du-projet)
9. [Tester en local](#tester-en-local)
10. [Déployer sur GitHub Pages](#déployer-sur-github-pages)
11. [Qualité mesurée](#qualité-mesurée)
12. [Adapter Loby au sujet national](#adapter-nour-au-sujet-national)

---

## Pourquoi Loby : l’anti-Clippy

Les assistants d’antan avaient de bonnes intentions et une mauvaise ergonomie. Chaque défaut connu correspond à une règle de Loby :

| Le problème d’autrefois | Ce que fait Loby |
|---|---|
| Interrompait en pleine frappe | Parle quand on quitte un champ ou qu’on envoie le formulaire, jamais pendant la saisie |
| Revenait sans cesse | Une intervention spontanée par minute au plus, jamais deux fois le même conseil |
| Impossible à faire taire | Un clic pour l’endormir, trois niveaux d’aide, et deux refus suffisent pour qu’elle abandonne un sujet |
| Des conseils génériques | Lit le contexte : quel champ, quelle erreur, pourquoi ce bouton est grisé |
| Réservé à la souris | Clavier complet, lecteur d’écran, arabe RTL, mouvement réduit |

**Le personnage** est un dessin original au trait « crayonné » : un petit corps rond et duveteux, de grands yeux très expressifs, une écharpe violette et une mèche en accolade `{` (la signature Code Lab). Tout est en SVG, animé en CSS, piloté par un petit moteur JS (`mascotte/loby.js`).

**12 expressions**, chacune avec une vraie animation du corps et du visage :

| Expression | Animation | Quand le moteur l’utilise |
|---|---|---|
| `calm` | respiration, clignements naturels | état normal |
| `happy` | sourire, yeux rieurs, petits rebonds | accueil, réveil, champ corrigé |
| `excited` | sauts de joie, bras en l’air, étoiles | réussite (puis `proud`) |
| `curious` | tête penchée, un sourcil levé | hésitation sur un champ (puis `thinking`) |
| `surprised` | recul, yeux écarquillés, mèche dressée | erreur de saisie, clics rageurs (puis `thinking`) |
| `thinking` | regard en l’air, main sur la joue, bulle `{ }` | aide sur les erreurs restantes |
| `helpful` | montre du doigt l’élément concerné | quand elle explique (astuces, visite, aide) |
| `shy` | rougit, cache son visage, jette un œil | trop de chatouilles (5 clics rapides) |
| `tired` | bâille, ferme les yeux, pique du nez | inactivité (`tiredDelay`, 60 s) |
| `sleeping` | respiration lente, bulle de nez, Zzz | désactivée par l’utilisateur |
| `hopeful` | mains jointes, grands yeux brillants | disponible pour vos règles (`setMood`) |
| `proud` | torse bombé, mains sur les hanches | après la réussite, correction acceptée, fin de visite |

S’y ajoutent : transitions « ressort » entre les poses (jamais de coupure), clignement à chaque changement d’expression, écharpe qui flotte, yeux qui suivent le pointeur (chaque œil vise pour lui-même : survolez son nez, elle louche), apparition / disparition, réaction au clic (rebond, mèche qui ressort, petit cœur), micro-occupations quand on la laisse tranquille (regarder autour, réajuster son écharpe, s’étirer). Endormie, un clic fait éclater sa bulle de nez : elle ouvre un œil… et se rendort. Les anciens noms d’humeur (`idle`, `talk`, `think`, `worried`, `sleep`) restent acceptés.

---

## Ce qu’elle sait faire

### Comprendre le contexte

Des **détecteurs** observent la page et émettent des **signaux**. Des **règles** décident ensuite s’il faut parler, et un **gouverneur** décide si c’est le bon moment.

| Signal | Quand | Réaction par défaut |
|---|---|---|
| `first-visit` | Première visite (mémorisée) | Présentation, propose la visite guidée |
| `form-idle` | Focus dans un champ, aucune saisie pendant 20 s | Indice tiré de `data-mascotte-hint`, `aria-describedby`, `title` ou du `placeholder` |
| `invalid-input` | Sortie d’un champ invalide, ou envoi du formulaire | Explication précise (« il manque le @ », « au moins 8 caractères, vous en êtes à 3 »), bouton « Aller au champ » |
| `invalid-input` (`email-typo`) | `nom@gmial.com`, `hotmial.fr`… | « Vouliez-vous dire nom@gmail.com ? » avec un bouton **Corriger** qui corrige vraiment |
| `rage-click` | 4 clics en 1,2 s au même endroit | Sur un bouton inactif : « il reste 2 champs à compléter » et **Me montrer** |
| `section-enter` | Une section `data-mascotte-tip` reste 1,2 s à l’écran | Astuce de la section (jamais en plein défilement) |
| `success` | Envoi d’un formulaire valide | Célébration |

Un champ corrigé déclenche un petit sourire, **sans bulle** : Loby réagit par l’expression plutôt que par la parole.

### Aider vraiment

- Les actions font le travail : corriger l’e-mail, amener le focus sur le champ fautif.
- Un clic sur Loby (ou **Alt+N**) donne une aide **contextuelle** : « Il reste 2 champs à corriger dans ce formulaire », avec un bouton pour y aller.

### Se taire

- **Gouverneur anti-spam** : au plus une intervention spontanée par minute (`cooldown`). S’il refuse la parole, Loby change seulement d’expression.
- **Jamais deux fois** le même conseil dans une session, et jamais d’interruption d’un message en cours.
- **Elle apprend** : une règle fermée deux fois (✕ ou Échap) se tait d’elle-même. Chaque conseil propose aussi « Ne plus me dire ça ».
- **Trois niveaux d’aide** : *beaucoup*, *l’essentiel* (erreurs, blocages, succès) ou *seulement sur demande*.
- **Dormir / réveiller** d’un clic.
- Toutes les préférences sont mémorisées (`localStorage`, protégé par `try/catch` pour la navigation privée de Safari).

![Formulaire : Loby propose de corriger une faute de frappe](docs/screenshots/form.png)

### Rester sous contrôle

Le panneau **Réglages**, dans la bulle, regroupe :
- la quantité d’aide ;
- la langue et le thème ;
- la réduction des animations ;
- la position à l’écran, alternative au glisser-déposer ;
- les sujets mis en sourdine, réactivables ;
- la remise à zéro.

On peut aussi **déplacer** Loby : elle s’aimante au coin le plus proche.

![Panneau de réglages de Loby](docs/screenshots/settings.png)

<img src="docs/screenshots/mobile-ar.png" alt="Loby en arabe, thème sombre, sur iPhone" width="300" align="right">

### Trilingue, clair et sombre

- **Langues** : français, anglais et arabe. En arabe, toute l’interface passe de droite à gauche et Loby se place en bas à gauche.
- **Textes venant de la page** : libellés et e-mails sont isolés (bidi), pour ne pas se mélanger à une phrase arabe.
- **Thème** : clair ou sombre, il suit le système par défaut.

<br clear="right">

---

## Intégrer en une ligne

Copiez le dossier `mascotte/` dans votre site, puis :

```html
<script src="mascotte/mascotte.js" defer></script>
```

C’est tout : le script charge `mascotte.css`, puis le personnage (`loby.js` + `loby.css`, à côté de lui) et démarre Loby. Pour éviter une requête en cascade, vous pouvez aussi inclure `<script src="mascotte/loby.js" defer></script>` juste avant. Les options les plus courantes passent par des attributs :

```html
<script src="mascotte/mascotte.js" data-lang="fr" data-level="few" data-cooldown="60" defer></script>
```

| Attribut | Effet |
|---|---|
| `data-lang` | `fr`, `en` ou `ar` (sinon `<html lang>`, puis la langue du navigateur) |
| `data-level` | `many`, `few` ou `demand` |
| `data-theme` | `auto`, `light` ou `dark` |
| `data-cooldown` | Délai minimal entre deux interventions spontanées, **en secondes** |
| `data-idle` | Inactivité avant l’aide sur un champ, **en secondes** |
| `data-persist="false"` | Ne rien mémoriser |
| `data-auto="false"` | Ne pas démarrer : appelez `Mascotte.init({...})` vous-même |
| `data-debug="true"` | Journaliser les événements (`console.info`) |

### Donner du contexte sans JavaScript

```html
<section data-mascotte-tip="Astuce affichée quand la section est lue"
         data-mascotte-tip-en="Tip in English" data-mascotte-tip-ar="نصيحة بالعربية">

<input data-mascotte-hint="Format : AA-123-BB">

<form data-mascotte-success="Commande validée !">   <!-- ou "manual" : vous signalez vous-même -->

<div data-mascotte-ignore>   <!-- Loby n’observe pas cette zone -->
```

Depuis n’importe quel code, même sans référence à l’API :

```js
document.dispatchEvent(new CustomEvent('mascotte:signal', { detail: { name: 'success' } }));
```

---

## Configuration

`Mascotte.init(options)` (ou `Mascotte.configure(options)` après le démarrage) :

| Option | Défaut | Rôle |
|---|---|---|
| `lang` | auto | `'fr'`, `'en'`, `'ar'` |
| `level` | `'many'` | `'many'`, `'few'`, `'demand'` |
| `theme` | `'auto'` | `'auto'`, `'light'`, `'dark'` |
| `cooldown` | `60000` | ms entre deux interventions spontanées |
| `idleDelay` | `20000` | ms d’inactivité sur un champ avant de proposer de l’aide |
| `tiredDelay` | `60000` | ms sans aucune activité avant que Loby bâille (sans bulle) ; `0` pour couper |
| `sketch` | `'static'` | trait de Loby : `'boil'` (crayonné vivant), `'static'`, `'none'` |
| `lobyHref` | auto | chemin de `loby.js` s’il n’est pas à côté de `mascotte.js` |
| `tipSelector` | `'[data-mascotte-tip]'` | éléments porteurs d’astuces |
| `tipDwell` | `1200` | ms de présence à l’écran avant une astuce |
| `detectors` | tous actifs | `{ formIdle, invalidInput, rageClick, firstVisit, tips, success, inactivity }` : `false` pour couper |
| `rules` | `[]` | règles supplémentaires (voir plus bas) |
| `disableRules` | `[]` | identifiants de règles intégrées à désactiver |
| `welcome` | intégré | message de première visite |
| `tour` | `null` | étapes de la visite guidée `[{ target, text, mood }]` |
| `onHelp` | `null` | `(api, ctx) => message` affiché quand on clique sur Loby |
| `strings` | `null` | surcharge des textes : `{ fr: { welcome: '…' } }` (ajouter une langue est possible) |
| `position` | `'auto'` | `'auto'`, `'top-left'`, `'top-right'`, `'bottom-left'`, `'bottom-right'` |
| `draggable` | `true` | déplacement à la souris ou au doigt |
| `shortcut` | `'KeyN'` | Alt + touche pour ouvrir l’aide ; `false` pour désactiver |
| `mount` | `null` | élément ou sélecteur : Loby s’affiche dans la page au lieu de flotter |
| `size` | `72px` | taille du personnage |
| `persist` / `storageKey` | `true` / `'mascotte:prefs:v1'` | mémorisation des préférences |
| `injectCSS` / `cssHref` | `true` / auto | chargement de la feuille de style |
| `debug` | `false` | journal dans la console |

Les **choix de l’utilisateur l’emportent** sur la configuration du site (langue, niveau, thème, position…).

---

## API JavaScript

```js
Mascotte.say('Bonjour !');
Mascotte.say({ fr: 'Bonjour', en: 'Hello', ar: 'مرحبًا' }, {
  mood: 'happy',                       // une des 12 expressions (Mascotte.moods)
  priority: 'high',                    // low | normal | high (filtrée par le niveau d’aide)
  actions: [{ label: 'Corriger', primary: true, onClick: (api) => { /* … */ } }],
  duration: 6000,                      // 0 = reste ouverte
  force: false                         // true = ignore le gouverneur (à éviter)
});                                    // → true si affiché, false si le gouverneur refuse
```

| Méthode | Rôle |
|---|---|
| `init(opts)`, `configure(opts)`, `destroy()` | Cycle de vie |
| `say(text, opts)`, `hide()`, `help()` | Parler, fermer, ouvrir l’aide contextuelle |
| `sleep()`, `wake()` | Endormir, réveiller |
| `setLevel()`, `setLang()`, `setTheme()`, `setPosition()`, `setReducedMotion()` | Réglages |
| `settings()`, `tour(steps?)`, `endTour()` | Panneau de réglages, visite guidée |
| `setMood(mood)`, `getMood()`, `react(mood, ms)` | Expressions (`react` : sans bulle) |
| `signal(name, ctx)` | Émettre un signal (ex. `'success'`) |
| `addRule()`, `removeRule()`, `muteRule()`, `unmuteRule()`, `getRules()` | Règles |
| `getState()`, `resetPrefs()` | État courant, oubli des préférences |
| `on(event, fn)`, `off(event, fn)` | Événements |
| `art(mood, { size, track, sketch })` | Illustration animée de Loby, décorative (écran vide, page d’accueil…) |
| `Mascotte.loby` | Le personnage : `poke()`, `point(el)`, `lookAt(el)`, `flash(mood, ms)`, `enter()`, `leave()` |

**Événements** : `ready`, `show`, `hide`, `dismiss`, `action`, `blocked` (avec `reason` : `cooldown`, `level`, `asleep`, `busy`), `signal`, `help`, `mood`, `sleep`, `wake`, `level`, `lang`, `theme`, `position`, `motion`, `settings`, `tour-start`, `tour-step`, `tour-end`, `rule-muted`, `rule-unmuted`, `reset`, `destroy`.

---

## Règles personnalisées

```js
Mascotte.addRule({
  id: 'quantite',                       // identifiant (mise en sourdine, statistiques)
  on: 'form-idle',                      // signal écouté
  when: (ctx) => ctx.field.id === 'qte',
  say: (ctx) => ({
    text: { fr: '10 articles maximum par commande.', en: '10 items maximum per order.' },
    mood: 'think',
    actions: [{ label: { fr: 'Voir le panier', en: 'See cart' }, onClick: () => location.assign('#panier') }]
  }),
  priority: 'normal',                   // le niveau « l’essentiel » ne laisse passer que 'high'
  once: true,                           // une fois par contexte et par session
  fallbackMood: 'think'                 // si le gouverneur refuse : simple expression
});
```

Contexte reçu selon le signal :
- **`form-idle`** : `field`, `label`, `hint`, `example`, `empty`, `problem`.
- **`invalid-input`** :
  - `field`, `label`, `kind`, `problem`, `count` et `onSubmit` ;
  - `kind` vaut `email-at`, `email-domain`, `email-typo`, `required`, `too-short`, `pattern`, `range` ou `generic`.
- **`rage-click`** : `target`, `disabled`, `form`, `invalidFields`.
- **`section-enter`** : `el`, `tip`.
- **`success`** : `form`, `message`.

Règles intégrées : `welcome`, `form-idle`, `invalid-input`, `rage-click`, `section-tip`, `success`. Les règles ajoutées passent **avant** les règles intégrées. Une seule intervention par signal.

---

## Accessibilité

- Loby est un vrai `<button>` avec `aria-expanded`, `aria-controls` et `aria-keyshortcuts="Alt+N"`.
- **Messages annoncés** par une zone `role="status"` / `aria-live="polite"`. Un message spontané ne **vole jamais le focus**. Il n’entre dans la bulle que si l’utilisateur l’a demandé (réglages, visite guidée).
- **Clavier complet** :
  - `Tab` jusqu’à Loby puis dans la bulle ;
  - `Échap` ferme la bulle, et le focus revient sur Loby ;
  - `Alt+N` ouvre l’aide depuis n’importe où.
- **Temps de lecture** : il est adapté à la longueur du message, et la fermeture automatique est **suspendue** au survol et au focus (WCAG 2.2.1).
- **Mouvement** :
  - `prefers-reduced-motion` est respecté, et un réglage dédié existe dans le panneau ;
  - chaque humeur reste lisible sans animation.
- **Contrastes vérifiés** WCAG AA :
  - texte de la bulle : 16,8:1 ;
  - bouton principal : 7,9:1 ;
  - contour du personnage sur blanc : 3,6:1.
- **Déplacement** : il a une alternative sans glisser (WCAG 2.5.7), via le choix du coin dans les réglages.
- **Cibles tactiles** : 44 px.
- **Autres** :
  - mode contraste élevé de Windows (`forced-colors`) ;
  - langue et direction propres à la bulle (`lang`, `dir`).

---

## Structure du projet

```
mascotte-ndi/
├── mascotte/
│   ├── mascotte.js        Le moteur (IIFE → window.Mascotte) : détecteurs, règles, bulle, réglages
│   ├── mascotte.css       Bulle, panneau, placement (tout est préfixé .mscn)
│   ├── loby.js            Le personnage Loby (window.Loby) : SVG, 12 expressions, regard, réactions
│   └── loby.css           Poses, transitions et animations de Loby (préfixe .loby / .lb-)
├── index.html             Page de démonstration
├── demo/
│   ├── demo.css           Styles de la démo
│   └── demo.js            Traductions de la page, journal, liste « À essayer »
├── assets/fonts/          Readex Pro (latin + arabe), auto-hébergée, licence OFL
├── playground.html        Atelier de développement : toutes les API, journal d’événements
├── docs/screenshots/      Captures du README
├── .nojekyll              GitHub Pages sert les fichiers tels quels
├── LICENSE                MIT
└── README.md
```

---

## Tester en local

Un serveur statique suffit. Le double-clic sur `index.html` fonctionne aussi, mais Lighthouse exige `http://`.

```bash
python -m http.server 8000      # puis http://localhost:8000/
# ou
npx serve .
```

**Parcours conseillé** sur `index.html`. Commencez par vider les données du site (DevTools → Application → *Clear site data*) pour revoir l’accueil.

1. **Accueil** : il arrive après 1,5 s. Lancez la visite guidée au clavier uniquement.
2. **E-mail** : tapez `jean` dans l’e-mail, puis `Tab` → « il manque le @ ».
3. **Faute de frappe** : tapez `jean@gmial.com`, puis `Tab` → **Corriger**.
4. **Hésitation** : restez 10 s dans un champ sans écrire.
5. **Bouton grisé** : cliquez 4 fois vite sur le bouton grisé.
6. **Envoi** : remplissez tout et envoyez.
7. **Silence appris** : fermez deux fois le même conseil → le journal indique « sujet abandonné ».

Activez **Démo rapide** pour ne pas attendre une minute entre deux essais : l’anti-spam passe de 60 à 15 s.

`playground.html` expose toutes les méthodes (spam, priorités, niveaux, humeurs, règles) avec un journal d’événements.

---

## Déployer sur GitHub Pages

1. Créez un dépôt public et poussez-y le contenu du dossier, avec `index.html` à la racine.
2. Ouvrez **Settings → Pages → Build and deployment**, choisissez **Deploy from a branch**, puis la branche `main` et le dossier `/ (root)`.
3. Patientez une minute : le site est servi à `https://<votre-compte>.github.io/<depot>/`.

Les chemins sont tous relatifs, et le lien « Documentation » de la démo pointe automatiquement vers le README du dépôt une fois en ligne.

---

## Qualité mesurée

Mesures faites en local avec Lighthouse 12, en mode mobile simulé (processeur ralenti ×4, réseau lent), sur un serveur avec compression comme GitHub Pages, en trois passages :

| Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|
| 93 à 96 | 100 | 100 | 100 |

Autres vérifications :
- zéro erreur dans la console ;
- pas de débordement horizontal à 390 px (iPhone) ;
- testé en français, en anglais et en arabe, en thèmes clair et sombre.

Navigateurs visés : versions récentes de Safari (iOS et macOS 14.1+), Chrome, Edge et Firefox.

---

## Adapter Loby au sujet national

Le moteur est générique. Pour un nouveau site :

1. Ajoutez la balise `<script>`.
2. Mettez du contexte dans le HTML : `data-mascotte-hint` sur les champs délicats, `data-mascotte-tip` sur les sections.
3. Écrivez deux ou trois règles métier avec `Mascotte.addRule(...)`, dans les trois langues.
4. Signalez les vrais succès de l’application avec `Mascotte.signal('success', { message })`.

Le personnage, le contrôle utilisateur, l’accessibilité et les traductions sont déjà faits.

---

## Licence et crédits

- **Code** : licence [MIT](LICENSE).
- **Police** : [Readex Pro](https://github.com/ThomasJockin/readexpro), sous licence SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- **Personnage** : Loby est une création originale du projet.
