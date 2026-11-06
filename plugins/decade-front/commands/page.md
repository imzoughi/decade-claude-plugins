---
description: Interne (boucle) — une page, en boucle intégrateur → contrôleur jusqu’au vert
argument-hint: <slug-de-page>
---
**Entrées :** une page du backlog · composants existants · données de démo
**Sorties :** la page, reliée au portail · verdict QA · case cochée ou blocage

Page : $1. Sous-agents au premier plan, jamais en arrière-plan (voir /ds-component). Même boucle que /ds-component : sous-agent **decade-integrateur** (assembler la page avec les composants existants, données dans des fichiers de données, comportements du BRIEF), puis **decade-controleur-qa** (captures aux `breakpoints`, comparaison au design system et au Figma). Coche la page seulement sur VERT. Mêmes modèles et même escalade que /ds-component (skill `decade-modeles`), même préalable, plus celui de la performance de `/qa` (configuration Lighthouse à jour, `scripts/perf-page.mjs` et script `perf:page` présents), même rapport (`qa/qa-page-$1-tour<N>.md`) et même règle **BLOQUÉ** : arrêt immédiat, `workflow/blocages.md` et `workflow/STOP-BOUCLE.md`.
