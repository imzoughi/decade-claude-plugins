# Handoff : <projet>

## Fichier

- **URL** :
- **fileKey** :
- **Revue QA** : score <xx>/40, constats ouverts : <P2 n, P3 n> (voir `05-review.md`)
- **Version Figma nommée** : `v<version du kit> · <date> · <objet>`

## Changements depuis la livraison précédente

À remplir à partir de la deuxième livraison. Un renommage ou une suppression casse le code : toujours
l'annoncer ici.

| Composant | Ajouté / modifié / renommé (ancien nom → nouveau) / supprimé | Pages touchées |
|---|---|---|

## Écrans

| Écran | Breakpoint | Node ID | Lien |
|---|---|---|---|
| <Écran> | Mobile S (320) · dérivé | | `https://www.figma.com/design/<fileKey>/?node-id=<id avec - au lieu de :>` |
| <Écran> | **Mobile M (375) · référence** | | |
| <Écran> | Mobile L (425) · dérivé | | |
| <Écran> | Tablet (768) | | |
| <Écran> | Laptop (1024) | | |
| <Écran> | **Laptop L (1440) · référence** | | |
| <Écran> | 4K (2560) · dérivé | | |

Si le projet utilise Tailwind, correspondance proposée : base 320 · `xs` 375 · `sm` 425 · `md` 768 · `lg` 1024 · `xl` 1440 ·
`2xl` 2560 (voir `breakpoints-retina.md`).

## États dessinés (Mobile M et Laptop L)

| Écran | Empty | Loading | Error | E-commerce (rupture, promo, panier vide, erreur de paiement…) | Focus-walkthrough (Laptop L) |
|---|---|---|---|---|---|

## Prototype et motion (détail dans `03b-motion.md`)

| Parcours | Laptop L | Mobile M | Mouvement réduit |
|---|---|---|---|
| <Parcours> | `https://www.figma.com/proto/<fileKey>/?node-id=<id>&starting-point-node-id=<id>` | | |

API motion de Figma : activée | non activée (animations décrites, non animées dans Figma).

## Exports retina

- Écrans et états : PNG @2x (4K en @1x). Dans Figma, *Fichier → Exporter* (⇧⌘E) pour tout exporter
  en lot.
- Photos : @1x, @2x et @3x (mobile), sources vérifiées à au moins 2× la taille d'affichage.
- Logos et icônes : SVG.

## Kit design system (`design-system/`, version <n>)

À lire en premier par figma-to-code : `README.md` (règles d'usage), `components.json` (contrat),
`components/index.d.ts` (props), `icons.json`. À importer : `tokens.css`, `typography.css`.
Profil CSS : <bem-itcss | tailwind | css-modules | css> ; squelettes : <`scss/main.scss` et
`scss/6-components/` | `tailwind.preset.js` et `components/*/*.variants.ts` | `components/*/*.module.css`>.
Noms de code par composant : `components.json` → `naming`. Rapport de synchronisation : `sync-report.md`. Design system navigable sur
claude.ai : <lien ou « non publié »>.

## Tokens

| Variable Figma | Code syntax | Valeur / alias |
|---|---|---|

Tokens `Motion` : durées, easing, alternative en mouvement réduit.

## Polices

| Famille | Graisses utilisées | Licence web | Fichiers fournis par | Hébergement | Sous-ensembles | À précharger |
|---|---|---|---|---|---|---|

Pile de repli : `<famille>, <famille> Fallback, system-ui, sans-serif` (métriques ajustées avec
`size-adjust`). Format WOFF2, `font-display: swap`. Aucune police chargée depuis un CDN tiers.

## Données personnelles et consentement

| Service tiers | Finalité | Catégorie de consentement | Substitut sans consentement |
|---|---|---|---|
| <Google Maps> | carte du magasin | contenus tiers | adresse en texte + lien « Itinéraire » |

- Bandeau : `CookieBanner` <node ID>, préférences : `CookiePreferences` <node ID>, lien « Gestion des
  cookies » dans le pied de page.
- Formulaires : consentements distincts et décochés, mention d'information (texte à faire valider par le
  DPO du client).
- Espace client : « Télécharger mes données », « Supprimer mon compte » <node IDs>.

## Composants

| Composant | Node ID (set) | Propriétés | États |
|---|---|---|---|

## Icônes (Lucide)

| Composant Figma | Code (`lucide-react`) | Tailles utilisées |
|---|---|---|
| `icon/shopping-cart` | `import { ShoppingCart } from 'lucide-react'` | 20, 24 |

Licence : Lucide, ISC (© Lucide Icons and Contributors). Les icônes issues de Feather sont aussi sous MIT
(© Cole Bemis). Mention à reprendre dans les mentions tierces du site.

## Assets

| Calque (= nom de fichier) | Format d'export | Statut (prêt / à fournir) |
|---|---|---|

Côté figma-to-code : dans Figma, faire **Fichier → Exporter** (⇧⌘E) pour exporter en lot tous les
assets qui ont un réglage d'export.

## Accessibilité

- **Plan des titres** :
- **Repères (landmarks)** :
- **Ordre de focus** (tâche clé) :
- **Textes alternatifs** :
- **Régions live** :
- **Modales** :
- **Champs** (type, autocomplete) :

## Écarts connus et décisions ouvertes

-

## Lancer figma-to-code

> Implémente ce design avec figma-to-code, aux 7 breakpoints : Mobile S <lien>, Mobile M <lien>,
> Mobile L <lien>, Tablet <lien>, Laptop <lien>, Laptop L <lien>, 4K <lien>. Fiche motion : 03b-motion.md.
> Repo : <repo>. Les tokens Figma reprennent les noms du code (voir la table ci-dessus).
