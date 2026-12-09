# Référentiel e-commerce Decade

Decade est spécialiste du e-commerce. Ce référentiel s'applique **par défaut** à tous les projets.
Seule exception : le brief indique explicitement un autre type de produit (dans ce cas, n'en garder que
les règles générales). Le Lead transmet son chemin à tous les agents.

Son complément opérationnel, `ecommerce-patterns.md` (même dossier), dit **comment** le dessiner
dans Figma : micro-parcours, états métier en propriétés, gabarits de PDP par typologie, premier écran,
blocs configurables, tunnel natif, planches de documentation. Le transmettre avec ce référentiel.

## 1. Écrans types et lots recommandés

| Lot | Écrans | Remarques |
|---|---|---|
| Découverte | Accueil, Liste produits / catégorie (PLP), Recherche et résultats | La PLP inclut les filtres et le tri (tiroir sur mobile) |
| Conversion | Fiche produit (PDP), Panier (page + mini-panier latéral), Tunnel de commande | Le tunnel compte comme 1 écran par étape réellement personnalisable |
| Fidélisation | Compte (connexion, création), Suivi de commande, Liste d'envies | La connexion se fait dans un tiroir ou une page |
| Contenu | Landing de campagne, Page marque ou éditoriale, FAQ / livraison et retours | Mode *Persuader* |

L'appareil dominant est presque toujours le mobile en B2C : la **référence de conception est alors
Mobile M**. En B2B, ou pour un back-office, la référence est Laptop L.

## 2. Composants e-commerce à prévoir dans le design system

`ProductCard` (image, marque, nom, prix, prix barré, badge, pastilles de couleur, ajout rapide, favori) ·
`Price` (prix, prix barré, prix de référence, prix unitaire au kilo ou au litre) · `Badge` (Nouveau,
Promo -X %, Stock limité, Rupture) · `VariantSelector` (taille, couleur, avec les indisponibles barrés
et accessibles) · `QuantityStepper` · `AddToCartButton` (états Loading et Added) · `MiniCart` ·
`CartLine` · `FilterPanel` · `SortSelect` · `Pagination` ou `LoadMore` · `Breadcrumb` ·
`ProductGallery` (zoom, miniatures, vidéo) · `Rating` et `ReviewList` · `Reassurance` (livraison,
retours, paiement sécurisé, service client) · `CheckoutStepper` · `AddressForm` · `ShippingMethod` ·
`PaymentMethod` (logos officiels) · `PromoCodeField` · `OrderSummary` · `CookieBanner` · `CookiePreferences` · `ConsentPlaceholder` · `Toast` ·
`SizeGuide` (tableau des mesures et conseil de taille) · `NotifyMeForm` (alerte de retour en stock) ·
`QuickAdd` (choix de taille depuis la carte) · `StickyAddToCart` · `FreeShippingProgress` ·
`MarketSelector` (pays, langue, devise) · `LookList` (compléter le look) · `LoyaltyBlock` (programme
de fidélité dans le panier) · blocs de page configurables (`MediaPush`, `CategoryGrid`, `Story`,
`SEOText`). Propriétés recommandées : `ecommerce-patterns.md` §2.

## 3. États propres au e-commerce (à dessiner)

- **Produit** : en stock, stock limité (par taille : « Plus que 2 articles dans cette taille »),
  rupture (avec « M'alerter du retour en stock » et sa confirmation), précommande, variante
  indisponible, taille unique.
- **Prix** : normal, promotion avec prix de référence, prix dégressif selon la quantité.
- **Panier** : vide (avec suggestions), article ajouté (feedback, mini-panier), code promo valide ou
  refusé, seuil de livraison gratuite (barre de progression en cours et atteinte), client non
  connecté, connecté et membre du programme de fidélité.
- **Global** : header plein, transparent sur un visuel et au retour de scroll ; sélecteur de marché.
- **PLP / recherche** : chargement (squelettes), champ de recherche ouvert avant saisie (recherches
  récentes, tendances), suggestions pendant la saisie, aucun résultat (suggestions, correction
  orthographique), filtres sans résultat, filtres actifs (compteur sur le bouton fixe).

Chaque interaction superposée (ajout rapide, ajouté au panier, guide des tailles, filtres, alerte de
stock) se dessine comme un micro-parcours complet, mobile et desktop : `ecommerce-patterns.md` §1.
- **Tunnel** : erreur de champ, erreur de paiement, adresse non reconnue, confirmation de commande.

## 4. Règles UX e-commerce

S'appuyer sur les recherches du Baymard Institute et de NN/g, citées dans la recherche UX.

- **PDP** : prix, disponibilité, choix de la variante et ajout au panier visibles sans scroll sur
  mobile. Sur mobile, barre d'achat fixe en bas, qui ne masque pas le focus. Délais et frais de
  livraison affichés avant le panier.
- **PLP** : filtres pertinents pour la catégorie, nombre de résultats, filtres actifs visibles et
  retirables, tri explicite.
- **Panier et tunnel** :
  - commande sans compte possible ;
  - nombre de champs minimal, avec autocomplétion de l'adresse ;
  - coût total (livraison et taxes comprises) visible tôt ;
  - pas de distraction dans le tunnel (navigation réduite) ;
  - réassurance près du bouton de paiement.
- **Recherche** : champ visible sur toutes les pages, suggestions dès la première saisie, recherches
  récentes.
- **Performance perçue** : squelettes plutôt que spinners. Images optimisées, voir les règles retina.
- **Animations** : feedback d'ajout au panier, ouverture du mini-panier, changement d'image de la
  galerie. Rien qui retarde l'achat.

## 5. Règles légales et de conformité (France / UE)

Rappels de conception, à faire confirmer par le juriste du client : ce n'est pas un avis juridique.

| Sujet | Règle de conception |
|---|---|
| Accessibilité | **European Accessibility Act**, applicable au e-commerce depuis le 28 juin 2025. Cible WCAG 2.2 AA (couvre le RGAA 4.1.2). |
| Annonce de réduction (directive « Omnibus », en vigueur en France depuis mai 2022) | Une réduction annoncée se calcule par rapport au **prix de référence**, soit le prix le plus bas pratiqué dans les 30 jours précédents. Le composant `Price` prévoit l'affichage de ce prix de référence. |
| Prix | Prix TTC en euros, prix à l'unité de mesure quand il est requis, frais de livraison indiqués avant la commande. |
| Cookies (CNIL) | Bandeau où **refuser est aussi simple qu'accepter** (bouton « Tout refuser » de même niveau), avec un lien de personnalisation. Il ne masque pas le contenu de façon bloquante sans choix possible. Détail : `privacy-and-fonts.md` § 2. |
| Contenus tiers | Carte, vidéo, avis embarqués, chat : `ConsentPlaceholder` tant que la finalité n'est pas acceptée, avec une alternative (adresse en texte, lien externe). |
| Formulaires et compte (RGPD) | Champs minimaux, consentements distincts et décochés (newsletter, SMS, partenaires), jamais liés aux CGU ; mention d'information sous le bouton ; « Télécharger mes données » et « Supprimer mon compte » dans l'espace client. Détail : `privacy-and-fonts.md` §§ 3-4. |
| Polices | Licence web confirmée, fichiers **auto-hébergés** (pas de Google Fonts ni d'Adobe Fonts chargés depuis leurs serveurs). Détail : `privacy-and-fonts.md` § 1. |
| Bouton final de commande | Libellé explicite qui mentionne l'obligation de payer, par exemple « Commander avec obligation de paiement » ou « Payer ». |
| Droit de rétractation | Information sur le délai de 14 jours et sur les retours, accessible depuis la PDP, le panier et le tunnel. |
| Avis clients | Indiquer si les avis sont contrôlés, et comment. |
| Logos de paiement et de marques | Assets officiels, avec leurs règles d'usage (Lucide n'en fournit pas). |

## 6. Plateforme

Demander la plateforme dès le brief : Shopify, Adobe Commerce / Magento, PrestaShop, Salesforce
Commerce Cloud, headless… Ses contraintes s'appliquent au design.

- **Tunnel natif** : souvent peu personnalisable. Par exemple, le checkout Shopify ne se modifie que
  dans les limites de Checkout Extensibility. Ne pas dessiner ce que la plateforme ne permet pas
  d'implémenter, ou le signaler comme option sur mesure. Dessiner alors l'anatomie native du tunnel et
  n'en personnaliser que le branding : `ecommerce-patterns.md` §6.
- **Thèmes à sections** (par exemple Shopify Online Store 2.0) : concevoir l'accueil et les landings
  en sections réutilisables, configurables par le marchand : une propriété de bloc = un réglage du
  schéma de section (`ecommerce-patterns.md` §5).
- **Catalogue varié** : un gabarit de PDP par typologie de produit (textile, chaussures, mobilier,
  look), `ecommerce-patterns.md` §3.
- **Données réelles** : catalogue, nombre de variantes, longueur des noms de produit, photos
  existantes. Les utiliser pour éprouver le design : nom très long, 12 couleurs, aucune photo.
