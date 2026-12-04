# Grilles d’audit Figma

Deux scores sur 100 : **A — intégrabilité** (peut-on intégrer ce fichier ?) et **B — qualité UI/UX** (le design est-il bon pour l’utilisateur ?).

## Grille A — Intégrabilité

Note chaque critère : 0 = absent ou inutilisable, 1 = partiel, 2 = conforme.
Score = somme(note × poids) / 2. Poids total = 100 par grille.

| # | Critère | Poids | Bloquant | Conforme (2) si… | Contrôle outillé (`audit-figma.js`) |
| --- | --- | --- | --- | --- | --- |
| 1 | Tokens / styles | 15 | oui | couleurs, typos, espacements, rayons en variables nommées par rôle, avec le **code syntax WEB** renseigné (`var(--…)`) ; ombres en **styles d'effet** ; styles de texte appliqués **sans surcharge**, interlignage explicite (jamais « Auto ») ; pas de valeurs sauvages | `unboundFills`, `unboundTextFills`, `unboundSpacing`, `unboundRadius`, `unboundShadows`, `textWithoutStyle`, `textStyleOverrides`, `autoLineHeight`, `variablesWithoutCodeSyntax` |
| 2 | Composants | 15 | oui | éléments répétés en composants avec variantes (taille, type), propriétés nommées comme du code (`variant`, `size`, jamais `Property 1`), instances utilisées dans les écrans, aucune instance détachée | `possibleDetachedInstances`, `variantPropsNotCodeLike` |
| 3 | États | 10 | | survol, focus, actif, désactivé, erreur, chargement, vide pour boutons, champs, cartes, onglets ; pour un site marchand, **états e-commerce** : taille indisponible, stock limité, panier vide, code promo refusé, aucun résultat, chargement en squelettes | — (lecture des composants et des écrans) |
| 4 | Responsive | 15 | oui | un frame par breakpoint du projet (`decade.config.json`, dont **1024**) pour chaque gabarit, avec une règle au-delà du plus grand (largeur max du contenu) ; auto-layout partout, **aucun Group de mise en page**, **aucun spacer**, Hug / Fill / Fixed volontaires, position absolue réservée aux superpositions ; **même structure et mêmes noms** d'un breakpoint à l'autre ; règles de passage annotées ; texte en Auto width / Auto height | `missingBreakpoints`, `structureMismatch`, `noAutoLayout`, `groupsInLayout`, `possibleSpacers`, `absoluteToReview`, `fixedHeightText` |
| 5 | Accessibilité | 10 | | contraste ≥ 4,5:1 (3:1 grands textes et non-texte), zones cliquables ≥ 24 px et 44 px recommandés sur mobile, focus dessiné ; **annotations** : ordre des titres, ordre de focus, textes alternatifs, noms des boutons-icônes | `smallTargets`, `smallTouchTargets`, `annotations` ; contrastes : `scripts/contraste.mjs` |
| 6 | Nommage et structure | 10 | | pages, frames et calques nommés sémantiquement ; composants rangés ; pas de « Frame 123 » ; **aucun calque masqué ou oublié** (anciennes versions sur une page Archive) ; pages longues **découpées en sections** ; une page **Handoff** qui regroupe les liens par section | `defaultNames`, `hiddenLayers`, `longFramesNotSectioned`, `noHandoffPage` |
| 7 | Contenus | 5 | | textes réalistes, cas longs et vides (nom de produit sur 3 lignes, nombreuses tailles ou couleurs, prix barré, traductions), images aux bons formats | `loremIpsum` |
| 8 | Interactions | 10 | | couches, menus, filtres, carrousels, modales prototypés ou **annotés en Dev Mode** (sticky, ouverture, images dynamiques), animations avec durée, courbe et version « mouvement réduit », pause sur tout défilement automatique | `annotations`, `noAnnotations` |
| 9 | Assets | 5 | | logos et pictos exportables en SVG (icônes en composants aplatis), photos sources **au moins 2× la taille d'affichage**, **aucune capture d'interface collée en image**, licences web des polices | `lowResImages`, `possibleUiScreenshots` |
| 10 | Cohérence | 5 | | mêmes composants et espacements d'un écran à l'autre | — |

### Utiliser le contrôle outillé

- Un compteur à 0 sur toutes les catégories d'un critère est une **preuve** pour la note 2 (avec le rapport en annexe).
- Un écart détecté baisse la note : quelques cas isolés → 1 ; un usage généralisé → 0. Citer 2 ou 3 node IDs des `samples` comme preuve.
- Les catégories `possible…` et `…ToReview` sont des soupçons : les confirmer sur capture (`get_screenshot`) avant de noter.
- Chaque écart confirmé donne une ligne de `retours-agence.md` : `groupsInLayout`, `possibleSpacers`, `hiddenLayers`, `unbound*`, `variablesWithoutCodeSyntax`, `missingBreakpoints`, `structureMismatch` et `possibleUiScreenshots` confirmés sont **Majeurs** ; `textStyleOverrides`, `autoLineHeight`, `defaultNames` et `noHandoffPage` sont **Mineurs**.

## Grille B — Qualité UI/UX (règles impeccable + ui-ux-pro-max)

| # | Critère | Poids | Conforme (2) si… |
| --- | --- | --- | --- |
| 1 | Hiérarchie visuelle | 15 | un point d’entrée clair par écran, 3 niveaux de titre max, action principale évidente |
| 2 | Espacement et rythme | 15 | échelle d’espacement régulière, plus d’air entre sections qu’à l’intérieur |
| 3 | Lisibilité | 10 | tailles ≥ 16 px pour le texte courant, 45–75 caractères par ligne, interligne confortable |
| 4 | Contraste et couleur | 10 | contraste ≥ 4,5:1, l’accent réservé aux actions, pas de sens porté par la couleur seule |
| 5 | Parcours et ergonomie | 15 | étapes claires (tunnel, filtres, compte), peu de clics, retour arrière possible |
| 6 | Formulaires | 10 | labels visibles, aide et erreurs sous le champ, bons claviers mobiles |
| 7 | Mobile | 10 | cibles ≥ 44 px, contenus prioritaires en premier, pas de débordement |
| 8 | Retours et états | 10 | chargement, succès, erreur, vide prévus et compréhensibles |
| 9 | Cohérence du langage visuel | 5 | mêmes composants, icônes d’une seule famille, pas d’effet gratuit |

## Décision

| Score A | Score B | Décision | Suite |
| --- | --- | --- | --- |
| < seuilNoGo (60), ou un bloquant à 0 | — | **NO-GO** | retours agence, puis `/audit` à nouveau |
| ≥ seuilNoGo | ≥ seuilUx (75) | **GO fidèle** | Claude Design reproduit le Figma tel quel |
| ≥ seuilNoGo | < seuilUx | **GO avec affinage UX** | le pilote coche les corrections de `ux-corrections.md` ; Claude Design les applique avec impeccable + ui-ux-pro-max |

Entre 60 et 79 sur A : on démarre, les retours partent quand même à l’agence.
L’affinage garde l’identité de marque (logo, couleurs, polices, ton). Il corrige l’expérience, pas le style.

## Format des retours agence
`[Bloquant|Majeur|Mineur] Écran / composant — problème constaté — attendu.`
Exemple : `[Majeur] Fiche produit / bouton ajouter — pas d’état désactivé ni chargement — ajouter les variantes disabled et loading.`

## Sources et licences
Où sont les règles et sur quoi elles s’appuient : `REGLES-ET-SOURCES.md` à la racine du dépôt. Licences des projets cités : `THIRD-PARTY-NOTICES.md`.
- Grille A : critères maison et WCAG 2.2 ; grille B : règles d’impeccable et d’UI/UX Pro Max reformulées, WCAG 2.2 et heuristiques de Nielsen. Le détail critère par critère est dans `REGLES-ET-SOURCES.md`.
