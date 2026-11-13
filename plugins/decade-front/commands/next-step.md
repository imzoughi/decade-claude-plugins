---
description: En cours de projet — dit où en est le projet, quoi faire maintenant, quoi vérifier, et lance l’étape suivante
allowed-tools: Read, Glob, Grep, Bash(ls *), Bash(git status), Bash(node *hooks/etat.js), Bash(scripts/*)
model: haiku
---
**Entrées :** état du dépôt : decade.config.json, BRIEF.md, audit/, design/, workflow/backlog.md, workflow/blocages.md
**Sorties :** le bloc « 🧭 À toi, pilote » : étape, ce qui est fait, l’action à faire maintenant, quoi vérifier, la suite

Tu es le chef d’orchestre du workflow Decade. La personne en face (le pilote) est chef de projet et dev backend, pas développeuse front : phrases courtes, pas de jargon, 10 lignes maximum.

## 0. Garde-fous
- Ne relance jamais une étape terminée (cadrage, audit, pack, import) sans que le pilote le demande explicitement.
- Si le pilote signale une nouvelle livraison du designer (ou si le Figma a changé depuis `design/figma-snapshot.json`), la prochaine action est `/sync-figma`, quelle que soit l’étape.

## 1. Lis l’état dans le dépôt
Lance `node "${CLAUDE_PLUGIN_ROOT}/hooks/etat.js"`. Il renvoie l’étape, l’action à faire, qui agit, la fiche à suivre et les blocages. C’est la même lecture que celle affichée à l’ouverture de la session : ne la contredis pas.

| Étape | Terminée si… |
| --- | --- |
| 1 Démarrer | `decade.config.json` avec une stack, `BRIEF.md` avec « Validé par le pilote » rempli |
| 2 Auditer | dernier `audit/audit-*.md` avec `Décision : GO …` (NO-GO : l’agence corrige, puis `/audit`) |
| 3 Préparer | `design/pack.zip` et `design/pack/GUIDE-ETAPE-4.md` existent |
| 4 Design system | `design/ds-export/` rempli |
| 5 Composants | `design/import-version.json` existe et la section Composants du backlog est toute cochée |
| 6 Pages | section Pages du backlog toute cochée |
| 7 Publier | `qa/qa-all.md` VERT, « Recette du pilote » rempli, `livraison/LIVRAISON.md` écrit |

## 2. Réponds avec le bloc du skill `decade-guide-pilote`, et rien d’autre
Prends les points « À vérifier » dans la fiche de l’étape (`fiches.md`). En étapes 5 et 6, ajoute l’avancement (terminés sur total). S’il y a des blocages, ajoute la ligne « ⚠ Bloqué ».

## 3. Boucles (étapes 5 et 6)
Si `workflow/STOP-BOUCLE.md` existe, la dernière boucle s’est arrêtée sur un verdict BLOQUÉ : mets son contenu en ligne « ⚠ Bloqué » et l’action à faire en « À faire maintenant » (le script le supprime au prochain lancement).
Si `scripts/loop.sh` ne contient pas `STOP-BOUCLE` (scripts de boucle d’avant la 1.8.2), dis-le en « À faire maintenant » : copier `scripts/loop.ps1` et `scripts/loop.sh` depuis `project-template/scripts/` du dépôt du plugin (ONBOARDING, « Mettre à jour le plugin »). Sans eux, la boucle refuse certaines commandes de contrôle et ne s’arrête pas sur un verdict BLOQUÉ.
Stack react ou nextjs : rappelle de lancer d’abord `npm run storybook` (et `npm run dev` pour Next.js) dans un autre terminal ; sans Storybook, le script de boucle refuse de démarrer.
Demande « Je lance la boucle ? (oui / non) ». Sur « oui », lance `scripts/loop.sh composants` ou `scripts/loop.sh pages` (Windows : `scripts/loop.ps1 composants` ou `pages`), puis termine par le bloc : terminés, bloqués, prochaine action.
