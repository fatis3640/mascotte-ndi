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
| `Loby.notify(event, data)` | `help` ou `warn` avec `{ target, text }` · `success` · `think` · `sleep` · `wake` |
| `Loby.mute()` / `Loby.mute(false)` | Silence / réactiver (mémorisé) |
| `Loby.hide()` / `Loby.show()` | Masquer / afficher (mémorisé) |

```js
Loby.notify('help', { target: '#email', text: 'Il manque le @' });
```

## Le défi, point par point

| Exigence | Ce que fait Loby |
|---|---|
| Personnage original | Une huppe en SVG dessinée pour le projet. Sa crête est son principal moyen d'expression. |
| Animée | Elle cligne des yeux, respire et suit du regard le champ actif. Ses 8 états (idle, observing, thinking, helping, warning, success, sleeping, muted) ont chacun leur pose, avec des transitions douces. |
| Comprend ce que fait l'utilisateur | Elle suit le focus, la frappe, la sortie des champs, l'envoi du formulaire et l'inactivité, et lit la validité native des champs (`required`, `type`, `minlength`, `pattern`). |
| Aide réellement | Son aide est graduée : elle vole d'abord jusqu'au champ et le désigne, puis donne un indice en une ligne. Un clic sur elle affiche l'explication. Quand le champ est corrigé, elle se réjouit puis rentre à sa place. |
| Ne dérange pas | Elle ne parle jamais pendant la frappe et intervient au plus une fois par minute. Deux refus (✕ ou Échap) font taire le sujet concerné. Sans activité pendant 2 minutes, elle s'endort. |
| Se tait sur demande | Un clic sur elle ouvre un menu avec « Silence » et « Masquer ». Seuls ces deux choix sont gardés dans `localStorage`. |
| Respect de la vie privée | Elle ne lit jamais un champ `password`, dont elle ne consulte que les indicateurs de validité du navigateur. Rien n'est envoyé ailleurs. |
| Accessible | Elle parle en français, anglais ou arabe (RTL). Elle respecte `prefers-reduced-motion`, se pilote au clavier (Entrée, Échap) et annonce ses bulles avec `aria-live`. |
| S'ajoute au projet national | Les deux lignes ci-dessus suffisent ; `notify()` permet de la piloter depuis l'application. |

Seule exception à la limite d'une intervention par minute : quand l'utilisateur envoie un formulaire qui contient des erreurs, Loby lui montre le premier champ à revoir.

Démo : `index.html` (`?lang=en` ou `?lang=ar`). Licence MIT, police Readex Pro (SIL OFL).
