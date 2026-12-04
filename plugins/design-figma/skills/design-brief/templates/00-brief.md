# Brief design : <client> · <projet>

> Brief produit avec le questionnaire guidé, le <date>, par <pilote>. Les valeurs suivies de ⚠ sont des
> hypothèses à confirmer avec le client.

## 1. Projet

- **Client / marque** :
- **Offre** : Essentiel | Standard | Complet
- **Type de projet** : refonte | création | landing ou opération | évolution
- **Plateforme** : Shopify | Adobe Commerce | PrestaShop | Headless React | autre
- **Objectifs prioritaires** :
- **Indicateurs connus** : conversion <x %>, part du mobile <x %>, abandon de panier <x %>
- **Échéance** :
- **Interlocuteur décisionnaire** :
- **Liens** : site actuel, charte, Figma existant, repo

## 2. Acheteurs

- **Secteur** :
- **Cible** :
- **Appareil dominant** : mobile | équilibré | desktop → référence de conception : Mobile M | Laptop L
- **Comportement d'achat** : réfléchi | impulsion | récurrent | expert ou devis
- **Marchés** : France | France et Europe | international

## 3. Périmètre

| Lot | Écrans | Parcours prototypé |
|---|---|---|
| | | |

- **Nature de l'interface** : Persuader | Opérer (déduite des écrans)
- **Mode de validation** : Direct | Auto
- **Fichier Figma** : nouveau | existant (lien)
- **Hors périmètre / prochaines étapes** :

## 4. Préférences de design (réponses)

| Sujet | Réponse |
|---|---|
| Charte | complète · partielle · aucune · en refonte |
| Liberté créative | faire évoluer · respect strict · carte blanche |
| Personnalité | |
| Ton | |
| Densité | |
| Formes | |
| Typographie | |
| Couleur | |
| Visuels | |
| Animation | |
| Mode sombre | |
| Références aimées / à éviter | |
| Contenus | |
| Photos | |
| Fonctionnalités spécifiques | |
| Existant code | |
| Architecture CSS | BEM + ITCSS (standard Decade) · Tailwind · CSS Modules · à définir |
| Socle de composants (projets React) | Base UI · shadcn/ui sur Base UI · non concerné |

## 5. Implications pour les agents

Traduction de `answers-to-design.md`, une ligne par sujet :

- **Directions visuelles** : <palette, typographie, rayons, densité attendus ; au moins une direction
  fidèle à la personnalité dominante>
- **Typographie** : <familles pressenties, échelle>
- **Rayons** : `radius/sm · md · lg` = <valeurs>
- **Densité** : espacement entre sections <x / y>, grille produits <x / y colonnes>
- **Référence de conception** : <Mobile M | Laptop L>
- **UX e-commerce** : <implications du comportement d'achat et de la cible>
- **Animation** : niveau <sobre | modéré | expressif>, tokens `Motion` <valeurs>
- **Rédaction** : <vouvoiement ou tutoiement, ton>
- **Inventaire** : composants ajoutés par les fonctionnalités <liste>
- **International** : <langues, devises, libellés longs>
- **Kit design system** : profil `--profile <bem-itcss | tailwind | css-modules | css>` (convention de
  nommage du code et squelettes, voir `naming-conventions.md`)

## 6. Standards Decade (non négociables)

- Accessibilité WCAG 2.2 AA (couvre le RGAA 4.1.2), EAA pour l'e-commerce
- 7 breakpoints (320 · 375 · 425 · 768 · 1024 · 1440 · 2560), exports retina
- Icônes Lucide, logos de paiement et de marques officiels
- Conformité e-commerce : prix de référence (Omnibus), cookies (CNIL), bouton de commande explicite
- Polices sous licence web et auto-hébergées ; RGPD dans les écrans : bandeau et préférences cookies,
  substituts des contenus tiers, consentements distincts, mentions d'information, « Mes données »
  (`privacy-and-fonts.md`)
- Revue qualité indépendante, d'au moins 30/40

## 7. Points à confirmer avec le client

- [ ] <sujet> : hypothèse retenue <valeur>, à confirmer avant le <date>
