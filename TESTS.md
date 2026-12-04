# Rapport de tests

Tests de bout en bout exécutés sur la démo réelle : `python tests/run_tests.py`.
Environnement : Playwright avec Chrome headless, page servie en HTTP local (comme GitHub Pages), Windows 11, le 2026-12-04, en 360, 768 et 1280 px.

**Résultats : 148/148 tests réussis**  (sortie brute : [tests/resultats.txt](tests/resultats.txt))

| Résultat | Groupe | Test |
|---|---|---|
| PASSED | Clarté | Entrée directe : la mission et AÏRA visibles dès le chargement |
| PASSED | 1-États | Portail temporel au premier contact |
| PASSED | 1-États | Premier contact → état "welcome" + message |
| PASSED | 1-États | Premier contact passable (« Plus tard ») |
| PASSED | 1-États | Transitions CSS entre états (bras, ailes, visage) |
| PASSED | 2-Contexte | room_entered : message propre à la salle Web |
| PASSED | 2-Contexte | room_entered : message différent pour la salle IA |
| PASSED | 2-Contexte | Pas de répétition de l’intro au retour (niveau équilibré) |
| PASSED | 2-Contexte | Salle terminée → félicitation + étape suivante |
| PASSED | 3-Mémoire | Mémoire : objets découverts |
| PASSED | 2-Contexte | action_failed (vide) : explication + champ nommé |
| PASSED | 2-Contexte | action_failed : halo sur le champ fautif |
| PASSED | 3-Aide | Le halo ne couvre pas le champ (clic possible au centre) |
| PASSED | 2-Contexte | Le formulaire marque aria-invalid |
| PASSED | 2-Contexte | Plage invalide → « entre 2027 et 2046 » |
| PASSED | 2-Contexte | Champ corrigé → halo retiré, visage apaisé |
| PASSED | 6-Capsule | Un seul champ à la fois : « Suivant » passe au message |
| PASSED | 2-Contexte | Message trop court → nombre exact de caractères |
| PASSED | 2-Contexte | Mauvais code → indice (plaque de la salle Mars) |
| PASSED | 2-Contexte | task_completed → état "happy" + bravo + étape suivante |
| PASSED | 2-Contexte | Succès réel : capsule scellée affichée |
| PASSED | 3-Aide | « Où suis-je ? » : lieu actuel + précédent + salles |
| PASSED | 3-Aide | « Où suis-je ? » désigne le lien réel du lieu |
| PASSED | 3-Aide | « Explique ce lieu » : explication réelle, puis « Rappel » sans répéter |
| PASSED | 3-Aide | « Et ensuite ? » : suggestion + ce qui reste |
| PASSED | 1-États | Recherche d’aide → visage "thinking" |
| PASSED | 1-États | Guide-moi → état "guiding" (bras orienté) |
| PASSED | 3-Aide | « Guide-moi » entoure un élément réel |
| PASSED | 3-Aide | Bouton « Y aller » : navigation réelle |
| PASSED | 3-Aide | « Aide-moi » sur la mission : consigne + champ désigné |
| PASSED | 3-Aide | Aucun bouton factice : 3 aides + Réglages en orbite, « Explique ce lieu » dans « Où suis-je ? » |
| PASSED | 2-Contexte | user_idle (45 s) → suggestion douce |
| PASSED | 2-Contexte | user_idle : pas de répétition au même endroit |
| PASSED | 2-Contexte | user_idle : ne coupe pas une lecture (texte sélectionné) |
| PASSED | 1-États | Longue inactivité → état "resting" |
| PASSED | 1-États | Activité → réveil (calm) |
| PASSED | 3-Mémoire | Mémoire : lieu actuel/précédent, salles, missions, explications |
| PASSED | 3-Mémoire | Mémoire en sessionStorage uniquement |
| PASSED | 1-États | Fin de visite → état "farewell" + bilan |
| PASSED | 1-États | Les 8 états atteints par de vrais événements |
| PASSED | 2-Contexte | Premier contact : une seule fois (rechargement) |
| PASSED | Qualité | Aucune erreur JS (parcours complet) |
| PASSED | Créativité | Portail passable (Échap) → message immédiat |
| PASSED | 4-Contrôle | Réduire : AÏRA devient une pastille |
| PASSED | 4-Contrôle | Réduite : aucun message automatique |
| PASSED | 4-Contrôle | Réduction mémorisée (localStorage) |
| PASSED | 4-Contrôle | Restaurer en un clic |
| PASSED | 4-Contrôle | Silence : pas d’intro de salle |
| PASSED | 4-Contrôle | Silence : erreur → visage seulement, ni bulle ni halo |
| PASSED | 4-Contrôle | Silence : pas de message d’inactivité |
| PASSED | 4-Contrôle | Clippy ne contourne jamais le silence |
| PASSED | 4-Contrôle | Silence mémorisé (localStorage) |
| PASSED | 4-Contrôle | Silence : l’aide demandée répond quand même |
| PASSED | 4-Contrôle | Mode Clippy activable + bouton « Arrêter » |
| PASSED | 4-Contrôle | Clippy : Échap l’éteint |
| PASSED | 4-Contrôle | Clippy : relance (volontairement) envahissante |
| PASSED | 4-Contrôle | Clippy : ne recouvre pas le titre du contenu |
| PASSED | Qualité | Aucune erreur JS (contrôles) |
| PASSED | 4-Contrôle | Discrète : aucune intro de salle |
| PASSED | 4-Contrôle | Équilibrée : intro sans anecdote |
| PASSED | 4-Contrôle | Bavarde : intro + anecdote |
| PASSED | 4-Contrôle | Bavarde seulement : réaction à chaque objet |
| PASSED | Créativité | Trois personnalités = trois formulations |
| PASSED | Créativité | Personnalité ne lève jamais le silence |
| PASSED | 5-Accessibilité | Alt+A amène le focus sur AÏRA |
| PASSED | 5-Accessibilité | Entrée ouvre le menu, focus sur la 1re aide |
| PASSED | 5-Accessibilité | Flèches : on tourne autour d’AÏRA |
| PASSED | 5-Accessibilité | Aide déclenchable au clavier |
| PASSED | 5-Accessibilité | aria-live annonce le message |
| PASSED | 5-Accessibilité | Échap ferme le menu et rend le focus |
| PASSED | 5-Accessibilité | Tous les contrôles d’AÏRA ont un nom |
| PASSED | 5-Accessibilité | Focus visible (outline) sur les contrôles |
| PASSED | 5-Accessibilité | Texte de bulle ≥ 15 px |
| PASSED | 5-Accessibilité | Contraste AA ≥ 4.5:1 (pire : message d’erreur 9.09:1) |
| PASSED | 5-Accessibilité | Aucune dépendance au son (pas d’audio) |
| PASSED | 5-Accessibilité | Mouvement réduit : pas de portail animé, message direct |
| PASSED | 5-Accessibilité | Mouvement réduit : 0 animation, état lisible en statique |
| PASSED | 5-Accessibilité | Arabe : RTL page + AÏRA à gauche |
| PASSED | 5-Accessibilité | Arabe : premier message traduit |
| PASSED | 5-Accessibilité | Changement de langue → page et AÏRA en anglais, LTR |
| PASSED | Qualité | Aucune erreur JS (a11y/langues) |
| PASSED | Intelligence | Année « 46 » → AÏRA propose « Mettre 2046 » sans l’imposer |
| PASSED | Intelligence | Correction appliquée seulement après le clic, halo retiré |
| PASSED | Intelligence | Message trop court : AÏRA n’écrit jamais le message à la place du visiteur |
| PASSED | Intelligence | Code « orbit 46 » → proposition « Corriger en ORBIT-46 » |
| PASSED | Intelligence | Mauvais code, plaque jamais vue → « Aller à la plaque » |
| PASSED | Intelligence | « Aller à la plaque » : vraie navigation + focus sur l’objet |
| PASSED | Intelligence | Objet clé lu → AÏRA retient le code et propose de revenir au hall |
| PASSED | Intelligence | Retour au hall : le brouillon de capsule est conservé |
| PASSED | Intelligence | Mémoire de visite → « Remplir ORBIT-46 » (une étape économisée) |
| PASSED | Intelligence | Parcours complet → vraie réussite (capsule scellée) |
| PASSED | Qualité | Aucune erreur (parcours intelligent) |
| PASSED | Clarté | Parcours jury : 5 étoiles éteintes, panneau fermé |
| PASSED | Parcours jury | Scénario « ctx » réellement joué et vérifié (✓) |
| PASSED | Parcours jury | Scénario « help » réellement joué et vérifié (✓) |
| PASSED | Parcours jury | Scénario « ctl » réellement joué et vérifié (✓) |
| PASSED | Parcours jury | Scénario « acc » réellement joué et vérifié (✓) |
| PASSED | Parcours jury | Scénario « orig » réellement joué et vérifié (✓) |
| PASSED | Parcours jury | 5 étoiles allumées + nom accessible « 5 sur 5 » |
| PASSED | Parcours jury | Contrôle : « 0 message automatique pendant le silence » mesuré |
| PASSED | Parcours jury | Le silence est levé après le scénario |
| PASSED | Clarté | Échap ferme les réglages sans congédier le message d’AÏRA |
| PASSED | 4-Contrôle | Réglages (silence + niveau) conservés après rechargement |
| PASSED | Clarté | Langue : seule la langue courante est affichée |
| PASSED | Clarté | La flèche propose les deux autres langues |
| PASSED | 5-Accessibilité | Passage en arabe depuis le menu → RTL + libellé « ع » |
| PASSED | Qualité | Aucune erreur (jury/réglages/langue) |
| PASSED | Affichage | 360px : aucun débordement horizontal, en-tête entier |
| PASSED | Affichage | 360px : le champ en erreur reste visible et cliquable (ni bulle ni AÏRA dessus) |
| PASSED | Qualité | 360px : 0 erreur console, 0 fichier manquant |
| PASSED | Affichage | 768px : aucun débordement horizontal, en-tête entier |
| PASSED | Affichage | 768px : le champ en erreur reste visible et cliquable (ni bulle ni AÏRA dessus) |
| PASSED | Qualité | 768px : 0 erreur console, 0 fichier manquant |
| PASSED | Affichage | 1280px : aucun débordement horizontal, en-tête entier |
| PASSED | Affichage | 1280px : la bulle et AÏRA ne recouvrent aucun élément |
| PASSED | Affichage | 1280px : le champ en erreur reste visible et cliquable (ni bulle ni AÏRA dessus) |
| PASSED | Qualité | 1280px : 0 erreur console, 0 fichier manquant |
| PASSED | 1-Orbite | 1280px : 4 bulles autour d’AÏRA, dans l’écran, sans chevauchement, focus sur Guide-moi |
| PASSED | 1-Orbite | 1280px : Réglages = 2e orbite (Retour, Silence, Réduire, Clippy, Langue + Présence), focus sur Silence |
| PASSED | 1-Orbite | 1280px : le curseur Présence change le niveau (Discrète ↔ Bavarde) |
| PASSED | 2-Corps | 1280px : l’éclat des ailes suit la présence |
| PASSED | 1-Orbite | 1280px : Échap → retour à la 1re orbite, focus sur Réglages |
| PASSED | 1-Orbite | 1280px : Échap → fermeture, focus rendu à AÏRA |
| PASSED | 2-Corps | 1280px : silence → doigt sur la bouche, ailes repliées |
| PASSED | 2-Corps | 1280px : réduite → petite bulle de cristal (tête cachée, cristal visible) |
| PASSED | 2-Corps | 1280px : un clic sur le cristal rappelle AÏRA |
| PASSED | 4-Trait | 1280px : trait de lumière d’AÏRA jusqu’au bord de l’élément, sans entrer dedans ni le couvrir |
| PASSED | 5-Ligne du temps | 1280px : 4 salles = 4 pastilles, salle courante marquée, progression et « visitée » annoncées |
| PASSED | 5-Ligne du temps | 1280px : la progression avance (salle 3 → 2/3 de la ligne) |
| PASSED | 6-Capsule | 1280px : AÏRA se range à hauteur du champ actif, sans le couvrir |
| PASSED | Qualité | 1280px : 0 erreur console (orbite, corps, trait, ligne du temps, capsule) |
| PASSED | 1-Orbite | 360px : 4 bulles autour d’AÏRA, dans l’écran, sans chevauchement, focus sur Guide-moi |
| PASSED | 1-Orbite | 360px : Réglages = 2e orbite (Retour, Silence, Réduire, Clippy, Langue + Présence), focus sur Silence |
| PASSED | 1-Orbite | 360px : le curseur Présence change le niveau (Discrète ↔ Bavarde) |
| PASSED | 2-Corps | 360px : l’éclat des ailes suit la présence |
| PASSED | 1-Orbite | 360px : Échap → retour à la 1re orbite, focus sur Réglages |
| PASSED | 1-Orbite | 360px : Échap → fermeture, focus rendu à AÏRA |
| PASSED | 2-Corps | 360px : silence → doigt sur la bouche, ailes repliées |
| PASSED | 2-Corps | 360px : réduite → petite bulle de cristal (tête cachée, cristal visible) |
| PASSED | 2-Corps | 360px : un clic sur le cristal rappelle AÏRA |
| PASSED | 4-Trait | 360px : trait de lumière d’AÏRA jusqu’au bord de l’élément, sans entrer dedans ni le couvrir |
| PASSED | 5-Ligne du temps | 360px : 4 salles = 4 pastilles, salle courante marquée, progression et « visitée » annoncées |
| PASSED | 5-Ligne du temps | 360px : la progression avance (salle 3 → 2/3 de la ligne) |
| PASSED | 6-Capsule | 360px : pas de place à côté → AÏRA reste dans son coin, sans couvrir le champ |
| PASSED | Qualité | 360px : 0 erreur console (orbite, corps, trait, ligne du temps, capsule) |
| PASSED | 5-Accessibilité | Mouvement réduit : orbite et cristal sans aucune animation |
| PASSED | Qualité | Chargement : 232 ms, 200 Ko au total (< 1 s, < 250 Ko) |
| PASSED | Intégration | Deux lignes suffisent : montage auto + notify sans config |

## Non exécuté (NOT RUN)

| Résultat | Test |
|---|---|
| NOT RUN | Lecteur d’écran réel (NVDA, VoiceOver) |
| NOT RUN | Firefox et Safari |
| NOT RUN | Appareil mobile physique (seulement des fenêtres de 360 et 768 px dans Chrome) |
| NOT RUN | Zoom navigateur à 200 % |
