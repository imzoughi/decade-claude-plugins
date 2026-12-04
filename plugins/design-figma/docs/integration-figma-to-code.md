# Intégration avec figma-to-code

`design-figma` produit le design, `figma-to-code` l'implémente. Ce document explique comment les deux
plugins s'emboîtent.

## Le kit design system : le pont principal

Inspiré de Claude Design (une seule source par valeur, une note d'usage par token, des fiches de
composants écrites pour celui qui les consomme), design-figma livre dans `design-system/` un kit
**généré depuis les variables et les composants Figma** :

| Fichier | Usage côté code |
|---|---|
| `tokens.css` + `typography.css` | à importer une fois, à la racine de l'application ; thème sombre et mouvement réduit inclus |
| `scss/` (profil BEM + ITCSS, standard Decade) | `@use` de `scss/main.scss` après `tokens.css` ; les 7 couches ITCSS et un `_components.<bloc>.scss` BEM par composant, prêts à remplir |
| `tailwind.preset.js` + `*.variants.ts` (profil Tailwind) | v3 `presets: [require('./tailwind.preset.js')]`, v4 `@config "./tailwind.preset.js";` ; un squelette `cva` par composant |
| `*.module.css` (profil CSS Modules) | un module par composant : `.root`, parties en camelCase, variantes en `data-*` |
| `_tokens.scss` (option) | projet Sass sans ITCSS : variables Sass vers les variables CSS, mixin `from($bp)` |
| `components/index.d.ts` | interfaces des props, déduites des propriétés Figma |
| `components.json` | contrat : nœud Figma, props, états, tokens utilisés, anatomie, **noms de code** (`naming`), `code.path` à renseigner |
| `components/<Comp>/README.md` | quand utiliser le composant, ce que fournit le consommateur, à faire / à éviter, accessibilité |
| `icons.json` | icônes à importer depuis `lucide-react` |
| `tokens.json` / `tokens.dtcg.json` | source au format Claude Design System, et format W3C pour Style Dictionary ou Tokens Studio |
| `README.md` | règles d'usage qui nomment les tokens |

Côté figma-to-code, il est recommandé de :

1. lire le kit avant Figma ;
2. importer les CSS (et les sorties du profil : `scss/main.scss`, preset Tailwind ou modules) au lieu de recopier des valeurs ;
3. partir des **squelettes** du profil et des noms de `naming` (voir « Architecture CSS » ci-dessous), sans renommer ;
4. implémenter chaque composant selon son contrat (props typées, états CSS, ARIA des props d'état) ;
5. renseigner `code.path` dans `components.json`, puis enregistrer Code Connect ;
6. signaler, plutôt qu'inventer, toute valeur absente du kit.

Si Figma change, le kit se **re-synchronise** : les notes et le texte écrit à la main sont conservés,
et les tokens disparus sont signalés.

## Pourquoi un contrat de handoff

figma-to-code suit un workflow strict : extraction, implémentation, vérification visuelle, correction
des écarts. Il lit précisément :

| Ce que lit figma-to-code | Ce que garantit design-figma |
|---|---|
| `get_variable_defs` : rapprochement avec les tokens du projet | toutes les valeurs sont liées à des variables, avec une code syntax `var(--…)` qui reprend les noms du code |
| Variantes d'état des instances (hover, focus, disabled…) | propriété `State` complète sur chaque composant interactif |
| `get_code_connect_map` | composants propres et stables, qui peuvent être mappés ensuite |
| Frames par breakpoint et `get_screenshot` | 7 frames par écran : Mobile S 320 · Mobile M 375 · Mobile L 425 · Tablet 768 · Laptop 1024 · Laptop L 1440 · 4K 2560 |
| `get_motion_context` et `figma-implement-motion` | réactions et animations dans Figma, plus `03b-motion.md` (déclencheur, durée en token, easing, mouvement réduit) |
| Images haute densité | exports @1x, @2x et @3x, sources contrôlées à 2× la taille d'affichage |
| Export en lot (*Fichier → Exporter*), où le nom de calque devient le nom de fichier | un réglage d'export sur chaque asset, et des noms uniques en kebab-case |
| `get_metadata` : arbre des nœuds | sections nommées sémantiquement, aucun `Frame 123` |
| États absents des maquettes (vide, chargement, erreur) | frames `States / Empty | Loading | Error` |
| Contraste, focus visible, mouvement réduit (vérifiés en code) | déjà vérifiés et annotés au design |

Le détail des 17 points se trouve dans `skills/design-team/references/handoff-contract.md`.

## Enchaîner les deux plugins

1. Terminer le pipeline design-figma : le QA atteint le seuil et `04-handoff.md` est produit.
2. Dans Figma, faire **Fichier → Exporter** (⇧⌘E ou ⇧Ctrl+E) et exporter tous les assets dans un
   dossier, par exemple `public/assets/`.
3. Demander :

   ```
   Implémente le handoff du projet <nom> avec figma-to-code.
   Breakpoints : Mobile S <lien> · Mobile M <lien> · Mobile L <lien> · Tablet <lien> · Laptop <lien> · Laptop L <lien> · 4K <lien>
   Fiche motion : 03b-motion.md
   Repo : <repo>. Assets exportés dans public/assets/.
   ```

4. figma-to-code s'appuie alors sur les tokens, les variantes et les assets prévus, avec beaucoup moins
   d'allers-retours sur les icônes et les valeurs approximatives.

## Breakpoints

Les 7 préréglages standard se codent en media queries mobile-first : `@media (min-width: 375px)`, puis
425, 768, 1024, 1440 et 2560. Les valeurs sont disponibles en `--breakpoint-*` dans `tokens.css`, dans le
mixin `mq-from()` de `scss/2-tools` en BEM + ITCSS, ou dans `from()` de `_tokens.scss` pour un projet Sass
sans ITCSS. Si le projet utilise Tailwind, les
variantes proposées sont : base 320, `xs` 375, `sm` 425, `md` 768, `lg` 1024, `xl` 1440, `2xl` 2560. Le skill
figma-to-code propose par défaut 1280 / 1023 / 390 pour ses captures de vérification : il est
recommandé de **lui faire adopter les 7 breakpoints** pour que design et vérification soient
alignés.

## Animations

Les animations sont décrites dans `03b-motion.md` avec leurs tokens `motion/duration/*`. Côté code :

- transitions CSS ou bibliothèque d'animation du projet ;
- uniquement `transform` et `opacity` ;
- `prefers-reduced-motion: reduce` neutralise ou remplace chaque animation, comme dans la variante
  prototypée.

## Icônes Lucide

Les icônes sont des composants Figma `icon/<nom-lucide>`. Côté code, **on ne les exporte pas en SVG** :
on importe le composant officiel, dont le nom est le nom Lucide en PascalCase.

| Figma | React | Vue | SVG statique |
|---|---|---|---|
| `icon/shopping-cart` | `import { ShoppingCart } from 'lucide-react'` | `@lucide/vue` | `lucide-static` |

- Taille : la prop `size` (16 / 20 / 24, selon les tokens `icon/size/*`).
- Couleur : `currentColor`, héritée du texte ou d'un token CSS.
- Trait : 2 par défaut. Ne pas le modifier sans décision de direction artistique.
- Accessibilité : `aria-hidden="true"` sur une icône décorative, un `aria-label` sur le bouton parent
  pour un bouton qui n'a qu'une icône (voir les annotations).

> Le skill figma-to-code impose de demander un export SVG pour chaque icône. Pour les composants
> `icon/*` issus de Lucide, il est plus fiable d'utiliser le paquet Lucide du framework. Il est
> recommandé d'ajouter cette exception à figma-to-code.

**Licence** : Lucide est sous ISC, et certaines icônes issues de Feather sont aussi sous MIT. Ces deux
licences autorisent l'usage commercial, à condition de conserver la mention de copyright et de
permission. Le paquet npm la contient déjà. Il est recommandé de la reprendre dans les mentions tierces
du site.

## Architecture CSS : BEM + ITCSS, Tailwind ou CSS Modules

Le profil est choisi dans le brief (tour 7b) ; la convention complète est dans
`skills/figma-design-agent/references/naming-conventions.md`. Exemple : un composant Figma
**Product Card**, `Variant=Compact`, avec les calques `title` et `price`.

| Figma | BEM + ITCSS (standard Decade) | Tailwind | CSS Modules |
|---|---|---|---|
| Composant | `.c-product-card` dans `6-components/_components.product-card.scss` | `productCard = cva(…)` dans `productCard.variants.ts` | `.root` dans `ProductCard.module.css` |
| Calque `price` | `.c-product-card__price` | slot `price` | `.price` |
| `Variant=Compact` | `.c-product-card--compact` | `variant: { compact: '…' }` | `.root[data-variant="compact"]` |
| `State=Hover` / `Focus` | `&:hover`, `&:focus-visible` (+ `@include focus-ring`) | `hover:`, `focus-visible:` | `.root:hover`, `.root:focus-visible` |
| `State=Error` | `.is-invalid` + `aria-invalid="true"` | `aria-invalid:` | `.root[aria-invalid="true"]` |
| Mise en page | `.o-container`, `.o-stack` | classes utilitaires | module de mise en page |

Dans les trois cas, les valeurs passent par les tokens (`var(--…)` ou classes du preset), jamais en dur.
Les squelettes sont créés une fois et **jamais écrasés** : le code écrit par l'équipe prime à chaque
re-synchronisation.

## Correspondance des tokens

| Variable Figma | Code syntax WEB | Côté code (CSS, Tailwind en option) |
|---|---|---|
| `color/bg/primary` | `var(--color-bg-primary)` | `var(--color-bg-primary)` en CSS ; si Tailwind : classe `bg-bg-primary` |
| `spacing/md` | `var(--spacing-md)` | `--spacing-md` |
| `radius/lg` | `var(--radius-lg)` | `--radius-lg` |
| `motion/duration/base` | `var(--motion-duration-base)` | `--motion-duration-base: 250ms` |

**Si le projet a déjà des tokens**, donnez le repo dans le brief : le Design System Architect reprend
leurs noms exacts. **S'il n'en a pas**, figma-to-code proposera d'ajouter au système de tokens ceux de
Figma qui sont réutilisables.

## Accessibilité : qui fait quoi

| Sujet | design-figma | figma-to-code |
|---|---|---|
| Contrastes, couleur non porteuse seule, tailles de cible | conçus et vérifiés | vérifiés en rendu |
| Focus visible | variante Focus dessinée | `:focus-visible` implémenté |
| Titres, repères, ordre de focus, textes alternatifs | annotés | balisage HTML sémantique, ARIA |
| Erreurs de formulaire, régions live | états dessinés et annotés | `aria-describedby`, `aria-live` |
| Mouvement réduit | tokens et alternative documentés | `prefers-reduced-motion` |
| Audit final | revue du design (`05-review.md`) | axe-core et revue manuelle sur le site |

## Ce qui reste à faire côté dev

- Les **images marquées « à fournir »** dans `04-handoff.md`.
- Le **contenu dynamique** réel (API, CMS).
- La **traduction** (i18n) si le projet est multilingue : les textes Figma sont en français.
- Un **audit RGAA du site développé**, que la revue du design ne remplace pas.
