# Architecture : design-figma

## Principe

Reproduire une **équipe de design** plutôt qu'un assistant unique. Chaque rôle :

- travaille dans **son propre contexte** (un sous-agent), avec une seule responsabilité ;
- produit un **livrable écrit** que le rôle suivant lit ;
- ne modifie jamais le livrable d'un autre rôle.

Les frontières entre disciplines créent une friction utile. La recherche ne choisit pas les couleurs,
et le designer d'écrans n'invente pas de composants. Les fichiers intermédiaires rendent le travail
reprenable si la session s'interrompt.

Ce modèle s'inspire des « équipes design d'agents » présentées par UI Collective, du travail de MC Dean
(designpowers) et des retours d'expérience sur les agent teams. Ses adaptations :

- une revue **indépendante** ;
- un contrat de sortie aligné sur **figma-to-code** ;
- une accessibilité de **niveau WCAG 2.2 AA**.

## Pipeline

```mermaid
flowchart TD
    U([Pilote de projet]) -->|demande| L0[Lead · Phase 0<br/>Brief guidé · 7 tours<br/>00-brief.md]
    L0 --> R[UX Researcher<br/>01-ux-research.md]
    R --> C1{Checkpoint 1<br/>validation recherche}
    C1 -->|corrections| R
    C1 -->|OK| D1[DS Architect · temps 1<br/>2 ou 3 directions]
    D1 --> C2{Choix de la direction<br/>Direct : utilisateur<br/>Auto : Lead}
    C2 --> D2[DS Architect · temps 2<br/>variables, styles, composants<br/>02-design-system.md]
    D2 --> K[Kit design system<br/>tokens.css, Tailwind, types, fiches<br/>design-system/]
    K --> S[UI Designer<br/>écrans × 7 breakpoints, états, annotations, retina<br/>03-ui-screens.md]
    S --> M[Motion & Interaction<br/>interactions, prototype, animations<br/>03b-motion.md]
    M --> Q[Design QA indépendant<br/>05-review.md]
    Q -->|P0 / P1 a11y / score inférieur à 30<br/>2 boucles max| F[Corrections<br/>system ou screens]
    F --> Q
    Q -->|seuil atteint| H[Lead · Handoff<br/>04-handoff.md + page Handoff]
    H --> C3{Checkpoint final}
    C3 --> FTC([figma-to-code])
```

Les étapes D2, S, M et F **écrivent dans Figma**. Elles sont strictement séquentielles, parce que le
connecteur Figma n'accepte pas d'écritures parallèles.

## Rôles et skills

| Rôle | Skill (mode) | Lit | Écrit | Figma |
|---|---|---|---|---|
| Lead design | `design-team` + `design-brief` | tout | brief guidé, `design-state.md` (Brief), handoff | lecture |
| UX Researcher | `ux-research-agent` | brief | `01-ux-research.md` | — |
| Design System Architect | `figma-design-agent` (system) | brief, recherche, tokens du code | `02-design-system.md` | écriture |
| UI Designer | `figma-design-agent` (screens) | brief, recherche, design system | `03-ui-screens.md` | écriture |
| Motion & Interaction Designer | `figma-design-agent` (motion) | recherche, design system, écrans | `03b-motion.md` | écriture |
| Design QA | `figma-design-agent` (review) | tout | `05-review.md` | lecture |
| Revue autonome | `design-review` → mode review | fichier fourni | `05-review.md` | lecture |

Les sous-agents sont lancés par l'outil Agent (`general-purpose`) avec le prompt type
`skills/design-team/templates/subagent-prompt.md`. Si l'outil Agent n'est pas disponible, le Lead
joue les rôles l'un après l'autre en chargeant chaque skill : le résultat est le même, avec un peu
moins d'indépendance.

## État partagé : `design-state.md`

C'est la source de vérité du projet. Elle contient le brief, le fileKey et le sessionId Figma, l'état
des phases, le journal des décisions, les handoffs, les questions ouvertes et le **registre des node
IDs**. Les agents relisent les IDs dans ce registre et ne les devinent jamais.

Règles d'écriture :

- tout agent **lit** le fichier avant d'agir et **ajoute** ses entrées en fin de tâche ;
- seul le Lead modifie le Brief.

## Organisation du fichier Figma

| Page | Contenu |
|---|---|
| `Couverture` | cadre 1920 × 960 : logo, projet, version, statut ; vignette du fichier |
| `---` | séparateur natif |
| `Directions` | 2 ou 3 pistes graphiques (facultative) |
| `Fondations` | spécimens des couleurs, de la typographie, des espacements et du mouvement |
| `Composants · <Famille>` | une page par famille ; chaque composant seul dans une section à son nom (propriété `State`) |
| `Icônes` | section « Icônes » : composants `icon/<nom-lucide>` |
| `---` | séparateur natif |
| `Écrans` | une section `<Lettre> · <Parcours>` par parcours : `<Écran> / Mobile S | Mobile M | Mobile L | Tablet | Laptop | Laptop L | 4K`, `<Écran> / States / <breakpoint> / …`, frames `a11y-annotations-*` si besoin ; points de départ des prototypes |
| `Motifs` | assemblages réutilisables (facultative) |
| `---` | séparateur natif |
| `Prototype`, `Handoff`, `_Assets` | notes de prototype ; résumé de `04-handoff.md` ; visuels sources |

Navigation 100 % native (panneau Pages, sections repliables, panneau Assets), sans calque de navigation à
liens. Norme détaillée : `skills/figma-design-agent/references/file-structure.md` ; contrôle :
`scripts/audit-structure.js`.

Collections de variables :

| Collection | Contenu |
|---|---|
| `Primitives` | valeurs brutes, masquées |
| `Color` | Light, plus Dark si demandé |
| `Spacing` | échelle d'espacement |
| `Radius` | rayons |
| `Typography` | tailles, interlignes, graisses |
| `Motion` | durées et easing |

Chaque variable a un scope précis et une code syntax WEB `var(--…)`.

## Qualité : où sont les règles ?

| Sujet | Fichier |
|---|---|
| Standards visuels et UX (A à J) | `skills/figma-design-agent/references/quality-standards.md` |
| Accessibilité (WCAG 2.2 / RGAA) | `skills/figma-design-agent/references/accessibility.md` |
| Grille de revue et gravités | `skills/figma-design-agent/references/review-rubric.md` |
| Contrat de handoff | `skills/design-team/references/handoff-contract.md` |
| Référentiel e-commerce | `skills/design-team/references/ecommerce-playbook.md` |
| Motifs e-commerce dans Figma | `skills/design-team/references/ecommerce-patterns.md` |
| Breakpoints et retina | `skills/figma-design-agent/references/breakpoints-retina.md` |
| Interactions, prototype, animations | `skills/figma-design-agent/references/motion-prototyping.md` |
| Calcul des couleurs et contrastes | `skills/figma-design-agent/scripts/palette.py` |
| Audit structurel Figma | `skills/figma-design-agent/scripts/audit-handoff.js` |
| Audit de l'API des composants | `skills/figma-design-agent/scripts/audit-components.js` |
| Icônes Lucide (recherche, récupération, licence) | `skills/figma-design-agent/scripts/lucide.py` |
| Création des composants d'icônes dans Figma | `skills/figma-design-agent/scripts/import-lucide.js` |
| Kit design system (principes, fichiers, publication) | `skills/figma-design-agent/references/design-system-kit.md` |
| Export Figma et génération du kit | `skills/figma-design-agent/scripts/export-design-system.js`, `build-ds-kit.py` |

## Dépendances

| Dépendance | Statut | Usage |
|---|---|---|
| Connecteur Figma (MCP officiel) | **obligatoire** | `whoami`, `create_new_file`, `create_session`, `use_figma`, `get_metadata`, `get_screenshot`, `get_variable_defs`, `get_libraries`, `search_design_system`, `export_video` (contrôle des animations), `generate_image` (payant, sur accord) |
| Plugin Figma | recommandé | guides `figma-use`, `figma-generate-library`, `figma-generate-design`, `figma-create-new-file`. À défaut, lus comme ressources MCP |
| Plugin Design (Anthropic) | recommandé | `research-synthesis`, `design-critique`, `accessibility-review`, `ux-copy` |
| `design-taste-frontend` (taste-skill) | optionnel, recommandé | références « taste » : sections, photos, rédaction, mouvement ; règles adaptées dans `taste-rules.md` |
| `ui-ux-pro-max`, `impeccable` | optionnels | générateur de design system par secteur ; références de critique et d'audit |
| Python 3 | fourni par l'environnement | `palette.py` et `lucide.py` (bibliothèque standard uniquement) |
| npm (accès au registre) | recommandé | téléchargement de `lucide-static`. À défaut, plugin Figma « Lucide Icons » |

## Faire évoluer le plugin

- **Ajouter un rôle** (par exemple un Content Designer) : créer un skill, l'ajouter au tableau
  « Équipe » de `design-team`, définir son livrable et sa place dans le pipeline.
- **Durcir un standard** : modifier le fichier de référence concerné. Les trois modes de
  `figma-design-agent` le relisent à chaque exécution.
- **Changer les breakpoints par défaut** : `breakpoints-retina.md`, `handoff-contract.md` (point 1) et
  `CONFIG.breakpoints` dans `audit-handoff.js`. Garder l'alignement avec figma-to-code.
- Incrémenter `version` dans `.claude-plugin/plugin.json` et noter le changement dans `CHANGELOG.md`.

## Agents et workflows (0.10.0)

- **Orchestrateur** (`agents/design-lead.md`) : le Lead, lancé comme agent principal de la session
  (`claude --agent design-figma:design-lead`). Son outil Agent est restreint aux 5 agents de rôle. Un
  sous-agent ne pouvant pas lancer d'agents, il ne fonctionne pas comme sous-agent.
- **Agents** (`agents/*.md`) : un fichier par rôle de l'équipe (UX Researcher, Design System Architect,
  UI Designer, Motion & Interaction Designer, Design QA). Le Lead (skill `design-team`) les appelle avec
  l'outil Agent (`subagent_type: design-figma:<agent>`). Chaque agent précharge son skill de rôle, a son
  modèle (opus pour la conception et la revue, sonnet pour la recherche et le motion) et rend un résumé
  court au Lead.
- **Workflows** (`workflows/*.js`) : scripts pour l'outil Workflow, lancés seulement avec l'accord de
  l'utilisateur. `design-review.js` parallélise la relecture (lecture seule) ; `design-build.js` enchaîne
  construction, relecture et correction écran par écran, sans jamais deux écritures Figma simultanées.

```
Pilote ──► design-lead (agent principal, skill design-team) ──► design-ux-researcher ──► checkpoint 1
                     │            design-ds-architect  ──► checkpoint 2
                     ├── workflow design-build : [ui-designer → qa → corrections]×écran → motion-designer
                     └── workflow design-review : 5 × design-qa ∥ → contradicteurs → 05-review.md
```
