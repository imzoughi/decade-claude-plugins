# Breakpoints et retina

## Les 7 breakpoints standard

Ce sont les préréglages standard retenus par Decade, alignés sur le plugin figma-to-code. Si le projet
définit déjà ses propres breakpoints dans le code, ce sont ceux du projet qui s'appliquent : le
signaler au Lead.

| Préréglage | Largeur | Nom du frame | Statut | Mise en page |
|---|---|---|---|---|
| Mobile S | 320 px | `<Écran> / Mobile S` | dérivé de Mobile M | mobile |
| **Mobile M** | **375 px** | `<Écran> / Mobile M` | **référence mobile** (conçu) | mobile |
| Mobile L | 425 px | `<Écran> / Mobile L` | dérivé de Mobile M | mobile |
| Tablet | 768 px | `<Écran> / Tablet` | conçu | tablette |
| Laptop | 1024 px | `<Écran> / Laptop` | conçu | desktop compact |
| **Laptop L** | **1440 px** | `<Écran> / Laptop L` | **référence desktop** (conçu) | desktop |
| 4K | 2560 px | `<Écran> / 4K` | dérivé de Laptop L | desktop large |

### Construire les 7 frames sans tout redessiner

Il y a 4 mises en page **conçues** (Mobile M, Tablet, Laptop, Laptop L) et 3 **dérivées**
(Mobile S, Mobile L, 4K).

1. **Commencer par la référence de l'appareil dominant**, celui indiqué par la recherche : Mobile M
   pour un e-commerce grand public, Laptop L pour du B2B ou un back-office. Construire ensuite l'autre
   référence.
2. **Concevoir Tablet et Laptop** : adapter la grille (4, 8 puis 12 colonnes), l'ordre des sections
   et la navigation. Ne pas simplement étirer la mise en page.
3. **Dériver les 3 autres frames** :
   - dupliquer la référence ;
   - redimensionner en largeur (l'auto-layout en mode *fill* fait le reste) ;
   - laisser la hauteur en *hug* ;
   - contrôler par une capture et corriger localement.
   - **Mobile S (320)** sert aussi de test de reflow WCAG 1.4.10 : ni troncature ni scroll horizontal.
   - **4K (2560)** garde un conteneur de contenu à largeur maximale (par exemple 1440 ou 1600),
     centré, avec des marges latérales plus larges. On peut monter d'un cran l'échelle typographique
     des titres. Les fonds et les images pleine largeur s'étendent.
4. **États et annotations** : les dessiner sur les **deux références** (Mobile M et Laptop L). Le
   `Focus-walkthrough` se fait sur Laptop L (navigation clavier).
5. **Prototype** : sur les deux références (voir `motion-prototyping.md`).

### Frames à hauteur de viewport

Les frames d'écran ont une hauteur en *hug* (page entière). Deux cas demandent au contraire un frame
**à la hauteur d'un écran réel**, sur les deux références :

| Référence | Frame de viewport | Pourquoi |
|---|---|---|
| Mobile M | 375 × 667 | plus petit viewport mobile courant (barres du navigateur déduites) : pire cas du premier écran |
| Laptop L | 1440 × 800 | viewport utile d'un portable 1440 une fois le navigateur ouvert |

- **Premier écran** : `<Écran> / States / <breakpoint> / Above-the-fold`. Il prouve ce qui est
  visible sans scroll (sur une PDP : prix, disponibilité, variante, ajout au panier).
- **Superpositions** : tiroir, modale, bottom sheet, toast, barre d'achat fixe, header au retour de
  scroll, nommés `<Écran> / States / <breakpoint> / <Situation>` (`Quick-add`, `Size-guide`,
  `Sticky-ATC`…). La page reste visible derrière le voile (`overlay-scrim`), le panneau garde sa
  largeur réelle et se positionne en absolu (`overlay-*`).

Ces frames suivent la règle des états : export PNG @2x, comptés par `audit-handoff.js` dans
`statesFrames`.

### Correspondance avec le code

En CSS : media queries mobile-first `@media (min-width: …)` sur les valeurs ci-dessous, également
fournies en `--breakpoint-*` dans `tokens.css`. En **BEM + ITCSS** (standard Decade), la carte
`$breakpoints` de `1-settings` et le mixin `@include mq-from("tablet")` de `2-tools` ; en Sass sans
ITCSS, le mixin `from()` de `_tokens.scss`. Si le projet utilise Tailwind, les variantes proposées sont :

| Préréglage | Largeur | Variante Tailwind proposée |
|---|---|---|
| Mobile S | 320 | base (aucun préfixe) |
| Mobile M | 375 | `xs: '375px'` |
| Mobile L | 425 | `sm: '425px'` |
| Tablet | 768 | `md: '768px'` |
| Laptop | 1024 | `lg: '1024px'` |
| Laptop L | 1440 | `xl: '1440px'` |
| 4K | 2560 | `2xl: '2560px'` |

## Retina et haute densité

**Principe** : concevoir en **pixels logiques** (des pixels CSS, donc à 1x). Ne jamais dupliquer les
écrans « en 2x » : toutes les valeurs doubleraient et figma-to-code produirait un code faux. La haute
densité se règle à l'export et dans la résolution des sources.

| Élément | Réglage d'export | Règle |
|---|---|---|
| Icônes, logos, illustrations vectorielles | SVG | nets à toutes les densités |
| Photos et images matricielles | JPG (ou PNG si transparence) en **@1x, @2x**, plus **@3x** si l'image apparaît sur mobile, avec les suffixes `@2x` et `@3x` | nom de calque en kebab-case, qui sert de nom de fichier |
| Résolution source | — | au moins **2 fois** la plus grande taille d'affichage jusqu'à Laptop L (un hero pleine largeur à 1440 demande une source d'au moins 2880 px). À 4K, au minimum la taille d'affichage (2560 px). |
| **Frames d'écran** (présentation client) | PNG **@2x** sur chaque frame des 7 breakpoints et des états ; PNG @1x pour le frame 4K, qui fait déjà 2560 px | export en lot par *Fichier → Exporter* |

Réglages d'export dans la Plugin API (vérifier la syntaxe dans `figma-use`) :

```js
node.exportSettings = [
  { format: "JPG", suffix: "", constraint: { type: "SCALE", value: 1 } },
  { format: "JPG", suffix: "@2x", constraint: { type: "SCALE", value: 2 } },
  { format: "JPG", suffix: "@3x", constraint: { type: "SCALE", value: 3 } },
];
```

**Contrôle** : `scripts/audit-handoff.js` signale :

- `lowResImages` : images de résolution insuffisante pour 2x ;
- `rasterWithoutRetina` : images matricielles sans export @2x ;
- `screensWithoutExport` : frames d'écran sans export PNG ;
- l'absence de l'un des 7 breakpoints.
