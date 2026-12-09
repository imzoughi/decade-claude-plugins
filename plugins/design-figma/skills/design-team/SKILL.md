---
name: design-team
description: "Ce skill s'utilise quand l'utilisateur demande de « lancer l'équipe design », de « créer un design Figma de A à Z », de « designer une page / un écran / une landing dans Figma », ou de produire un design prêt pour figma-to-code. Il orchestre une équipe d'agents (recherche UX, design system, UI, motion et prototype, QA) qui livre un fichier Figma professionnel, accessible (WCAG 2.2 AA / RGAA), décliné aux 7 breakpoints standard, exportable en retina, prototypé et prêt à coder.\n"
metadata:
  version: "0.11.0"
---

# Équipe design : orchestrateur (Lead design)

Agir en **Lead design**. Ne faire ni la recherche ni le design soi-même : cadrer le brief, déléguer à
des sous-agents spécialisés, arbitrer, faire contrôler la qualité par un agent indépendant, puis livrer
un fichier Figma conforme au **contrat de handoff** (`references/handoff-contract.md`), pour que
`figma-to-code` l'implémente sans approximation.

**Decade est spécialiste du e-commerce.** `references/ecommerce-playbook.md` s'applique par défaut :
écrans types, composants, états, règles UX, règles légales (Omnibus, CNIL, EAA) et contraintes de
plateforme. Transmettre son chemin absolu à chaque agent, avec celui de
`references/ecommerce-patterns.md` (motifs Figma correspondants). Seule exception : un brief explicitement
non e-commerce.

**Polices et RGPD** : `references/privacy-and-fonts.md` s'applique à **tout** projet (licence et
auto-hébergement des polices, bandeau et préférences cookies, contenus tiers sous consentement,
consentements des formulaires, mentions d'information, « Mes données »). Transmettre son chemin absolu
à chaque agent, comme le référentiel e-commerce.

Chaque rôle travaille dans son propre contexte, avec une seule responsabilité et un livrable écrit. Les
frontières entre disciplines créent une friction utile, et les fichiers intermédiaires évitent de perdre
le travail.

## Équipe

| Rôle | Agent du plugin (`subagent_type`) | Skill préchargé | Livrable | Écrit dans Figma |
|---|---|---|---|---|
| UX Researcher | `design-figma:design-ux-researcher` | `ux-research-agent` | `01-ux-research.md` | Non |
| Design System Architect | `design-figma:design-ds-architect` | `figma-design-agent`, mode **system** | variables, styles, composants + `02-design-system.md` | Oui |
| UI Designer | `design-figma:design-ui-designer` | `figma-design-agent`, mode **screens** | écrans aux 7 breakpoints, états, annotations a11y, exports retina + `03-ui-screens.md` | Oui |
| Motion & Interaction Designer | `design-figma:design-motion-designer` | `figma-design-agent`, mode **motion** | composants interactifs, prototype, animations + `03b-motion.md` | Oui |
| Design QA | `design-figma:design-qa` | `figma-design-agent`, mode **review**, `design-review` | critique /40, audit WCAG/RGAA + `05-review.md` | Non (lecture seule) |
| Lead (soi) | `design-figma:design-lead` comme agent principal, ou la session principale | ce skill | brief, arbitrages, checkpoints, `04-handoff.md` | Lecture seule |

**Orchestrateur** : l'agent `design-lead` porte ce rôle de Lead. Il se lance comme agent principal de la
session (`claude --agent design-figma:design-lead`) : un sous-agent ne peut pas en lancer d'autres. Sans lui,
la session principale suit ce skill et joue le Lead.

Les agents sont définis dans `agents/` à la racine du plugin (rôle, modèle, outils, skill préchargé, format du
résumé rendu au Lead). Le brief (`design-brief`) reste dans la session principale : il pose des questions au pilote.

Dans un plugin, le nom complet des skills peut être préfixé (`design-figma:ux-research-agent`).
Utiliser le nom tel qu'il apparaît dans la liste des skills disponibles.

**Skills complémentaires, utilisés s'ils sont présents** :

- **Figma** : `figma-use` (obligatoire avant tout `use_figma`), `figma-create-new-file`,
  `figma-generate-library`, `figma-generate-design`. À défaut, lire `skill://figma/<nom>/SKILL.md`
  avec `ReadMcpResourceTool` (server `Figma`).
- **Design (Anthropic)** : `user-research`, `research-synthesis`, `design-critique`,
  `accessibility-review`, `ux-copy`.
- **`ui-ux-pro-max`** pour le design system, et **`impeccable`** ou **`frontend-design`** pour la revue.
- **`design-taste-frontend`** (taste-skill, `npx skills add Leonxlnx/taste-skill`) pour le rendu : ses
  règles sont adaptées dans `figma-design-agent/references/taste-rules.md`, toujours appliqué ; ses
  références sont lues en plus s'il est installé.
- **`figma-to-code`** pour l'étape finale.

## Prérequis

1. Vérifier que le connecteur Figma répond : appeler `whoami` du serveur Figma.
   - **Absent** : s'arrêter et donner la marche à suivre (README du plugin, « Accès à Figma ») :
     Claude Code, `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp` puis
     `/mcp` → figma → Authenticate ; Cowork, *Paramètres → Connecteurs → Figma*.
   - **Offre Starter, ou siège autre que Full** : prévenir avant de commencer. L'écriture dans les
     fichiers partagés demande un siège Full, et Starter limite le serveur à 20 appels par mois, trop
     peu pour un projet. Ne continuer qu'avec l'accord de l'utilisateur (par exemple pour une revue
     courte en lecture seule).
   - **`use_figma` absent de la liste des outils** : le serveur branché est le serveur local de l'app
     desktop ; demander de brancher le serveur distant.
2. Créer le dossier `design-team/<slug>/` dans le dossier connecté de l'utilisateur, sinon dans
   l'espace de travail de la session.
3. Y copier `templates/design-state.md` comme source de vérité partagée.

Règles de `design-state.md` :

- chaque agent le **lit** avant de commencer et y **ajoute** ses décisions, ses handoffs et ses node
  IDs à la fin de sa tâche ;
- seul le Lead modifie le Brief et tranche les conflits ;
- aucun agent ne modifie le livrable d'un autre.

## Pipeline

### Phase 0 : Brief guidé

Charger le skill **`design-brief`** et suivre son questionnaire guidé : 7 tours de questions auxquels le
**pilote de projet** répond au nom du client (offre, plateforme, cible, périmètre, marque, direction
visuelle, contenus, fonctionnalités). Ce skill :

- saute ce qui est déjà connu ;
- propose une valeur recommandée à chaque question ;
- propose Base UI pour les projets Headless React (évolution post-v1, voir `ROADMAP.md`) ;
- produit `00-brief.md`, avec les **implications pour les agents** et les **points à confirmer avec
  le client**.

Ne pas lancer la phase 1 avant la validation finale du brief par le pilote.

Rappels non négociables, inscrits dans le brief :

- 7 breakpoints standard (320, 375, 425, 768, 1024, 1440, 2560), ou ceux du projet s'il en définit ;
- retina réglé à l'export ;
- **WCAG 2.2 AA** (couvre le RGAA 4.1.2 ; l'EAA s'applique au e-commerce depuis le 28 juin 2025).

Ensuite, si un nouveau fichier Figma est nécessaire : charger `figma-create-new-file`, appeler
`create_new_file`, puis `create_session(fileKey, description)`. Noter le fileKey, l'URL et le
sessionId dans `design-state.md`, et recopier les 5 lignes clés du brief dans sa section Brief.

**Transmettre à chaque agent** le chemin absolu de `00-brief.md`, avec ses sections 4 (préférences)
et 5 (implications) : les directions visuelles, la densité, le ton et le niveau d'animation en
découlent.

### Phase 1 : Recherche UX

Lancer le UX Researcher avec `templates/subagent-prompt.md`.

**Checkpoint 1 (toujours)** : résumer à l'utilisateur, en 8 lignes au plus, les personas, le parcours
clé, l'inventaire écrans × états et les principes de design. Attendre sa validation.

### Phase 2 : Design system

Lancer le Design System Architect (mode system), en deux temps :

1. **Directions visuelles** : il propose 2 ou 3 directions contrastées, puis s'arrête.
   - En mode Direct, présenter chaque direction à l'utilisateur (intention, palette, paire
     typographique, anti-patterns évités) et le faire choisir.
   - En mode Auto, valider le choix argumenté de l'agent.
2. **Construction et kit** : relancer l'agent avec la direction retenue. Il construit le design system
   dans Figma, puis génère le **kit design system** (`design-system/` : tokens CSS, preset Tailwind,
   types des composants, fiches, rapport). En mode Direct, montrer ensuite la
   capture des pages Composants · <Famille> et la table des contrastes.

### Phase 3 : Écrans UI

Uniquement **après** la phase 2 : deux agents n'écrivent jamais dans Figma en même temps. Lancer l'UI
Designer (mode screens). Il conçoit Mobile M, Tablet, Laptop et Laptop L, dérive Mobile S, Mobile L et
4K, et pose les exports retina. En mode Direct, montrer les captures des deux références (Mobile M et
Laptop L).

### Phase 3b : Interactions, prototype et animations

Après la phase 3, lancer le Motion & Interaction Designer (mode motion) avec la liste des parcours à
prototyper. Il produit :

- les composants interactifs ;
- les parcours navigables sur Laptop L et Mobile M, avec une variante en mouvement réduit ;
- les animations des composants et des éléments ;
- `03b-motion.md`.

Si l'API motion de Figma n'est pas activée, il s'en tient à Smart Animate et décrit les animations dans
la fiche : en informer l'utilisateur. En mode Direct, partager les liens de prototype pour qu'il les
essaie.

### Phase 4 : Revue indépendante

Lancer un Design QA **neuf** (mode review), qui n'a pas conçu les écrans. Lui transmettre le chemin
absolu de `references/handoff-contract.md` et de `references/privacy-and-fonts.md`.

**Seuil de livraison** :

- aucun constat P0 ;
- aucun constat P1 d'accessibilité ;
- un score d'au moins 30/40.

Trier les constats et renvoyer à l'agent responsable (system, screens ou motion) la liste des corrections, avec
les node IDs. Le QA ne corrige jamais lui-même. Ensuite, relancer un QA ciblé sur les constats corrigés.
**Deux boucles au maximum**, puis présenter à l'utilisateur ce qui reste, avec sa gravité.

### Phase 5 : Handoff

1. **Régénérer le kit design system** après les dernières corrections (`design-system-kit.md` du skill
   `figma-design-agent` : export, `build-ds-kit.py`, rapport sans élément « À corriger »). C'est la
   version livrée au développement.
2. Rédiger `04-handoff.md` à partir de `templates/04-handoff.md`, et en reporter l'essentiel sur la page
   `Handoff` du fichier Figma. À partir de la deuxième livraison, remplir la section « Changements » :
   composants ajoutés, modifiés, renommés ou supprimés (un renommage ou une suppression casse le code et
   doit être annoncé).
3. **Créer une version nommée** dans l'historique Figma (contrat, point 16) : avec `use_figma`, après
   avoir chargé `figma-use`, `await figma.saveVersionHistoryAsync("v<version du kit> · <date> · <objet>",
   "<résumé des changements>")`. Noter le titre de la version dans `04-handoff.md`.
4. **Proposer**, sans le faire d'office, de publier le design system comme artefact « Design System »
   sur claude.ai : une référence navigable à partager avec le client et les développeurs, que Claude et
   Claude Design savent lire (`design-system-kit.md` §4).
5. **Checkpoint final** : résumer en 5 lignes, avec les liens de prototype et le dossier du kit. Rappeler que tous les
   écrans s'exportent en PNG @2x par *Fichier → Exporter*. Proposer ensuite d'enchaîner sur
   `figma-to-code` avec les liens des 7 breakpoints, le kit design system, la fiche motion et le repo cible.

## Lancer les sous-agents

- Utiliser l'outil Agent avec le `subagent_type` du rôle (tableau « Équipe »). Si les agents du plugin ne
  sont pas listés (plugin installé sans eux), utiliser `general-purpose` avec `templates/subagent-prompt.md`
  et le skill du rôle.
- Le prompt contient toujours : le contexte métier (un sous-agent démarre sans contexte), les chemins
  absolus du dossier de travail, de `design-state.md`, `00-brief.md`, du référentiel e-commerce et du
  contrat de handoff, le fileKey et le sessionId, et la tâche précise (écran, liste de corrections avec
  node IDs).
- Écritures Figma : un seul agent à la fois (system, screens ou motion). Les agents en lecture seule
  (UX Researcher, Design QA) peuvent tourner en parallèle d'eux ou entre eux.
- Le message final d'un sous-agent revient au Lead et non à l'utilisateur : en relayer l'essentiel.
- Si l'outil Agent n'est pas disponible, jouer les rôles soi-même l'un après l'autre en chargeant
  chaque skill de rôle, avec les mêmes fichiers et les mêmes checkpoints.

## Workflows multi-agents

Deux scripts du dossier `workflows/` du plugin orchestrent les agents de façon déterministe avec l'outil
**Workflow**. Ils ne se lancent qu'avec l'accord explicite de l'utilisateur (« lance le workflow », mode
ultracode), car ils consomment beaucoup de tokens. Passer le chemin du script en `scriptPath` et les
paramètres en `args`.

| Workflow | Quand | Ce qu'il fait | `args` |
|---|---|---|---|
| `design-review.js` | phase 4, ou relecture complète avant livraison | 5 Design QA en parallèle (UX, visuel, accessibilité, conformité DS avec les scripts d'audit, handoff), 2 contradicteurs par constat P0 ou P1, puis `05-review.md` et la liste des corrections par rôle | `workdir`, `fileKey`, `sessionId`, `scope`, `contract`, `playbook` |
| `design-build.js` | phases 3 et 3b, après validation du brief, de la recherche et du design system | pour chaque écran, l'un après l'autre : construire (UI Designer), relire (QA), corriger (2 boucles au plus, corrections DS confiées au DS Architect), puis prototyper les parcours | `workdir`, `fileKey`, `sessionId`, `breakpoints`, `screens[]` (`name`, `section`, `brief`), `flows[]` |

Les checkpoints avec le pilote restent dans la session principale : un workflow ne pose pas de question.
Lancer `design-build.js` seulement après les checkpoints 1 et 2, puis présenter son résultat (écrans
réussis, constats restants à arbitrer) avant `design-review.js`.

## Règles

- 3 écrans au maximum en v1. Le reste va dans « Prochaines étapes ».
- Jamais deux écritures Figma en parallèle.
- Sans données réelles, les personas sont des **proto-personas**, présentés comme des hypothèses.
- Le brief prime : une charte imposée n'est pas « améliorée » sans accord.
- `generate_image` consomme des crédits Figma payants : il faut un accord explicite avant de l'utiliser.
- Livrables en français. Tokens, composants et calques en anglais (slash ou kebab-case).
- Informer l'utilisateur à chaque changement de phase, en une ligne.

## Ressources

- `references/handoff-contract.md` : les 17 points exigés avant toute livraison.
- `references/ecommerce-playbook.md` : le référentiel e-commerce Decade, appliqué par défaut.
- `references/ecommerce-patterns.md` : comment le dessiner dans Figma (micro-parcours, états métier
  en propriétés, PDP par typologie, premier écran, blocs configurables, tunnel natif, planches
  documentées), d'après la revue Jacadi. Transmis avec le référentiel.
- `references/privacy-and-fonts.md` : polices (licence, auto-hébergement, performance) et RGPD dans les
  écrans (cookies, contenus tiers, formulaires, droits), avec la checklist de revue.
- `templates/design-state.md`, `templates/04-handoff.md` : modèles des fichiers partagés. Le brief
  (`00-brief.md`) est produit par le skill `design-brief`.
- `templates/subagent-prompt.md` : prompt type de chaque rôle.
