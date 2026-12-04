# Rapport de tests

Tests de bout en bout du site réel, MUSEUM 2046 avec AÏRA : `python tests/run_tests.py`.
Environnement : Playwright avec Chrome headless, site servi en HTTP local (comme GitHub Pages), Windows 11, le 2026-12-04, en 390 et 1366 px.
Les 13 pages du musée sont chargées dans les deux tailles, puis les 5 éléments du défi sont vérifiés sur les vrais événements du musée.

**Résultats : 117/117 tests réussis**  (sortie brute : [tests/resultats.txt](tests/resultats.txt))

| Résultat | Groupe | Test |
|---|---|---|
| PASSED | Musée | 1366 px index.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px index.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | index.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/explore.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/explore.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/explore.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/halls.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/halls.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/halls.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/halls.html?hall=space : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/halls.html?hall=space : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/halls.html?hall=space : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/exhibitions.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/exhibitions.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/exhibitions.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/exhibit.html?id=smartphone : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/exhibit.html?id=smartphone : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/exhibit.html?id=smartphone : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/timeline.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/timeline.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/timeline.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/guided-tours.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/guided-tours.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/guided-tours.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/guided-tours.html?tour=great-inventions : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/guided-tours.html?tour=great-inventions : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/guided-tours.html?tour=great-inventions : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/collections.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/collections.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/collections.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/temporary.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/temporary.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/temporary.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/future-lab.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/future-lab.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/future-lab.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Musée | 1366 px pages/about.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 1366 px pages/about.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | pages/about.html : titre « … · avec AÏRA, la fée du temps » |
| PASSED | Qualité | 1366 px : aucune erreur console ni ressource manquante (13 pages) |
| PASSED | Musée | 390 px index.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px index.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/explore.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/explore.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/halls.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/halls.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/halls.html?hall=space : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/halls.html?hall=space : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/exhibitions.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/exhibitions.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/exhibit.html?id=smartphone : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/exhibit.html?id=smartphone : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/timeline.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/timeline.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/guided-tours.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/guided-tours.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/guided-tours.html?tour=great-inventions : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/guided-tours.html?tour=great-inventions : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/collections.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/collections.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/temporary.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/temporary.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/future-lab.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/future-lab.html : AÏRA ne couvre aucune commande |
| PASSED | Musée | 390 px pages/about.html : une seule AÏRA, ancien assistant absent |
| PASSED | Musée | 390 px pages/about.html : AÏRA ne couvre aucune commande |
| PASSED | Qualité | 390 px : aucune erreur console ni ressource manquante (13 pages) |
| PASSED | 5-Accessibilité | 390 px : scènes cachées de l’accueil inertes (ni focus ni lecteur d’écran) |
| PASSED | 5-Accessibilité | 390 px : Tab ne mène jamais à un élément invisible |
| PASSED | 5-Accessibilité | 1366 px : scènes cachées de l’accueil inertes (ni focus ni lecteur d’écran) |
| PASSED | 5-Accessibilité | 1366 px : Tab ne mène jamais à un élément invisible |
| PASSED | 5-Accessibilité | Mouvement réduit : voyage statique, aucune scène inerte |
| PASSED | 5-Accessibilité | Mouvement réduit : AÏRA sans animation |
| PASSED | Qualité | Mouvement réduit : aucune erreur |
| PASSED | 2-Contexte | Première visite : AÏRA se présente une seule fois |
| PASSED | 1-États | Première visite → état « welcome » |
| PASSED | 2-Contexte | Pas de second premier contact après rechargement |
| PASSED | 2-Contexte | Salle entrée : message propre à la salle (Santé) |
| PASSED | 2-Contexte | Salle entrée : message différent pour une autre salle (Espace) |
| PASSED | 2-Contexte | Retour dans une salle : pas de répétition de l’intro |
| PASSED | 2-Contexte | Année choisie (2016) : jalons réels de cette année |
| PASSED | 2-Contexte | Année choisie (2040) : signalée comme futur imaginé |
| PASSED | 2-Contexte | Pièce ouverte : AÏRA la présente (année, statut, résumé) |
| PASSED | 3-Aide | « Demander à AÏRA » sur une pièce → explication réelle (problème + impact) |
| PASSED | 3-Mémoire | Mémoire : pièce découverte |
| PASSED | 2-Contexte | Erreur réelle (formulaire vide) : champ nommé + correction |
| PASSED | 1-États | Erreur → état « worried » |
| PASSED | 3-Aide | Erreur : le champ fautif est désigné (halo) |
| PASSED | 2-Contexte | Texte trop court : nombre exact de caractères demandé |
| PASSED | 2-Contexte | Réussite réelle (idée envoyée) : bravo + étape suivante |
| PASSED | 1-États | Réussite → état « happy » |
| PASSED | 2-Contexte | Visite guidée terminée → félicitations |
| PASSED | Qualité | Parcours complet sans erreur |
| PASSED | 2-Contexte | Inactivité (45 s) → suggestion douce |
| PASSED | 2-Contexte | Inactivité : pas de répétition au même endroit |
| PASSED | 1-États | Longue inactivité → état « resting » |
| PASSED | 3-Aide | « Où suis-je ? » nomme la salle réelle |
| PASSED | 3-Aide | « Guide-moi » désigne un vrai élément de la page |
| PASSED | 1-États | Aide → états « thinking » puis « guiding » |
| PASSED | 4-Contrôle | Silence : aucune intervention automatique en entrant dans une salle |
| PASSED | 4-Contrôle | Silence conservé après rechargement |
| PASSED | 4-Contrôle | Silence : Clippy refusé |
| PASSED | 4-Contrôle | Niveau « Discrète » : pas d’intro de salle |
| PASSED | 4-Contrôle | Niveau « Bavarde » : intro + anecdote de la salle |
| PASSED | 4-Contrôle | Mode Clippy : AÏRA intervient à chaque salle |
| PASSED | 4-Contrôle | Réduire : AÏRA réduite, conservé après rechargement |
| PASSED | 4-Contrôle | Un clic restaure AÏRA |
| PASSED | 4-Contrôle | Personnalité enregistrée |
| PASSED | 5-Accessibilité | Alt+A amène le focus sur AÏRA |
| PASSED | 5-Accessibilité | Entrée ouvre le menu d’aide |
| PASSED | 5-Accessibilité | Échap ferme le menu et rend le focus à AÏRA |
| PASSED | 5-Accessibilité | Région aria-live pour les messages |
| PASSED | 5-Accessibilité | Musée en arabe → AÏRA en arabe et en RTL |
| PASSED | 5-Accessibilité | Langue choisie dans AÏRA → tout le musée suit |
| PASSED | Musée | Titre et description traduits (anglais) |
| PASSED | Qualité | Accessibilité : aucune erreur |
| PASSED | Intégration | Deux lignes suffisent : montage auto + notify sans config |

## Non exécuté (NOT RUN)

| Résultat | Test |
|---|---|
| NOT RUN | Lecteur d’écran réel (NVDA, VoiceOver) |
| NOT RUN | Firefox et Safari |
| NOT RUN | Appareil mobile physique (seulement une fenêtre de 390 px dans Chrome) |
| NOT RUN | Zoom navigateur à 200 % |
