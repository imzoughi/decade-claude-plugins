# Convention de nommage Decade

Un même élément porte **un seul nom de bout en bout**, de la variable Figma jusqu'à la classe CSS.
Cette convention fixe les noms dans Figma, et leur traduction pour les trois architectures CSS que
Decade utilise :

- **BEM + ITCSS**, le standard Decade ;
- **Tailwind CSS** ;
- **CSS Modules**.

Le profil du projet est choisi dans le brief, au tour 7b « Technique de style ».

Si le client a déjà des tokens ou une convention dans son code, **ce sont eux qui font foi** : les
variables Figma reprennent leurs noms, et les écarts sont remontés au Lead.

---

## 1. Tokens (variables Figma)

**Structure** : `famille/rôle/variante/état`, 4 niveaux au maximum.

- En anglais, en minuscules, avec des tirets à l'intérieur d'un niveau (`on-action`).
- Le nom décrit un **rôle**, jamais une apparence : `color/action/primary`, pas `color/green`. Aucune
  valeur dans le nom : pas de `spacing/16`, mais `spacing/md`.
- L'état vient toujours en dernier.
- Une fois les `/` remplacés par des `-`, chaque nom doit rester unique : c'est le nom de la variable
  CSS (`--color-action-primary-hover`).

| Famille | Modèle | Valeurs autorisées | Exemples |
|---|---|---|---|
| Primitives (collection `Primitives`, masquées) | `teinte/palier` | paliers de 50 à 950 | `brand/500`, `neutral/50`, `red/600` |
| Couleur | `color/rôle/variante[/état]` | rôles : `bg`, `surface`, `text`, `icon`, `border`, `action`, `feedback`, `focus`, `overlay`, `commerce` | `color/bg/default`, `color/text/muted`, `color/action/primary/hover` |
| Texte ou icône sur un aplat | `color/on-rôle/variante` | `on-action`, `on-feedback`, `on-commerce` | `color/on-action/primary` |
| E-commerce | `color/commerce/rôle` | `price`, `price-sale`, `price-reference`, `badge-promo`, `badge-new`, `stock-low`, `stock-out` | `color/commerce/price-sale` |
| Espacement | `spacing/taille` · `spacing/section/taille` | `3xs` `2xs` `xs` `sm` `md` `lg` `xl` `2xl` `3xl` `4xl` | `spacing/md`, `spacing/section/lg` |
| Rayons | `radius/taille` | `none` `xs` `sm` `md` `lg` `xl` `full` | `radius/md` |
| Tailles | `size/objet/taille` | objets : `icon`, `touch`, `avatar`, `container` | `size/icon/md`, `size/touch/min` |
| Opacité | `opacity/rôle` | `disabled`, `overlay`, `muted` | `opacity/disabled` |
| Polices | `font/family/rôle` | `sans`, `serif`, `display`, `mono` | `font/family/sans` |
| Mouvement | `motion/duration/vitesse` · `motion/easing/courbe` | `instant` `fast` `base` `slow` · `in` `out` `in-out` `emphasized` | `motion/duration/fast` |
| Breakpoints | `breakpoint/préréglage` | `mobile-s` … `4k` | `breakpoint/laptop-l` |
| Superposition (z-index) | `z/rôle` | `base`, `sticky`, `header`, `dropdown`, `drawer`, `overlay`, `modal`, `toast` | `z/header`, `z/modal` → `var(--z-modal)` |

**Les valeurs à l'intérieur d'une famille** :

- **Variantes** : `default`, `subtle`, `muted`, `strong`, `inverse`, `primary`, `secondary`,
  `tertiary`, `raised`, `sunken`.
- **États** : `hover`, `pressed`, `focus`, `disabled`, `selected`, `visited`.
- **Retours d'état** : `success`, `warning`, `danger`, `info`.

**Styles** :

- **Styles de texte** : `Groupe/Palier`, par exemple `Display/L`, `Heading/H1`…`H4`, `Body/L|M|S`,
  `Label/M|S`, `Caption/M`.
- **Styles d'effet** : `Elevation/sm|md|lg` et `Focus/ring`. Figma n'a pas de variable « ombre » :
  l'ombre est un style d'effet dont la couleur, le décalage, le flou et l'étalement sont liés à des
  variables. Aucune ombre saisie à la main sur un calque.

**Code syntax** : `var(--<nom avec des tirets>)`. Exemple : `color/action/primary/hover` donne
`var(--color-action-primary-hover)`.

---

## 2. Composants, propriétés et anatomie (Figma)

| Élément | Règle | Exemple |
|---|---|---|
| Composant | En anglais, mots en capitale initiale ; un dossier pour grouper si besoin | `Button`, `Product Card`, `Forms/Text Input` |
| Propriétés | Nommées comme les futures props : `Variant`, `Size`, `State`, `Tone`, plus des booléens en `Has …` / `Show …` | `Variant=Primary, Size=M, State=Hover` |
| Options | Un mot simple, sans espace | `Primary`, `Secondary`, `S`, `M`, `L`, `Disabled` |
| **Calques internes = anatomie** | Les calques nommés d'un composant sont ses **parties** : en minuscules et kebab-case, uniques dans le composant, sans « Frame 12 ». Ils deviennent les éléments BEM, les classes de CSS Modules ou les slots Tailwind. | `label`, `icon`, `price`, `price-reference`, `badge`, `media`, `actions` |
| Appareil | Jamais de préfixe `D-` / `M-` qui dédouble un composant. Anatomie identique : un seul composant responsive (auto-layout). Anatomie différente : une propriété `Viewport=Mobile\|Desktop` dans le même jeu | `Header` avec `Viewport=Mobile` |
| États métier | Une propriété par axe, nommée d'après son rôle, jamais d'après le composant ni `Property 1` ; options sans espace, en anglais | `Availability=Available\|Low\|SoldOut`, `Surface=Solid\|Transparent`, `Tone=Default\|Inverse` |
| Booléens | `Show …` pour un calque affiché, `Has …` pour une capacité ; un seul booléen par élément, jamais deux qui ne diffèrent que par la casse | `Show Badge`, `Has Video Control` |
| Documentation | Composants de planche préfixés `Doc /`, hors kit | `Doc / Header`, `Doc / Swatch` |
| Icônes | `icon/<nom-lucide>` | `icon/shopping-cart` |
| Sections d'écran | kebab-case, sémantique | `header`, `product-grid`, `footer` |

Nommer seulement les calques qui ont un sens pour le code. Les conteneurs purement techniques
peuvent garder un nom générique s'ils sont dans une instance, mais jamais `Frame N` dans un composant.

---

## 3. Correspondance avec le code

Même composant pour les trois profils : **Product Card**, avec `Variant=Default|Compact`,
`State=Default|Hover|Disabled` et les calques `media`, `title`, `price`, `price-reference`, `badge`.

### 3.1 BEM + ITCSS (standard Decade)

**Les espaces de noms** (Harry Roberts) :

| Préfixe | Rôle | Couche ITCSS |
|---|---|---|
| `o-` | objet de mise en page, sans décor | Objects |
| `c-` | composant de l'interface | pages `Composants · <Famille>` |
| `u-` | utilitaire à une seule responsabilité | Utilities |
| `is-` / `has-` | état temporaire | ajouté au bloc |
| `js-` | accroche JavaScript, jamais stylée | — |

**De Figma à BEM** :

- composant → bloc `c-product-card` ;
- calque → élément `c-product-card__price` ;
- variante → modificateur `c-product-card--compact` ;
- option par défaut → pas de modificateur.

**Les états** :

- Hover, Focus et Pressed sont des pseudo-classes : `:hover`, `:focus-visible`, `:active`.
- Disabled passe d'abord par l'attribut natif (`:disabled`), sinon `.is-disabled`.
- Les autres états deviennent `.is-loading`, `.is-invalid`, `.is-selected`, `.is-open`, et
  s'accompagnent de leur attribut ARIA.

**Les couches ITCSS**, de la plus générique à la plus spécifique :

| Couche | Contenu généré par le kit |
|---|---|
| `1-settings` | les tokens en variables Sass, qui pointent vers les variables CSS, et la carte des breakpoints |
| `2-tools` | les mixins `mq-from()`, `focus-ring()`, `visually-hidden()` et `motion-safe()` |
| `3-generic` | `box-sizing` et la neutralisation des animations en mouvement réduit |
| `4-elements` | `body`, et les titres h1 à h4 branchés sur les styles de texte |
| `5-objects` | `o-container` (largeur maximale et gouttières) et `o-stack` |
| `6-components` | un fichier `_components.<bloc>.scss` par composant : bloc, éléments, modificateurs et états, prêts à remplir |
| `7-utilities` | `u-text-<style>` (styles de texte) et `u-visually-hidden` |

**Règles BEM** :

- un seul niveau d'élément : `c-card__title`, jamais `c-card__header__title` ;
- les modificateurs ne s'utilisent jamais seuls (`c-button c-button--primary`) ;
- pas d'imbrication au-delà de bloc et élément ;
- les valeurs passent toujours par `var(--token)`, jamais en dur.

### 3.2 Tailwind CSS

- **Les tokens deviennent des classes**, par le preset du kit : `bg-action-primary`,
  `text-text-muted`, `p-md`, `rounded-md`, `shadow-sm`, `duration-fast`, et `xs:` … `2xl:` pour les
  breakpoints.
- **Seulement des tokens sémantiques** dans les classes. Les primitives n'y sont pas exposées.
- **Pas de valeur arbitraire** (`p-[13px]`, `bg-[#2e6b4f]`) quand un token existe. Une valeur
  manquante se demande au design.
- **Les variantes Figma** deviennent les `variants` d'un fichier `<composant>.variants.ts` (squelette
  au format `cva`, class-variance-authority) : une clé par propriété (`variant`, `size`), une valeur
  par option.
- **Les calques nommés** deviennent les parties du composant (`slots`), avec des classes regroupées
  par partie.
- **Les états** :
  - `hover:`, `focus-visible:`, `active:` et `disabled:` ;
  - `aria-invalid:` et `aria-selected:` pour les états annoncés ;
  - `data-[state=open]:` pour les états pilotés par le composant ;
  - `motion-safe:` pour toute animation.
- **Pas de `@apply`** pour recréer des classes BEM : le composant (React, Vue, Liquid) est l'unité
  réutilisable.
- **Ordre des classes** : celui du plugin Prettier officiel de Tailwind.

### 3.3 CSS Modules

- Un fichier `ProductCard.module.css` par composant. Les variables globales (`tokens.css`) sont
  importées une fois, à la racine de l'application.
- **Racine** : `.root`. **Les calques nommés** deviennent des classes en camelCase : `.media`,
  `.title`, `.price`, `.priceReference`, `.badge`.
- **Variantes et états par attributs**, pour ne pas multiplier les classes :
  - `.root[data-variant="compact"]` ;
  - `.root[data-size="m"]` ;
  - `.root[aria-invalid="true"]` ;
  - `.root:disabled` ou `.root[data-disabled]` ;
  - `.root[data-state="open"]`.
- **Pas de sélecteur global** dans un module, sauf `:global(.js-…)` pour une accroche JavaScript.
- `composes:` seulement entre modules du même design system, jamais vers un fichier tiers.
- Les valeurs passent toujours par `var(--token)`.

---

## 4. Contrôles

`build-ds-kit.py` vérifie chaque nom de variable et de composant. Les écarts sortent dans la section
« Nommage non conforme » de `sync-report.md` :

- famille ou rôle inconnu ;
- valeur dans le nom (`spacing/16`) ;
- couleur nommée d'après sa teinte au niveau sémantique (`color/green`) ;
- état qui n'est pas en dernier ;
- majuscules ou espaces ;
- plus de 4 niveaux ;
- calque de composant non nommé ou dupliqué.

`scripts/audit-components.js` (lecture seule, à passer à `use_figma`) vérifie l'API des composants
dans Figma, y compris sur un fichier hors pipeline (`CONFIG.pageId`) :

- `genericPropertyNames` (`Property 1`), `genericVariantValues` (`Frame 123`, `Variant3`) ;
- `propertyNamedAfterComponent`, `caseDuplicateProperties`, `duplicateComponentNames` ;
- `devicePrefixedComponents` (`D-` / `M-`) ;
- `interactiveWithoutState`, `interactiveWithoutFocus` ;
- `missingDescriptions`, `tooManyVariants`, `smallTextStyles`.

Un nom non conforme est un **P2**. Il devient un **P1** s'il casse la correspondance avec le code :
collision ou nom de code deviné.
