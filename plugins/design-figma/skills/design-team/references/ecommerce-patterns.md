# Motifs e-commerce de référence

Complément opérationnel de `ecommerce-playbook.md` : **comment** dessiner et ranger dans Figma ce que
le référentiel demande. Ces motifs viennent de la revue du fichier Jacadi (mode enfant, Shopify,
décembre 2026 : 46 sections, 226 composants, 10 700 instances, 99 % des textes en styles), retenus
parce qu'ils rendent un fichier marchand **complet, lisible par le client et implémentable**. Les écarts
relevés dans ce même fichier sont au §8 : ne pas les reproduire.

S'applique par défaut à tout projet marchand, avec `ecommerce-playbook.md`.

---

## 1. Micro-parcours : une rangée par interaction marchande

Un écran e-commerce ne se résume pas à sa page : les moments qui font la conversion sont des
**interactions superposées** (tiroir, toast, barre fixe). Les dessiner chacune comme une rangée
d'états, mobile et desktop côte à côte, dans la section du parcours (`file-structure.md` §3).

| Parcours | Micro-parcours à dessiner | États minimum |
|---|---|---|
| Global | Sélecteur de pays et de langue (pop-in de marché) | ouverture, choix fait |
| Global | Header au retour de scroll (barre qui réapparaît vers le haut) | header plein, header transparent sur visuel, header compact au retour de scroll |
| Global | Navigation mobile | niveau 1 connecté et non connecté, chaque niveau 2 |
| Recherche | Recherche instantanée | champ ouvert (recherches récentes, tendances), saisie avec suggestions et produits, aucun résultat avec alternatives |
| PLP | Filtres | aucun filtre, filtres actifs (compteur sur le bouton fixe : « Filtrer (3) »), tous les groupes ouverts |
| PLP | Ajout rapide depuis la carte | ouverture du choix de taille, taille choisie, ajouté, taille indisponible, indisponible avec produits similaires |
| PLP / PDP | Ajouté au panier | toast ou mini-panier : produit, taille, prix, accès au panier, poursuite des achats |
| PDP | Premier écran mobile | ce qui est visible sans scroll (voir §4) |
| PDP | Barre d'achat fixe | apparition au scroll, sur mobile et desktop |
| PDP | Zoom et galerie | plein écran, navigation entre médias |
| PDP | Guide des tailles | tiroir : tableau des mesures, conseil (« le mannequin mesure 102 cm et porte un 4 ans ») |
| PDP | Rupture et alerte de retour en stock | formulaire (récapitulatif produit, couleur, taille, e-mail, consentement distinct), confirmation « Merci » |
| PDP | Compléter le look / multi-looks | liste des articles du look avec ajout individuel, look sticky |
| Panier | Panier selon le client | non connecté, connecté, membre du programme de fidélité ou non |
| Panier | Messages du panier | seuil de livraison gratuite (en cours, atteint), code promo, chèque fidélité, alertes de stock |
| Tunnel | Étapes natives de la plateforme | voir §6 |

Règle : chaque micro-parcours a **son état final** (confirmation, retour à la page, focus rendu à
l'élément déclencheur). Un tiroir sans état « fermé » ou un formulaire sans confirmation est un
état manquant (P1).

## 2. États métier : des propriétés, pas des copies

Les états propres au commerce sont des **propriétés du composant**, jamais des calques masqués ni
des composants dupliqués. Modèles retenus (noms d'options sans espace, `naming-conventions.md` §2) :

| Composant | Propriétés et options |
|---|---|
| `Size Option` | `Availability=Available\|Low\|SoldOut`, `State=Default\|Hover\|Focus\|Selected\|Disabled`, `Show Notify` (cloche d'alerte sur une taille épuisée) |
| `Size Selector` | `Type=Grid\|OneSize`, `Show Size Advice` (conseil de taille sous la grille), `Show Low Stock Message` (« Plus que 2 articles dans cette taille ») |
| `Product Card` | `Size=XS\|S\|M\|L\|XL` (grille éditoriale), `Media=Packshot\|Lifestyle`, booléens `Show Badge`, `Show Quick Add`, `Show Swatches`, `Show Gallery Dots` ; badge permuté par INSTANCE_SWAP |
| `Quick Add` | `State=Default\|Hover\|Focus\|Added\|Error\|Unavailable\|UnavailableWithSimilar` |
| `Price` | `Tone=Default\|Sale`, `Show Reference Price` (Omnibus), `Show Unit Price` |
| `Cart Line` | `Variant=Default\|Promo\|Loyalty`, `State=Default\|Updating\|Error` |
| `Free Shipping Progress` | `Status=InProgress\|Reached` |
| `Filter Button` (fixe) | `Active Count=0\|1\|N` avec le nombre dans le libellé |
| `Header` | `Surface=Solid\|Transparent`, `Tone=Default\|Inverse`, `Viewport=Mobile\|Desktop` si l'anatomie diffère |
| `Media Push` (bloc éditorial) | `Content Position=Left\|Center\|Right\|Bottom`, `Actions=One\|Two\|Many`, `Tone=Default\|Inverse`, `Has Video Control` (bouton lecture/pause, WCAG 2.2.2) |
| `Notify Me Form` | `State=Default\|Error\|Success` |

Un champ placé sur un fond de marque (newsletter dans le pied de page) a une option
`Tone=Inverse` avec **ses propres contrastes** d'erreur et d'aide : le rouge d'erreur standard
n'atteint presque jamais 4,5:1 sur un aplat coloré.

## 3. Gabarits de fiche produit par typologie

Une seule PDP ne couvre pas un catalogue varié. Prévoir un gabarit par **typologie de produit** dont
les informations d'achat diffèrent, avec la même buy box et des modules spécifiques :

| Typologie | Modules spécifiques |
|---|---|
| Textile | sélecteur de taille, guide des tailles, conseil de taille, composition et entretien |
| Chaussures | pointures, conseil (« chausse petit / grand »), guide des pointures |
| Mobilier, puériculture | dimensions et poids, délai et mode de livraison (livraison spéciale), montage, normes de sécurité |
| Look ou lot | liste des articles du look, ajout par article ou en une fois, total |
| Produit sans variante | buy box simplifiée (`Size Selector` en `OneSize`) |

Les recenser dans la recherche UX (§ inventaire écrans × états) à partir du catalogue réel.

## 4. Premier écran et frames à hauteur de viewport

Les écrans pleine longueur ne montrent pas ce que l'utilisateur voit à l'ouverture. Ajouter, sur les
deux références :

- **Premier écran** : `<Écran> / States / Mobile M / Above-the-fold` (375 × 667, le plus petit
  viewport courant) et `/ Laptop L / Above-the-fold` (1440 × 800). Sur une PDP, prix,
  disponibilité, choix de variante et bouton d'ajout y sont visibles (playbook §4).
- **Superpositions** (tiroir, modale, toast, barre fixe, header au retour de scroll) : dessinées dans
  un frame à hauteur de viewport, avec le voile et la page derrière, nommé
  `<Écran> / States / <breakpoint> / <Situation>` (`Quick-add`, `Added-to-cart`, `Size-guide`,
  `Sticky-ATC`…). Le tiroir garde sa largeur réelle (par exemple 480 px sur desktop, plein écran ou
  bottom sheet sur mobile).

Dimensions : voir `breakpoints-retina.md` § Frames à hauteur de viewport.

## 5. Écran = assemblage de blocs configurables

Les pages de contenu (accueil, landing, PLP thématique) s'assemblent avec des **blocs de page**
(`Media Push`, `Diptych`, `Category Grid`, `Product Carousel`, `Story`, `Reassurance`, `SEO Text`),
composants de premier niveau dont les propriétés sont les **réglages du marchand** : position du
contenu, nombre de boutons, ton clair ou foncé, avec ou sans vidéo.

- Sur une plateforme à sections (Shopify Online Store 2.0, Salesforce Page Designer), une propriété
  de bloc correspond à un réglage du schéma de section : la lister dans la fiche composant du kit.
- Une page d'écran ne contient presque que des instances de blocs (dans Jacadi, la section PDP compte
  1 texte libre pour 54 instances) : c'est ce qui permet au marchand de composer de nouvelles pages
  sans designer.
- Ranger les blocs sur `Composants · Accueil` (ou `Composants · Contenus`) : une section par bloc.

## 6. Tunnel natif de la plateforme (exemple Shopify)

Quand le checkout est natif (Shopify Checkout, Checkout Extensibility), dessiner **l'anatomie native**
et ne personnaliser que ce que la plateforme permet (logo, couleurs, polices, rayons, bandeau,
blocs d'extension). Anatomie de référence, dans l'ordre :

1. Paiement express (Shop Pay, Apple Pay, Google Pay, PayPal), puis séparateur « ou ».
2. Contact (e-mail ou téléphone, lien de connexion), consentement marketing **décoché**.
3. Livraison : expédition ou retrait, pays, prénom et nom, adresse avec **autocomplétion**, complément,
   ville, région, code postal.
4. Méthode d'expédition (message d'attente tant que l'adresse manque).
5. Paiement : mention de sécurité, carte (icône cadenas, aide sur le cryptogramme), autres moyens.
6. Mémorisation pour un paiement plus rapide (facultative).
7. Bouton final explicite, puis liens légaux (retours, confidentialité, conditions).

Bonnes pratiques retenues : champs facultatifs marqués « (facultatif) » plutôt que les obligatoires
marqués d'un astérisque, aide contextuelle en icône dans le champ, réassurance près du paiement.
Largeur de conception du checkout mobile : celle du projet (Jacadi : 402 px) ; la ramener aux
breakpoints du projet dans le handoff.

## 7. Planches de documentation lisibles par le client

Les pages `Fondations` et `Composants · <Famille>` servent aussi de **styleguide** au client. Sur
chaque page :

- en haut, une instance du composant `Doc / Header` (logo du client, nom de la planche) ;
- **typographie** : un spécimen par style de texte, avec son nom, la police et la graisse, la taille,
  l'interlignage, l'approche (en %) et la casse (`Original` ou `Upper`) ;
- **couleurs** : une instance de `Doc / Swatch` par token, avec le nom du token, la valeur (HEX et
  OKLCH), l'alias et la note d'usage ;
- **composants** : les variantes rangées en colonnes dans l'ordre des états (Default, Focus ou
  Filled, Error avec message, Disabled), puis la version `Tone=Inverse` sur son fond.

Ces planches ne sont pas des calques de navigation : aucun lien, seulement de la documentation
(`file-structure.md` §2b).

## 8. Écarts relevés à ne pas reproduire

Relevés par `audit-components.js` et `palette.py` sur le fichier Jacadi :

| Écart | Conséquence | Règle du plugin |
|---|---|---|
| Composants dédoublés par appareil (`D-Header`, `M-Header` : 174 sur 226) | deux composants à coder et à maintenir | une propriété `Viewport` ou un composant responsive |
| `Property 1` (29), options `Frame 2087330761`, `Variant3` | props inutilisables dans le code | propriétés et options nommées comme les props |
| Propriété au nom du composant (`D-Cart_Product=Promo`, 36) | rôle de la prop illisible | `Variant`, `State`, `Tone`… |
| Booléens en double par la casse (`Tag-New` et `Tag-new`) | collision de props | un seul booléen |
| Composants homonymes (17 noms en double) | collision dans le code et dans Assets | nom unique par composant |
| Aucune description (226 sur 226) | usage et accessibilité non transmis | description obligatoire |
| Aucune variable locale : couleurs et textes en styles de bibliothèque seulement | pas de tokens ni de code syntax pour le code | collections de variables avec code syntax, styles liés aux variables |
| Pas d'état Focus sur les boutons et champs (`CTA`, radios, cases) | WCAG 2.4.7 | variante Focus sur tout composant interactif |
| Texte de 9 à 11 px (1 065 calques) | lisibilité, zoom | 12 px minimum, 16 px pour le corps |
| Erreur en `#FF0000` sur blanc (4,0:1), succès en `#21BC4D` (2,5:1), bordures de champ à 1,35:1 | WCAG 1.4.3 et 1.4.11 | contrastes vérifiés avec `palette.py` avant construction |
| Libellé « Pay Now » dans un tunnel en français | cohérence, obligation de paiement | bouton final explicite en français |
| 1 898 interactions mais aucun point de départ de prototype, aucun réglage d'export | parcours introuvables, pas d'export | points de départ nommés, exports @2x |
