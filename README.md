# Loby

Une petite huppe qui aide à remplir les formulaires, puis se tait.
Défi CESI « Faire revenir une mascotte d'antan », Nuit de l'Info 2026, équipe Code Lab.

## Intégration

```html
<link rel="stylesheet" href="mascotte/loby.css">
<script src="mascotte/loby.js"></script>
```

Aucune dépendance. Loby démarre toute seule et choisit sa langue : `<html lang>`, sinon la langue du navigateur, sinon `fr`. Pour tester, `?lang=ar` ou `?lang=en` dans l'URL l'emporte.

## API

| Appel | Effet |
|---|---|
| `Loby.init({ lang, position })` | `lang` : `fr`, `en` ou `ar` (RTL). `position` : `bottom-right` (par défaut), `bottom-left`, `top-right` ou `top-left`. |
| `Loby.setLang('ar' \| 'fr' \| 'en')` | Change la langue à chaud (RTL en arabe) ; sans argument, refait la détection. Émet l'événement `loby:lang`. |
| `Loby.notify(event, data)` | `help` ou `warn` avec `{ target, text }` · `page` avec `{ name, text?, help? }` · `success` · `think` · `sleep` · `wake` |
| `Loby.notify('page', { name })` | Arrivée sur une page importante : accueil court, plus une explication aux niveaux Attentive et Bavarde. Pages connues : `accueil`, `inscription`, `connexion`, `contact`, `paiement` (et `home`, `signup`, `login`, `checkout`…). `text` / `help` remplacent les phrases par défaut. Renvoie `true` si Loby a parlé. |
| `Loby.setLevel(0-3)` / `Loby.level` | Discrète (0), Normale (1, par défaut), Attentive (2), Bavarde (3). Mémorisé. |
| `Loby.minimize()` / `Loby.minimize(false)` | Réduire en pastille / agrandir (mémorisé) |
| `Loby.clippy(true \| false)` | Mode Clippy (comparaison, non mémorisé) |
| `Loby.mute()` / `Loby.mute(false)` | Silence / réactiver (mémorisé) |
| `Loby.hide()` / `Loby.show()` | Masquer / afficher (mémorisé) |

```js
Loby.notify('help', { target: '#email', text: 'Il manque le @' });
Loby.notify('page', { name: 'paiement' });
Loby.notify('page', { name: 'Équipe', text: 'Voici l’équipe Code Lab.', help: 'Clique sur une carte pour en savoir plus.' });
```

## Les cinq éléments obligatoires

| Élément | Comment Loby le réalise | Comment le tester |
|---|---|---|
| 1. Réglage **Discrète ↔ Bavarde** | Curseur à 4 crans dans le menu de Loby, gardé dans `localStorage` (`loby:prefs`). Il change vraiment le nombre d'interventions et leurs délais. **Discrète** : rien à la sortie d'un champ, aide seulement à l'envoi et pour une faute de frappe ; 3 min entre deux aides ; accueil d'une page une seule fois. **Normale** : 1 aide par minute, indice après 1,6 s. **Attentive** : 1 aide toutes les 20 s, indice après 1 s, accueil avec explication. **Bavarde** : 6 s entre deux aides, indice après 0,6 s, aide après 2 s de pause de frappe sans quitter le champ, « Parfait. » sur chaque champ réussi. | Cliquer sur Loby et mettre le curseur sur Discrète. Laisser « Nom » vide et passer au champ suivant : Loby ne dit rien. Passer à Bavarde et recommencer : elle intervient presque tout de suite. Recharger la page : le niveau est conservé. |
| 2. **Menu** : réduire, silence, réglage, mode Clippy | Un clic (ou Entrée) sur Loby ouvre le menu : **Réduire** (Loby devient une pastille, un clic l'agrandit), **Silence / Réactiver**, le curseur, **Mode Clippy**. Le mode Clippy est volontairement pénible : il coupe la parole pendant la frappe et revient toutes les 6 s, même après ✕. Un clic sur « Arrêter » dans la bulle, ou Échap, ou le menu le coupe. | Activer le mode Clippy, taper dans un champ : la bulle apparaît en pleine frappe et se répète. Cliquer « Arrêter » : il se tait. Réduire, recharger : la pastille reste ; cliquer dessus pour l'agrandir. |
| 3. **Aide concrète** : faute de frappe dans le domaine de l'e-mail | À la sortie du champ e-mail, et à l'envoi, Loby compare le domaine à une liste de domaines courants (distance d'édition avec inversion de lettres) et répare les extensions mal tapées (`.con`, `.cmo`…). Elle propose « Tu voulais dire …@gmail.com ? » avec un bouton **Corriger** qui remplace l'adresse en un clic. Cette aide passe à tous les niveaux. Deux refus (✕) la font taire. | Taper `test@gmial.com`, `test@gmail.con` ou `test@hotmial.com`, puis Tab : la bulle propose la bonne adresse. Cliquer **Corriger** (ou Alt+L puis Entrée) : le champ est corrigé et Loby se réjouit. `test@gmail.com` ne déclenche rien. |
| 4. **Arrivée sur une page importante** | `Loby.notify('page', { name })` : Loby accueille avec une phrase courte, et en Attentive ou Bavarde ajoute une explication. La bulle se ferme seule après quelques secondes. La démo l'appelle au chargement avec `inscription`. | Ouvrir `index.html` : Loby accueille. Dans la console : `Loby.notify('page', { name: 'paiement' })`. En Normale, un second appel sur le même nom ne fait rien pendant la session. |
| 5. **Accessibilité** | Loby est un bouton (`tabindex=0`, `aria-haspopup="dialog"`, `aria-expanded`). Entrée ou Espace ouvre le menu et y place le focus, Tab parcourt les réglages, les flèches règlent le curseur (`aria-valuetext` donne le nom du niveau), Échap ferme et rend le focus à Loby. Hors du menu, Échap ferme la bulle ou coupe le mode Clippy. **Alt+L** va à Loby, ou au bouton « Corriger » s'il est affiché. Le focus est visible partout (contour sombre). Tout message est du texte, sans aucun son, et il est annoncé par une zone `aria-live="polite"`. Une bulle cachée ne prend pas le focus. | Débrancher la souris. Tab jusqu'à Loby (contour visible), Entrée, Tab, flèches, Échap. Dans un champ, Alt+L. Avec NVDA ou Narrateur, vérifier que les bulles sont lues. |

## Le défi, point par point

| Exigence | Ce que fait Loby |
|---|---|
| Personnage original | Une huppe en SVG dessinée pour le projet. Sa crête est son principal moyen d'expression. |
| Animée | Elle cligne des yeux, respire et suit du regard le champ actif. Ses 8 états (idle, observing, thinking, helping, warning, success, sleeping, muted) ont chacun leur pose, avec des transitions douces. |
| Comprend ce que fait l'utilisateur | Elle suit le focus, la frappe, la sortie des champs, l'envoi du formulaire et l'inactivité, et lit la validité native des champs (`required`, `type`, `minlength`, `pattern`). |
| Aide réellement | Son aide est graduée : elle vole d'abord jusqu'au champ et le désigne, puis donne un indice en une ligne. Un clic sur elle affiche l'explication. Quand le champ est corrigé, elle se réjouit puis rentre à sa place. |
| Ne dérange pas | Elle ne parle jamais pendant la frappe (sauf en mode Clippy, exprès). Le rythme suit le réglage Discrète ↔ Bavarde : par défaut, une intervention par minute au plus. Deux refus (✕ ou Échap) font taire le sujet concerné. Sans activité pendant 2 minutes, elle s'endort. |
| Se tait sur demande | Un clic sur elle ouvre un menu avec « Réduire », « Silence », le réglage et le mode Clippy. Seuls réduction, silence, masquage et niveau sont gardés dans `localStorage`. |
| Respect de la vie privée | Elle ne lit jamais un champ `password`, dont elle ne consulte que les indicateurs de validité du navigateur. Rien n'est envoyé ailleurs. |
| Accessible | Elle parle en français, anglais ou arabe (RTL). Elle respecte `prefers-reduced-motion`, se pilote au clavier (Entrée, Échap) et annonce ses bulles avec `aria-live`. |
| S'ajoute au projet national | Les deux lignes ci-dessus suffisent ; `notify()` permet de la piloter depuis l'application. |

Exceptions à la limite d'interventions : la faute de frappe dans l'e-mail et l'envoi d'un formulaire. Pour l'envoi : quand l'utilisateur envoie un formulaire qui contient des erreurs, Loby lui montre le premier champ à revoir.

Démo : `index.html` (`?lang=en` ou `?lang=ar`). Licence MIT, police Readex Pro (SIL OFL).
