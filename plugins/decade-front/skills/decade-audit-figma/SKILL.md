---
name: decade-audit-figma
description: Grilles Decade pour auditer un Figma d’agence — score A (intégrabilité), score B (qualité UI/UX), décision NO-GO / GO fidèle / GO avec affinage UX, retours agence prêts à envoyer. À utiliser pour tout audit ou re-audit de maquette.
---
# Audit Figma Decade

Grilles et matrice : `grilles.md`. Seuils : `decade.config.json` → `audit` (par défaut 60 / 80 / 75).

## Contrôle outillé (avant de noter la grille A)
1. Charge le skill `figma-use` (obligatoire avant `use_figma`).
2. Lis `${CLAUDE_PLUGIN_ROOT}/skills/decade-audit-figma/scripts/audit-figma.js`, remplace `breakpoints` dans `CONFIG` par ceux de `decade.config.json` (et `pageNames` si le fichier est lourd), puis passe le code à `use_figma`. Le script est en lecture seule.
3. Enregistre le rapport JSON dans `audit/controle-outille-AAAA-MM-JJ.json`.
4. Contrastes : relève les couples texte / fond réellement utilisés (variables et styles des écrans échantillonnés) dans `audit/paires-contraste.json`, puis lance `node "${CLAUDE_PLUGIN_ROOT}/skills/decade-audit-figma/scripts/contraste.mjs" audit/paires-contraste.json`.
5. Note la grille A avec ces résultats, en suivant « Utiliser le contrôle outillé » dans `grilles.md`. Si `use_figma` est indisponible, note sur `get_metadata` et `get_screenshot`, et écris dans l'audit que le contrôle outillé n'a pas tourné.

## Règles
- Note chaque critère 0 / 1 / 2 avec une **preuve** (nom du frame ou du nœud). Pas de preuve, pas de note.
- Échantillonne au moins 3 écrans par gabarit, desktop et mobile.
- Un critère bloquant à 0 donne NO-GO, quel que soit le score.
- Score B : applique les règles du skill `decade-ui-ux`.

## Fichiers produits
- `audit/controle-outille-AAAA-MM-JJ.json` et `audit/paires-contraste.json` : rapports bruts du contrôle outillé, cités en preuve.
- `audit/audit-AAAA-MM-JJ.md` : première ligne exactement `Décision : NO-GO`, `Décision : GO fidèle` ou `Décision : GO + affinage UX` (le guidage du pilote la lit) ; puis, pour le pilote, les deux scores, la décision et trois phrases sur l’impact planning ; puis les tableaux A et B ; section « Évolution » si un audit précédent existe.
- `audit/retours-agence.md` : `[Bloquant|Majeur|Mineur] écran / composant — problème — attendu`, une ligne par retour, triée.
- `design/pack/ux-corrections.md` si score B < seuilUx : une case à cocher par correction (écran, problème, correction, règle). Les corrections gardent l’identité de marque.
