# Contrat de handoff « figma-to-code ready »

Le fichier Figma n'est pas livré tant que tous ces points ne sont pas vrais. Ils correspondent à ce que
le skill `figma-to-code` lit :

- les variables (`get_variable_defs`) ;
- les variantes d'état des instances ;
- les réglages d'export (le nom de calque devient le nom de fichier) ;
- un frame par breakpoint ;
- les annotations ;
- le contexte motion (`get_motion_context`) ;
- le kit design system généré depuis Figma (`design-system/`), qu'il lit en premier.

| # | Exigence | Comment vérifier |
|---|---|---|
| 1 | **7 breakpoints** par écran : `<Écran> / Mobile S` (320), `Mobile M` (375), `Mobile L` (425), `Tablet` (768), `Laptop` (1024), `Laptop L` (1440), `4K` (2560), ou les breakpoints du projet s'il en définit. Mobile M, Tablet, Laptop et Laptop L sont conçus ; Mobile S, Mobile L et 4K sont dérivés puis contrôlés. | audit : `breakpoints` ; `get_metadata` sur la page `Écrans` |
| 2 | **Auto-layout partout**. Le positionnement absolu est réservé aux superpositions nommées `overlay-*`. Aucun Group pour la mise en page (un Group ne sert qu'à assembler une icône ou une illustration). Les espacements passent par `gap` et `padding`, jamais par un rectangle ou un frame vide. Aucun calque masqué ou oublié : les anciennes versions vont sur une page `Archive`, hors du fichier livré ou après le séparateur final. | `scripts/audit-handoff.js` : `absoluteNotOverlay`, `noAutoLayout`, `groupsInLayout`, `possibleSpacers`, `hiddenLayers` |
| 3 | **Aucune valeur en dur** : remplissages, contours, espacements, rayons et typographies liés à des variables ou à des styles. Ombres en styles d'effet (`Elevation/*`) dont les valeurs sont liées à des variables ; superpositions en variables `z/*` ; breakpoints en variables `breakpoint/*`. Styles de texte appliqués sans surcharge (taille, police, interlignage, approche), avec un interlignage explicite (jamais « Auto »). | audit : `unboundFills`, `unboundSpacing`, `unboundRadius`, `unboundShadows`, `textWithoutStyle`, `textStyleOverrides`, `autoLineHeight` |
| 4 | **Code syntax WEB** sur chaque variable (`var(--color-bg-primary)`), avec les noms des tokens du code quand ils existent. | `get_variable_defs` et audit : `variablesWithoutCodeSyntax` |
| 5 | **Composants** : chaque élément interactif est une instance jamais détachée, avec `State` = Default / Hover / Focus / Pressed / Disabled, plus Loading pour les boutons asynchrones et Error / Filled / Read-only pour les champs. | pages `Composants · <Famille>` et `get_metadata` |
| 6 | **Icônes** : **Lucide** par défaut, en composants `icon/<nom-lucide>` (24×24, trait de 2, couleur liée à une variable), permutés par INSTANCE_SWAP, avec un export SVG. Mention de licence Lucide (ISC, plus MIT pour les icônes issues de Feather) sur la page `Handoff`. | audit : `assetsWithoutExport` ; noms `icon/*` dans `get_metadata` |
| 7 | **Retina** : écrans conçus en pixels logiques, jamais dupliqués en 2x. Logos et icônes en SVG. Photos en @1x, @2x, plus @3x si elles apparaissent sur mobile, avec une source au moins deux fois plus grande que l'affichage. Chaque frame d'écran et d'état exporté en PNG @2x (@1x pour le 4K). Nom de calque unique et en kebab-case. Aucune capture d'interface collée en image (bandeau, header, menu) : tout est construit avec de vrais textes, composants et icônes. | audit : `assetsWithoutExport`, `rasterWithoutRetina`, `lowResImages`, `screensWithoutExport`, `possibleUiScreenshots` (à confirmer sur capture) |
| 8 | **Calques nommés sémantiquement** (`header`, `hero`, `product-grid`…). Aucun `Frame 123`. | audit : `defaultNames` |
| 9 | **Vrai contenu** en français, issu de la recherche. Jamais de lorem ipsum. | audit : `loremIpsum` |
| 10 | **États dessinés** sur Mobile M et Laptop L : `<Écran> / States / <breakpoint> / Empty`, `Loading` et `Error`, plus `Focus-walkthrough` sur Laptop L. | audit : `breakpoints.states` ; `get_metadata` |
| 11 | **Accessibilité** : contrastes AA (texte 4,5:1, non-texte 3:1, texte sur image, mode sombre), variante Focus partout, cibles d'au moins 24 px (44 px sur tactile), Mobile S (320) sans perte, annotations sur Mobile M et Laptop L (titres, repères, ordre de focus, noms accessibles, textes alternatifs, régions live, modales). | `05-review.md`, `scripts/palette.py`, audit : `smallTargets`, `fixedHeightText` |
| 12 | **Prototype et motion** : composants interactifs reliés, parcours du périmètre navigables sur Laptop L et Mobile M, avec un point de départ nommé par parcours, une variante en mouvement réduit et les animations clés. Durées et easing issus des tokens `Motion`. Ni flash ni boucle sans pause. `03b-motion.md` complet. | `03b-motion.md`, lecture des réactions, `export_video` échantillonné |
| 13 | **Kit design system à jour** dans `design-system/` : `tokens.json`, `tokens.css`, `typography.css`, `tokens.dtcg.json`, plus les sorties du **profil** du brief (`scss/` BEM + ITCSS, standard Decade ; `tailwind.preset.js` et `*.variants.ts` ; ou `*.module.css`), `components.json` avec `naming` et `anatomy`, `components/index.d.ts`, fiches composants et `icons.json`. `sync-report.md` sans élément « À corriger » ni « Nommage non conforme » (`naming-conventions.md`). README et fiches sans TODO. Note d'usage sur chaque token sémantique. Adoption du design system d'au moins 95 % et aucune instance détachée. | `sync-report.md`, audit : `designSystemAdoption`, `possibleDetachedInstances` |
| 14 | **Page `Handoff`** dans Figma, qui reprend `04-handoff.md` : liens des 7 breakpoints, liens de prototype, tokens `Motion`, licence Lucide, **polices** (famille, graisses, licence web, qui fournit les fichiers) et version livrée. | capture de la page |
| 15 | **Structure native du fichier** (`file-structure.md`) : pages dans l'ordre avec séparateurs, une page `Composants · <Famille>` par famille et chaque composant seul dans une section à son nom, icônes sur `Icônes`, écrans dans une section `<Lettre> · <Parcours>`, couverture en tête, aucun calque de navigation à liens. | audit : `scripts/audit-structure.js` → `ok: true` |
| 16 | **Livraison versionnée** : à chaque livraison, une **version nommée** dans l'historique Figma (`v<kit> · <date> · <objet>`), créée par `figma.saveVersionHistoryAsync`. Un composant publié n'est **jamais renommé ni supprimé** sans être annoncé dans la section « Changements » de `04-handoff.md` : son nom est devenu un nom de composant et de props dans le code. | historique des versions ; section « Changements » de `04-handoff.md` |

Les points 2, 3, 4, 5, 7, 11 et 13 sont ceux qui coûtent le plus cher à rattraper en code. Ils ne se négocient
pas.
