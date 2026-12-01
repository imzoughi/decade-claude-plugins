# Des réponses aux choix de design

Ce fichier traduit chaque réponse du brief en **contraintes concrètes** pour les agents. Le Design System
Architect s'en sert pour ses 2 ou 3 directions, l'UI Designer pour la mise en page, le Motion Designer
pour le niveau d'animation. Si la charte impose une valeur, elle reste prioritaire.

## Personnalité de marque (2 au maximum : la première domine)

| Personnalité | Palette | Typographie | Formes (rayons) | Densité | Images | Animation |
|---|---|---|---|---|---|---|
| Premium et épurée | Neutres teintés, un seul accent sobre, beaucoup de blanc | Serif éditorial ou sans-serif fine pour les titres, grande échelle | 0 à 4 px | Aérée | Grand format, packshots soignés | Sobre, fondus lents |
| Chaleureuse et naturelle | Tons naturels ou pastel, neutres chauds | Sans-serif humaniste (Figtree, Manrope) ou serif doux | 8 à 16 px | Équilibrée | Lifestyle, lumière naturelle | Modérée, douce |
| Audacieuse et colorée | Couleurs vives, 2 accents au plus, contrastes forts | Géométrique affirmée, titres très grands | 12 px et plus, ou angles nets assumés | Équilibrée à dense | Couleurs saturées, graphismes | Expressive (sans rebond) |
| Experte et rassurante | Neutres, bleus ou verts de confiance | Sans-serif nette (Instrument Sans, Onest) | 4 à 8 px | Dense et structurée | Packshots, schémas, détails techniques | Sobre |

Le Design System Architect construit **au moins une direction fidèle à la personnalité dominante** et
une variante qui la pousse plus loin, pour donner un vrai choix.

## Densité

| Réponse | Espacement entre sections (desktop / mobile) | Grille produits (desktop / mobile) | Taille du corps de texte |
|---|---|---|---|
| Aérée, type magazine | 96 / 48 | 3 colonnes / 1 à 2 | 17–18 px |
| Équilibrée | 64 / 40 | 4 / 2 | 16 px |
| Dense, type catalogue | 48 / 32 | 5 / 2 | 15–16 px (jamais moins de 15) |

## Formes

| Réponse | `radius/sm · md · lg` | Boutons |
|---|---|---|
| Arrondies et douces | 8 · 12 · 20 | arrondis (pilule possible) |
| Légèrement arrondies | 4 · 8 · 12 | rayon `md` |
| Angles nets et géométriques | 0 · 2 · 4 | rectangulaires |

## Typographie et couleur

- **Selon la charte** : reprendre la charte telle quelle. Une police payante est à la charge du client
  (licence web).
- **Sans-serif moderne** : Instrument Sans, Onest, Figtree, Plus Jakarta Sans.
- **Serif éditorial pour les titres** : un serif de titrage, Fraunces par exemple, avec un sans-serif
  pour le corps.
- **Géométrique et affirmée** : Outfit, Manrope, DM Sans.
- **Couleur** : appliquer la répartition 60-30-10, des gammes OKLCH et des contrastes AA. « Neutres et
  un accent fort » réserve l'accent aux actions principales et aux promotions.

Exclure Inter et Roboto par défaut (standards §B), sauf si la charte les impose.

## Cible et comportement d'achat

| Réponse | Implications UX |
|---|---|
| Achat réfléchi | Comparaison, caractéristiques détaillées, avis clients mis en avant, guide des tailles, filtres riches |
| Achat d'impulsion | Ajout au panier très visible, achat express (Apple Pay, Shop Pay), mini-panier, ventes croisées |
| Achat récurrent | Recommander à nouveau, historique des commandes, abonnement si prévu, compte mis en avant |
| Achat expert ou sur devis | Prix HT/TTC, commande rapide par référence, demande de devis, documentation technique |
| Professionnels (B2B) | Prix par client, quantités minimales, commande rapide, comptes multi-utilisateurs |
| Jeunes 18–25 ans | Mobile d'abord, paiement fractionné visible, contenus sociaux (sous forme d'avis clients) |
| Clientèle premium | Services (conciergerie, emballage cadeau), visuels très soignés, peu de messages promotionnels |

## Appareil dominant

| Réponse | Référence de conception | Conséquences |
|---|---|---|
| Mobile majoritaire | **Mobile M (375)** conçu en premier | Barre d'achat fixe sur la fiche produit, filtres en tiroir, zone du pouce |
| Mobile et desktop à parts égales | Mobile M et Laptop L conçus en parallèle | — |
| Desktop majoritaire | **Laptop L (1440)** conçu en premier | Méga-menu, comparaison côte à côte |

## Marchés

| Réponse | Conséquences |
|---|---|
| France uniquement | Textes en français, euros TTC |
| France et Europe | Sélecteur de langue et de pays ; prévoir des textes jusqu'à 30 % plus longs (l'allemand notamment) ; tester les libellés longs |
| International | Devises, formats de date et d'adresse, sélecteur de pays, taxes et droits affichés |

## Animation

| Réponse | Ce qui est animé | Tokens `Motion` |
|---|---|---|
| Sobre | Feedback des composants, ouverture des overlays | `fast` 120 · `base` 200 · `slow` 300 |
| Modéré | Plus les transitions de page, l'ajout au panier, l'apparition des sections | `fast` 150 · `base` 250 · `slow` 400 |
| Expressif | Plus des animations de marque (hero, galerie), avec 2 éléments animés par vue au maximum | `fast` 150 · `base` 300 · `slow` 500 |

Dans tous les cas : pas de rebond, une alternative en mouvement réduit, et au plus 3 flashs par seconde.

## Ton

| Réponse | Rédaction de l'interface |
|---|---|
| Vouvoiement chaleureux | « Ajoutez au panier », « Votre panier est vide : découvrez nos nouveautés » |
| Vouvoiement sobre et expert | Formulations courtes et factuelles, sans exclamation |
| Tutoiement complice | « Ton panier », messages légers, humour avec parcimonie (jamais dans les erreurs de paiement) |

## Technique de style (kit design system)

Toujours produits : `tokens.css`, `typography.css`, `tokens.dtcg.json`, `components.json`. Le profil
ajoute la convention de nommage du code et ses squelettes (créés une fois, jamais écrasés).

| Réponse | Profil (`build-ds-kit.py --profile`) | En plus dans le kit |
|---|---|---|
| BEM + ITCSS (standard Decade) | `bem-itcss` | `scss/` en 7 couches ITCSS et `main.scss` ; un `_components.<bloc>.scss` BEM par composant (`c-bloc`, `__élément`, `--modificateur`, `.is-état`) |
| Tailwind CSS | `tailwind` | `tailwind.preset.js` (v3 `presets`, v4 `@config`) ; un `<comp>.variants.ts` (cva) par composant |
| CSS Modules | `css-modules` | un `<Comp>.module.css` par composant (`.root`, parties en camelCase, `data-*`) |
| À définir | `css` | rien de plus ; un profil pourra être généré plus tard sans retoucher Figma |
| Autre (Sass sans BEM, thème existant…) | `css` + `--targets scss` | `_tokens.scss` (variables Sass et mixin de breakpoints) |

Dans tous les profils, **les calques internes des composants Figma doivent être nommés** en kebab-case
(`label`, `icon`, `price-reference`) : ce sont eux qui deviennent les éléments BEM, les classes de
module ou les slots Tailwind.

## Visuels, contenus, fonctionnalités

- **Packshots** : fond neutre homogène, ratio constant (4:5 ou 1:1) sur la PLP.
- **Lifestyle** : cadrages qui laissent la place au texte. Contrôler les contrastes sur image.
- **Mix** : packshot en image principale, lifestyle au survol ou dans la galerie.
- **Génération par IA** : payante, et seulement avec l'accord du client.
- **Fonctionnalités** : chaque fonctionnalité cochée ajoute ses composants et ses états à l'inventaire de
  la recherche. Exemples : `Rating` et `ReviewList` pour les avis, `WishlistButton` pour la liste
  d'envies, `StorePicker` et la disponibilité en magasin pour le click & collect.
