---
description: Étape 7 — contrôle qualité indépendant via le sous-agent contrôleur
argument-hint: [cible | all]
---
**Entrées :** une cible (composant, page ou all) · breakpoints de la config
**Sorties :** qa/recette.md (si all et VERT) · qa/qa-<cible>.md avec verdict VERT, ROUGE ou BLOQUÉ (skill `decade-qa`)

Préalable (performance) : si `lighthouserc.cjs` ne commence pas par `/* eslint-disable */` ou n’utilise pas `performance.routes`, si `lighthouserc.desktop.cjs`, `scripts/perf-page.mjs` ou le script `perf:page` manquent, si le projet Next.js est en export statique sans `scripts/serve-static.mjs`, ou si la page Performance du portail n’a pas de colonne « Appareil », fais la mise à jour « Projet démarré avant la 1.8.9 » du skill `decade-qa` (le mobile fait foi) : chemins propres au projet reportés dans `performance.routes`, puis fichiers du skill.
Délègue au sous-agent **decade-controleur-qa** la vérification de : $ARGUMENTS (vide = all). Écris son rapport dans `qa/qa-<cible>.md`. Si ROUGE, propose au pilote de relancer la boucle concernée.
Sur `all` et VERT, écris aussi `qa/recette.md` : la check-list de recette du pilote, une case par page (lien du portail, points à regarder, capture de référence), puis une case « Recette validée → remplir « Recette du pilote » dans BRIEF.md ».
Termine par le bloc « 🧭 À toi, pilote » (skill `decade-guide-pilote`).
