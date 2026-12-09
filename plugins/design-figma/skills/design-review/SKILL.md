---
name: design-review
description: "Ce skill s'utilise quand l'utilisateur demande d'« auditer un design Figma », de « vérifier l'accessibilité d'une maquette », de « relire un fichier Figma avant dev », de vérifier qu'un design est « prêt pour figma-to-code » ou de « noter un design ». Il audite un fichier Figma existant, en dehors du process complet : critique notée sur 40, audit WCAG 2.2 AA / RGAA, contrat de handoff et constats classés de P0 à P3.\n"
metadata:
  version: "0.8.0"
---

# Revue d'un design Figma existant

Point d'entrée autonome du rôle Design QA, pour auditer une maquette qui n'a pas forcément été produite
par l'équipe `design-team` : maquette d'agence, fichier client, design interne.

## Étapes

1. **Cadrer** : récupérer l'URL Figma (fileKey et node-id) et le périmètre (quelles pages, quels
   frames). Si ce n'est pas clair, poser une seule question (AskUserQuestion), qui couvre aussi :
   - le contexte : produit, cible, tâche clé des utilisateurs ;
   - l'objectif de la revue : avant dev, conformité RGAA, qualité perçue, ou tout à la fois.
2. **Préparer** :
   - appeler `create_session(fileKey, "Revue design")` ;
   - créer `design-review/<slug>/` dans le dossier connecté, sinon dans l'espace de travail.
3. **Charger les références** :
   - le skill `figma-design-agent`, et suivre son **mode review** ;
   - les références `review-rubric.md`, `accessibility.md`, `quality-standards.md`,
     `breakpoints-retina.md` et `motion-prototyping.md` ;
   - le contrat `handoff-contract.md`, le référentiel `ecommerce-playbook.md` et ses motifs
     `ecommerce-patterns.md` du skill `design-team`. Pour un site marchand, vérifier aussi les règles
     e-commerce et légales, les micro-parcours et le premier écran des PDP.
   - Pour un fichier qui n'a pas de kit, proposer d'en générer un (`design-system-kit.md`) : il
     suffit que les variables et les composants existent.

   Si les personas n'existent pas, les déduire du contexte et les signaler comme des hypothèses.
4. **Adapter au fichier** :
   - **Fichier hors pipeline** : les noms attendus (`<Écran> / Mobile M`, `States / …`) et les 7
     breakpoints peuvent ne pas exister. Les signaler comme écarts au contrat, sans en faire des P0,
     sauf si l'absence bloque l'implémentation (par exemple aucun breakpoint mobile).
   - **Fichier volumineux** : auditer en priorité les frames demandés et les composants qu'ils
     utilisent.
   - **Scripts d'audit** : lister les pages avec `get_metadata` sans nodeId, puis renseigner
     `CONFIG.pageId` dans `audit-handoff.js` et `audit-components.js` (lecture seule). Sur une page
     très chargée, viser les sections d'écrans demandées avec des relevés ciblés plutôt que toute la
     page.
   - **Fichier riche en bonnes pratiques** : relever aussi ce que le fichier fait mieux que le plugin
     (section « Points forts » de `05-review.md`) et, avec l'accord de l'utilisateur, le proposer
     comme évolution du plugin (exemple : `ecommerce-patterns.md`, issu de la revue Jacadi).
5. **Produire `05-review.md`** au format de `review-rubric.md`.
6. **Restituer** dans le chat, en 8 lignes au plus :
   - le score et le verdict de livraison ;
   - les 3 constats les plus graves ;
   - le nombre de constats par gravité ;
   - le lien vers le rapport.
7. **Proposer la suite**, sans l'exécuter sans accord :
   - corriger les constats dans Figma (mode system ou screens du skill `figma-design-agent`) ;
   - enchaîner sur `figma-to-code` si le seuil est atteint.

## Règles

- Ne modifier le fichier Figma qu'après l'accord explicite de l'utilisateur. Par défaut, travailler en
  lecture seule.
- Recalculer soi-même chaque contraste avec `scripts/palette.py` du skill `figma-design-agent`.
- Rattacher chaque constat d'accessibilité à son critère WCAG.
- Formuler les constats de façon factuelle et actionnable : node ID, constat, correction attendue.
