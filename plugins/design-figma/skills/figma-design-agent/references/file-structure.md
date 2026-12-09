# Structure du fichier Figma : navigation native (norme)

On navigue dans un fichier du plugin **uniquement avec les outils de Figma** : panneau Pages, panneau
Calques (sections repliables), panneau Assets. Aucun calque de navigation à liens (sommaire cliquable,
barre « ← Sommaire », index de liens) : ils se périment, encombrent le canevas et doublonnent Figma.
Contrôle : `scripts/audit-structure.js` (lecture seule), point 15 du contrat de handoff.

Fichier de référence : la refonte Intersport (`design-team/intersport-refonte`), structure validée par
`audit-structure.js` le 3 décembre 2026.

## 1. Pages, dans cet ordre

| Page | Contenu |
|---|---|
| `Couverture` | Un cadre 1920 × 960 : logo du client, nom du projet, version, statut, date. Le définir comme vignette du fichier (clic droit > « Définir comme vignette » : l'API des plugins ne le permet pas). |
| `---` | Séparateur natif (page nommée uniquement de tirets, jamais de contenu). |
| `Directions` | Les 2 ou 3 pistes graphiques (facultative). |
| `Fondations` | Spécimens couleurs, typographie, espacements, rayons, effets, mouvement. |
| `Composants · <Famille>` | Une page par famille de composants (voir §2). |
| `Icônes` | Une section « Icônes » qui contient le cadre `icons` et les composants `icon/<nom-lucide>`. |
| `---` | Séparateur. |
| `Écrans` | Les écrans, en sections par parcours (voir §3). |
| `Motifs` | Assemblages réutilisables (facultative). |
| `---` | Séparateur. |
| `Prototype` | Notes et points d'entrée du prototype si besoin (les points de départ restent sur `Écrans`). |
| `Handoff` | Résumé de `04-handoff.md` : liens par écran et par section, licence Lucide, polices et licence web, version livrée, changements. |
| `_Assets` | Logos et visuels sources (facultative). |

Les séparateurs de Figma ne portent pas de texte : ce sont les noms des pages qui disent le groupe.
Noms de pages en français, sans numéro (`00 ·`, `01 ·`…) : l'ordre suffit.

## 2. Composants : une page par famille, une section par composant

Familles par défaut pour l'e-commerce (en retirer ou en ajouter selon l'inventaire, sans dépasser une
dizaine de pages) :

| Page | Composants typiques |
|---|---|
| `Composants · Actions` | Button, IconButton, ShowMore, LoadMore, Tab, TabPill |
| `Composants · Formulaires` | TextField, Select, SearchField, Checkbox, Radio, Switch, Chip, QuantityStepper |
| `Composants · Produit` | ProductCard, PriceBlock, Rating, Badge, Availability, SizeOption, ColorSwatch, Skeleton |
| `Composants · Fiche produit` | ProductBuyBox, ProductMedia, MediaTile, ProductGallery, ProductHighlights, AccordionItem |
| `Composants · Navigation` | Header, Footer, MegaMenu, Breadcrumb, CookieBanner |
| `Composants · Panneaux` | Dialog et ses contenus `Slot/*`, StoreCard |
| `Composants · Accueil` | HeroSlider, PromoCard, BrandPill, CategoryTile |
| `Composants · Panier et tunnel` | CartLine, CheckoutStepper, DeliveryOption, OrderSummary, PaymentMethod, AddressCard, OrderStatus |
| `Composants · Messages` | InlineMessage, Toast, EmptyState |

Règles :

- chaque composant (ou jeu de variantes) est **seul dans une section qui porte exactement son nom** ;
- sections empilées verticalement à x = 0 : 80 px de marge intérieure, 40 px de plus en haut pour le
  titre de la section, 160 px entre deux sections, largeur minimale 640 px ;
- un nouveau composant va sur la page de sa famille ; une nouvelle famille crée une nouvelle page
  `Composants · <Famille>`, rangée avec les autres, avant `Icônes` ;
- le panneau Assets regroupe alors les composants par page, donc par famille.

```js
// Ranger un composant (déjà créé) dans sa section, sur la page de sa famille.
const page = figma.root.children.find((p) => p.name === "Composants · Produit"); await page.loadAsync();
const y = page.children.length ? Math.max(...page.children.map((n) => n.y + n.height)) + 160 : 0;
const s = figma.createSection(); s.name = comp.name; page.appendChild(s); s.x = 0; s.y = y;
s.resizeWithoutConstraints(Math.max(640, comp.width + 160), comp.height + 200);
s.appendChild(comp); comp.x = 80; comp.y = 120;   // coordonnées relatives à la section
```

`figma.combineAsVariants` exige d'être sur la page du composant : `setCurrentPageAsync(page)` avant,
puis ranger le jeu dans sa section.

## 2b. Planches documentées (styleguide lisible par le client)

Les pages `Fondations` et `Composants · <Famille>` servent aussi de styleguide au client et à ses
équipes. Sans rien ajouter de navigable :

- un composant `Doc / Header` (logo du client, nom de la planche), rangé sur `Fondations` dans sa
  section, et une instance en tête de chaque page `Fondations` et `Composants · <Famille>`, hors des
  sections de composants ;
- sur `Fondations`, un spécimen par style de texte (nom, police et graisse, taille, interlignage,
  approche en %, casse) et une instance de `Doc / Swatch` par token de couleur (nom du token, HEX et
  OKLCH, alias, note d'usage) ;
- dans chaque section de composant, les variantes rangées en colonnes dans l'ordre des états (Default,
  Hover, Focus ou Filled, Error avec son message, Disabled), puis la version `Tone=Inverse` posée sur
  son fond réel.

Les composants `Doc / *` ne sont jamais utilisés dans les écrans ni exportés dans le kit
(`build-ds-kit.py` les ignore s'ils commencent par `Doc /`, à défaut les exclure de `components.json`).
Exemple : `ecommerce-patterns.md` §7 (skill `design-team`).

## 3. Écrans : une section par parcours

- Une section par parcours, nommée `<Lettre> · <Parcours>` : `A · Accueil`,
  `B · Liste produits et filtres`, `C · Fiche produit`, `D · Panier`, `E · Livraison`, `F · Paiement`,
  `G · Authentification`, `H · Espace client`… (lettres dans l'ordre de l'inventaire de la recherche).
- Dans chaque section : les 7 frames de chaque écran (`<Écran> / Mobile S` … `/ 4K`, voir
  `breakpoints-retina.md`), une rangée par écran ou par état, puis les planches de spécification du
  parcours. Rien hors section sur la page `Écrans`.
- Les frames dans une section restent des frames de premier niveau : prototype, points de départ
  (`flowStartingPoints`) et export fonctionnent normalement.
- **Micro-parcours** (ajout rapide, ajouté au panier, guide des tailles, alerte de stock, filtres) :
  une **section imbriquée** dans celle du parcours, nommée comme le micro-parcours
  (`Ajout rapide`, `Alerte retour en stock`), avec une rangée par état et, dans chaque rangée, Mobile M
  puis Laptop L côte à côte (`ecommerce-patterns.md` §1). Les superpositions sont dessinées dans des
  frames à hauteur de viewport (`breakpoints-retina.md`).

```js
// Ranger des frames existants dans la section de leur parcours, sans les déplacer à l'écran.
const minX = Math.min(...fr.map((f) => f.x)), minY = Math.min(...fr.map((f) => f.y));
const maxX = Math.max(...fr.map((f) => f.x + f.width)), maxY = Math.max(...fr.map((f) => f.y + f.height));
const s = figma.createSection(); s.name = "C · Fiche produit"; SP.appendChild(s);
s.x = minX - 120; s.y = minY - 200; s.resizeWithoutConstraints(maxX - minX + 240, maxY - minY + 320);
for (const f of fr) { const ax = f.x, ay = f.y; s.appendChild(f); f.x = ax - s.x; f.y = ay - s.y; }
```

## 4. À éviter

- Sommaire à liens, barres de navigation, index de liens, en-têtes de parcours posés hors section.
  Seule exception : la page `Handoff`, qui peut lister des liens vers les frames pour le développement.
- Plusieurs composants dans une même section, ou une section qui ne porte pas le nom du composant.
- Écrans ou composants posés librement sur le canevas.
- Contenu sur une page séparateur.

## 5. Scripts et API

- Le fichier charge les pages à la demande : `await page.loadAsync()` avant `findAll` sur une autre
  page (`figma.loadAllPagesAsync` n'est pas disponible dans `use_figma`).
- `page.isPageDivider` repère un séparateur ; on en crée un avec `figma.createPage()` nommé `---`.
- `figma.setFileThumbnailNodeAsync` n'est pas disponible : la vignette se définit à la main.
- Après chaque lot de composants ou d'écrans, lancer `scripts/audit-structure.js` : `ok: true` attendu.
