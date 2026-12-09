---
name: figma-design-agent
description: "Ce skill s'utilise quand le skill design-team lance le Design System Architect (mode system), l'UI Designer (mode screens), le Motion & Interaction Designer (mode motion) ou le Design QA (mode review), ou quand l'utilisateur demande de « créer le design system dans Figma », de « construire les écrans dans Figma », de « faire le prototype / les animations » ou d'« auditer un design Figma ». Il produit dans Figma des tokens, des composants, des écrans aux 7 breakpoints standard, des exports retina et un prototype animé, accessibles (WCAG 2.2 AA / RGAA) et prêts pour figma-to-code.\n"
metadata:
  version: "0.12.0"
---

# Figma Design Agent

Quatre modes, chacun correspondant à un agent distinct de l'équipe :

- **system** : Design System Architect. Direction visuelle, variables, styles et composants.
- **screens** : UI Designer. Écrans aux 7 breakpoints, états, annotations d'accessibilité et exports
  retina.
- **motion** : Motion & Interaction Designer. Composants interactifs, prototype navigable, animations
  et fiche motion.
- **review** : Design QA. Critique notée et audit, en lecture seule. Ne jamais relire son propre travail.

Double objectif : une interface **de niveau professionnel** (et non l'esthétique « IA générique »), et
**implémentable sans approximation** par `figma-to-code`.

## Références à charger

| Fichier | Modes | Contenu |
|---|---|---|
| `references/quality-standards.md` | tous | standards A à J : direction, marqueurs « IA générique », typo, couleur OKLCH, espace, détails, états, navigation, mouvement, rédaction |
| `references/accessibility.md` | tous | WCAG 2.2 AA / RGAA : perceptible, utilisable, compréhensible, annotations |
| `references/breakpoints-retina.md` | screens, motion, review | les 7 breakpoints (320 à 2560), frames conçus et dérivés, correspondance Tailwind, règles d'export retina |
| `references/motion-prototyping.md` | motion, review | composants interactifs, parcours, transitions, animations par images clés, mouvement réduit, fiche motion |
| `references/review-rubric.md` | review | notation sur 40, gravités P0 à P3, format de `05-review.md` |
| `scripts/palette.py` | system, review | gammes OKLCH, neutres teintés, contrastes WCAG |
| `scripts/audit-handoff.js` | screens, review | audit structurel en lecture seule à passer à `use_figma` |
| `references/file-structure.md` | tous | **norme** de structure et de navigation native du fichier : ordre des pages et séparateurs, une page par famille de composants, une section par composant, écrans en sections par parcours, couverture, aucun calque de navigation à liens |
| `scripts/audit-structure.js` | system, screens, review | contrôle en lecture seule de cette structure (`ok: true` attendu) |
| `scripts/audit-components.js` | system, review | contrôle en lecture seule de l'API des composants : propriétés génériques, collisions, doublons par appareil, état Focus manquant, descriptions (fichier du pipeline ou hors pipeline avec `pageId`) |
| `ecommerce-patterns.md` (skill `design-team`) | system, screens, review | motifs e-commerce : micro-parcours, états métier en propriétés, PDP par typologie, premier écran, blocs configurables, tunnel natif, planches documentées |
| `scripts/lucide.py` | system, screens | recherche et récupération des icônes Lucide (npm `lucide-static`), mention de licence |
| `scripts/import-lucide.js` | system | création des composants `icon/<nom>` dans Figma à passer à `use_figma` |
| `references/naming-conventions.md` | system, screens, review | convention de nommage Decade : tokens `famille/rôle/variante/état`, composants, propriétés, calques d'anatomie, correspondance BEM + ITCSS, Tailwind et CSS Modules |
| `references/taste-rules.md` | system, screens, motion, review | règles « taste » (d'après taste-skill, MIT) : nature de l'activité, une section par écran, produit en grand, rédaction sans tics de modèle, survols et moments, arbitrage avec les standards Decade |
| `references/design-system-kit.md` | system, review | kit design system pour le code : principes inspirés de Claude Design, fichiers, génération, publication claude.ai, usage par figma-to-code |
| `scripts/export-design-system.js` | system | export en lecture seule des variables, styles et composants, à passer à `use_figma` |
| `scripts/build-ds-kit.py` | system, Lead | génère tokens.json, tokens.css, typography.css, DTCG, components.json, index.d.ts, fiches composants et rapport ; selon le profil (`--profile`), squelettes BEM + ITCSS, Tailwind (preset et cva) ou CSS Modules ; contrôle du nommage |

Lire `quality-standards.md`, `accessibility.md`, `naming-conventions.md` et `taste-rules.md` **avant**
la première écriture dans Figma.

## Prérequis communs

1. **Charger `figma-use`** avant tout `use_figma`, puis `figma-generate-library` (mode system),
   `figma-generate-design` (mode screens) ou `figma-use-motion` (mode motion). À défaut, lire `skill://figma/<nom>/SKILL.md` avec
   `ReadMcpResourceTool` (server `Figma`). Passer `skillNames` à `use_figma`, avec le préfixe
   `resource:` si le skill a été lu comme ressource MCP.
2. **Lire** `design-state.md`, `00-brief.md` (sections 4 et 5 surtout), `01-ux-research.md`, puis `02-design-system.md` et
   `03-ui-screens.md` s'ils existent.
3. **Session** : réutiliser le `sessionId` du Lead. Sinon, appeler `create_session(fileKey,
   description)` et passer le sessionId à chaque appel d'outil Figma.
4. **Séquentiel** : un seul `use_figma` à la fois. Ne jamais deviner un node ID : le relire dans les
   retours d'appel ou dans le registre de `design-state.md`, où chaque ID retourné est consigné.
5. **Skills optionnels**, s'ils sont présents :
   - `ui-ux-pro-max` (générateur `--design-system` avec le type de produit) : son résultat est une
     proposition à adapter, jamais à recopier ;
   - `impeccable` ou `frontend-design` : critique et audit, en mode review ;
   - `design-taste-frontend` (taste-skill) : lire ses références au moment indiqué dans
     `references/taste-rules.md` §6, sans lancer ses scripts (ils contrôlent du HTML, pas Figma).

## Mode system : Design System Architect

1. **Découverte**
   - Lire l'inventaire des composants (§7 de la recherche) et le type de produit.
   - Si un repo est cité, lire ses tokens (Tailwind config, `globals.css`, `tokens.ts`) : les variables
     Figma reprendront ces noms. En cas de conflit entre le code et la charte, remonter au Lead.
   - Appeler `get_libraries`, puis `search_design_system`, et appliquer la matrice réutiliser /
     encapsuler / reconstruire de `figma-generate-library`.
   - Inventorier le fichier avec un `use_figma` en lecture seule.
2. **Directions visuelles** : partir des sections 4 (préférences) et 5 (implications) de `00-brief.md`,
   et de `answers-to-design.md` (skill `design-brief`) : personnalité, densité, formes, typographie,
   couleur, ton. Préparer **2 ou 3 directions** contrastées, conformes aux standards A à F. Au moins
   une direction est fidèle à la personnalité dominante, une autre la pousse plus loin. Les rayons, la
   densité et les tokens `Motion` suivent les valeurs du brief.
   Pour chacune : une phrase d'intention, le style, une palette OKLCH (générée avec `scripts/palette.py`),
   la paire typographique, les rayons et l'élévation, les anti-patterns du secteur. En mode Direct, ou
   si le Lead le demande, **s'arrêter ici**. En mode Auto, retenir la direction qui sert le mieux les
   principes de la recherche et justifier ce choix.
3. **Contrastes avant construction** : `python3 scripts/palette.py check <paires.json>`. Couvrir le
   texte, les éléments non textuels et le mode sombre. Corriger la palette jusqu'au niveau AA.
4. **Construction** (ordre imposé, voir `figma-generate-library`) :
   - **Structure native du fichier** (norme, `references/file-structure.md`) : `Couverture`, séparateur,
     `Directions`, `Fondations`, une page `Composants · <Famille>` par famille, `Icônes`, séparateur,
     `Écrans`, `Motifs`, séparateur, `Prototype`, `Handoff`, `_Assets`. Chaque composant est seul dans
     une section à son nom, sur la page de sa famille. Aucun calque de navigation à liens.
   - Collections : `Primitives` (scopes `[]`), `Color` (mode Light, plus Dark si demandé), `Spacing`,
     `Radius`, `Typography`, `Motion`. Chaque variable a :
     - un nom conforme à `naming-conventions.md` (`famille/rôle/variante/état`, en anglais et en
       minuscules, jamais de teinte ni de valeur au niveau sémantique) ;
     - un scope précis, jamais `ALL_SCOPES` ;
     - une code syntax WEB `var(--<nom-code>)` ;
     - pour les variables sémantiques, un alias vers une primitive ;
     - une **note d'usage** dans sa description (où et sur quoi l'utiliser), qui cite les fonds entre
       backticks (« Texte courant sur `color-bg-default` ») ; pour les primitives, la valeur OKLCH ;
     - pour une couleur de remplissage qui porte du texte, son token `on-…` (par exemple
       `color-action-primary` et `color-on-action-primary`).

     Les durées de la collection `Motion` sont des variables **TIMING**, ses courbes des variables
     **EASING** (voir `figma-use`, variable-patterns). Figma refuse les scopes sur ces deux types : ne
     pas les définir (les scripts du plugin n'en tiennent pas compte).
   - Styles de texte (`Display`, `Heading/H1…H4`, `Body/L|M|S`, `Label`, `Caption`) et styles d'effet
     (`Elevation/sm|md|lg`, `Focus/ring`).
   - **Icônes Lucide** (§F des standards) : construire la liste des icônes nécessaires à partir de
     l'inventaire, puis :
     1. trouver les noms avec `python3 scripts/lucide.py search <mots-clés anglais>` ;
     2. créer le lot avec `python3 scripts/lucide.py bundle <noms> --out icons.json` ;
     3. passer `scripts/import-lucide.js`, avec ce JSON, à `use_figma` (30 icônes au maximum par
        appel), une fois la variable `color/icon/default` créée.

     Si npm est indisponible, utiliser le plugin Figma officiel « Lucide Icons », ou demander à
     l'utilisateur d'importer les icônes, puis renommer les composants en `icon/<nom>`. Reporter la
     mention de `python3 scripts/lucide.py license` sur la page `Handoff`. Les icônes vont sur la page
     `Icônes` (le script crée la page et sa section si besoin).
   - Composants de l'inventaire v1 seulement, dans l'ordre des dépendances. Pour chacun :
     - auto-layout, variables liées, tous les états du §G ;
     - icônes en composants exportés en SVG, permutées par INSTANCE_SWAP ;
     - 30 variantes au maximum ;
     - cibles conformes au §Utilisable ;
     - une `description` qui précise l'usage et les points d'accessibilité. Figma renvoie les
       descriptions échappées en HTML (`d&#39;achat`) : ne jamais faire `description += …`, toujours
       réécrire le texte complet ;
     - pour une carte à image (ProductCard) : cadre `media` en auto-layout avec `lockAspectRatio()`
       et image en FILL dans les deux sens, pour que chaque instance garde le ratio à toute largeur
       (la position d'un calque dans une instance ne peut pas être surchargée) ;
     - avant `figma.combineAsVariants`, se placer sur la page de la famille
       (`setCurrentPageAsync`), sinon Figma refuse le regroupement ; puis ranger le jeu dans une
       section à son nom (`file-structure.md` §2) ;
     - des propriétés nommées comme les futures props (`Variant`, `Size`, `State`, `Label`, `Icon`),
       avec des options en mots simples (`Primary`, `M`, `Disabled`) ;
     - des **calques internes nommés en kebab-case** (`label`, `icon`, `price`, `price-reference`),
       uniques dans le composant, sans `Frame N` : c'est l'anatomie qui devient les éléments BEM, les
       classes de module ou les slots Tailwind.
5. **Validation** : vérifier les comptes, les liaisons et les styles appliqués, puis faire une capture
   de chaque page `Composants · <Famille>`, lancer `scripts/audit-structure.js` (`ok: true` attendu)
   et `scripts/audit-components.js` sur chaque page de famille (aucun constat P0 ou P1), et corriger.
   Poser en tête de chaque page `Fondations` et `Composants · <Famille>` une instance de `Doc / Header`,
   et documenter typographie et couleurs avec `Doc / Swatch` (`file-structure.md` §2b).
6. **Kit design system** (`references/design-system-kit.md`) :
   - exporter avec `scripts/export-design-system.js`, puis générer avec `scripts/build-ds-kit.py` dans
     `design-team/<projet>/design-system/`, avec le profil fixé par le brief (`--profile bem-itcss`, standard Decade, ou
     `tailwind`, `css-modules`, `css`) ;
   - corriger dans Figma tout ce que `sync-report.md` liste sous « À corriger » et « Nommage non
     conforme », jusqu'à ce que ces sections soient vides ;
   - rédiger le `README.md` (règles d'usage qui nomment les tokens) et la partie humaine de chaque
     fiche composant.
7. **Livrable `02-design-system.md`** :
   - directions proposées, direction retenue et raisons ;
   - anti-patterns du secteur ;
   - tokens : variable, valeur ou alias, OKLCH, code syntax, scope ;
   - styles ;
   - composants : set ID, propriétés, états, notes d'accessibilité ;
   - table des contrastes ;
   - écarts et questions.

## Mode screens : UI Designer

1. **Préparation** : reprendre l'inventaire par écran (§6 de la recherche) et ses exigences
   d'accessibilité, puis lire `references/breakpoints-retina.md`. Ne créer **aucun** style local. Si un
   composant manque, le demander au Lead.
2. **Construction** (suivre `figma-generate-design`, section par section) :
   1. Sur la page `Écrans`, dans la section du parcours (`<Lettre> · <Parcours>`, voir
      `file-structure.md` §3), prévoir les 7 frames de chaque écran : `<Écran> / Mobile S` (320),
      `Mobile M` (375), `Mobile L` (425), `Tablet` (768), `Laptop` (1024), `Laptop L` (1440) et `4K`
      (2560). Si le projet définit ses propres breakpoints, utiliser ceux du projet.
   2. Construire d'abord la **référence de l'appareil dominant** (Mobile M ou Laptop L), puis l'autre
      référence. Chaque section est un frame en auto-layout au nom sémantique (`skip-link`, `header`,
      `hero`, `product-grid`, `footer`…).
   3. N'utiliser que des instances du système, jamais détachées. Toutes les valeurs passent par des
      variables. Le positionnement absolu est réservé aux `overlay-*`.
   4. Utiliser le vrai texte de la recherche.
   5. **Images** :
      - en priorité, les assets fournis par l'utilisateur ;
      - sinon `generate_image`, uniquement avec un accord explicite, car il **consomme des crédits
        Figma** ;
      - sinon un frame `img-<nom>` marqué « à fournir ».
   6. Poser les **réglages d'export retina** (`breakpoints-retina.md`) :
      - SVG pour les logos et icônes ;
      - photos en @1x et @2x, plus @3x si elles apparaissent sur mobile, avec une source au moins deux
        fois plus grande que l'affichage ;
      - un PNG @2x sur chaque frame d'écran et d'état (@1x pour le 4K).

      Les noms de calque sont uniques et en kebab-case.
   7. Concevoir Tablet et Laptop en adaptant la mise en page (grille, ordre, navigation), sans changer
      les composants. Dériver ensuite Mobile S et Mobile L de Mobile M, et 4K de Laptop L : dupliquer,
      redimensionner, contrôler, corriger.
   8. Dessiner les **états** sur les deux références (Mobile M et Laptop L) :
      `<Écran> / States / <breakpoint> / Empty | Loading | Error`. Ajouter
      `<Écran> / States / Laptop L / Focus-walkthrough`. Pour un projet marchand, ajouter le premier
      écran (`Above-the-fold`) et chaque superposition (`Quick-add`, `Added-to-cart`, `Size-guide`,
      `Sticky-ATC`…) dans des frames à hauteur de viewport (`breakpoints-retina.md`), rangés en
      micro-parcours (`file-structure.md` §3, `ecommerce-patterns.md` §1).
   9. Poser les **annotations d'accessibilité** sur les deux références (`references/accessibility.md`
      §Annotations).
3. **Vérification** :
   - captures des 7 frames de chaque écran : Mobile S sert de test de reflow à 320 px, et le 4K
     contrôle le conteneur maximal ;
   - `scripts/audit-handoff.js` passé à `use_figma` : breakpoints, exports retina, résolution des images ;
   - `scripts/audit-structure.js` passé à `use_figma` : écrans rangés dans la section de leur parcours ;
   - correction, puis une seule nouvelle capture.
4. **Livrable `03-ui-screens.md`** :
   - par écran : les 7 breakpoints, avec node ID et lien (`https://www.figma.com/design/<fileKey>/?node-id=<id>`,
     avec `-` à la place de `:` dans le node-id) ;
   - sections et composants utilisés ;
   - états dessinés ;
   - assets : formats et densités d'export, résolution source, statut ;
   - résumé des annotations ;
   - écarts par rapport à la recherche.

## Mode motion : Motion & Interaction Designer

Intervient **après** le mode screens et avant la revue. Il écrit dans Figma, donc jamais en parallèle
d'un autre agent. Suivre `references/motion-prototyping.md` :

1. **Composants interactifs** : réactions de survol, d'appui et de clic sur les variantes `State`, en
   Smart Animate avec les tokens `Motion`. Le **niveau d'animation** (sobre, modéré ou expressif) est
   celui du brief, et décide de ce qui est animé.
2. **Prototype navigable** : chaque parcours du périmètre, sur Laptop L et Mobile M, avec ses overlays
   (modale, tiroir, toast), ses points de départ nommés et une variante en mouvement réduit.
3. **Animations des composants et des éléments** : par images clés (`figma-use-motion`) si l'API
   motion est activée. Sinon, s'arrêter au premier refus et décrire les animations dans la fiche.
4. **Vérification** :
   - relecture des réactions : aucune destination manquante ;
   - au plus 1 ou 2 `export_video` échantillonnés pour les animations par images clés.
5. **Livrable `03b-motion.md`** : liens de prototype, interactions, transitions, animations et
   alternatives en mouvement réduit, au format de la référence.

## Mode review : Design QA

Suivre `references/review-rubric.md`. Travailler en lecture seule, à partir des captures, de
`get_metadata`, de `get_variable_defs`, de `scripts/audit-handoff.js`, de `scripts/audit-structure.js`,
de `scripts/audit-components.js`
et de `scripts/palette.py`.
Vérifier le contrat de handoff à partir du chemin transmis par le Lead (`handoff-contract.md` du skill
`design-team`). Vérifier aussi le kit design system : `sync-report.md` sans élément « À corriger » ni
« Nommage non conforme » (`naming-conventions.md` §4),
README et fiches sans TODO, adoption du design system et instances détachées (audit). Produire
`05-review.md`. Ne rien corriger soi-même.

## Fin de tâche (tous les modes)

1. Mettre à jour `design-state.md` : décisions, handoff, node IDs, questions ouvertes.
2. Terminer par un résumé de 10 lignes au plus : ce qui a été créé ou évalué (avec les comptes ou le
   score), les IDs clés, les écarts et les questions.

## Anti-patterns de process

- Écrire dans Figma en parallèle d'un autre agent, ou sans avoir chargé `figma-use`.
- Inventer des composants hors de l'inventaire, ou créer des styles locaux en mode screens.
- Laisser une valeur en dur, un `Frame 123`, une instance détachée ou un asset sans export.
- Ne dessiner que le chemin idéal, ou livrer sans annotations d'accessibilité.
- Dupliquer les écrans « en 2x » pour le retina : la densité se règle à l'export, pas dans la mise en
  page.
- Animer sans alternative en mouvement réduit, ou utiliser des durées hors des tokens `Motion`.
- Corriger ses propres constats en mode review.
