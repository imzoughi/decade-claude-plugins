# Interactions, prototype et animations (mode motion)

Le Motion & Interaction Designer rend le design **vivant et démontrable** : composants interactifs,
parcours navigables, animations des composants et des éléments. Il produit aussi une **fiche motion**
que le code peut implémenter telle quelle.

Charger `figma-use`, plus `figma-use-motion` pour les animations par images clés. À défaut, lire les
ressources MCP `skill://figma/figma-use/SKILL.md` et `skill://figma/figma-use-motion/SKILL.md`.
Vérifier dans `figma-use` (référence de la Plugin API) la syntaxe exacte des réactions, des points de
départ et des overlays avant d'écrire.

## 1. Entrées

- `01-ux-research.md` : parcours clé (§3), interactions par écran (§6), principes.
- `02-design-system.md` : tokens `Motion`, composants et leurs variantes `State`.
- `03-ui-screens.md` : frames des 7 breakpoints, états, overlays (modales, tiroirs, toasts).
- Périmètre du prototype donné par le Lead (par défaut : 1 parcours pour l'offre Essentiel, 2 pour le
  Standard, tous pour le Complet).

## 2. Composants interactifs

Dans chaque jeu de variantes interactif (Button, Link, Input, Card cliquable…), poser des réactions
sur la variante Default :

| Déclencheur | Action | Variante cible | Transition |
|---|---|---|---|
| `WHILE_HOVERING` | `CHANGE_TO` | `State=Hover` | Smart Animate, `motion/duration/fast` (150 ms), ease-out |
| `WHILE_PRESSING` | `CHANGE_TO` | `State=Pressed` | Smart Animate, 100 ms |
| `ON_CLICK` (champ) | `CHANGE_TO` | `State=Focus`, puis `Filled` | Smart Animate, 150 ms |

Points d'attention :

- **Focus clavier** : Figma n'a pas de déclencheur pour le focus clavier. Le focus est montré dans le
  frame `Focus-walkthrough` et dans les annotations.
- **Bouton en chargement** : `ON_CLICK` → `Loading`, puis `AFTER_TIMEOUT` (800 ms) → état de succès,
  si la variante existe.
- **Pas de décalage de mise en page** pendant les changements d'état (standards, §G).

## 3. Prototype navigable

Pour chaque parcours du périmètre, sur **Laptop L** et **Mobile M** :

1. Relier les écrans dans l'ordre du parcours : `ON_CLICK` → `NAVIGATE` sur le CTA ou le lien
   concerné. Le retour se fait avec l'action `BACK`.
2. **Overlays** : modale centrée avec fond assombri, tiroir glissé depuis le bord, toast en bas de
   l'écran (en bas à droite sur desktop), fermeture à l'extérieur et par un bouton visible.
3. **Points de départ** : un par parcours et par breakpoint, nommés `Parcours <nom> · Laptop L` et
   `Parcours <nom> · Mobile M` (propriété `flowStartingPoints` de la page).
4. **Variante en mouvement réduit** : un point de départ supplémentaire,
   `Parcours <nom> · Mobile M · mouvement réduit`, qui utilise des transitions `INSTANT` ou des
   fondus de 100 ms au plus.

### Transitions par type

Valeurs alignées sur les tokens `Motion`, durées en secondes dans l'API :

| Situation | Transition | Durée | Easing |
|---|---|---|---|
| Page vers page | `DISSOLVE`, ou `SMART_ANIMATE` si des éléments sont partagés | 250 ms | ease-out |
| Ouverture d'un tiroir ou d'un panier latéral | `MOVE_IN` depuis le bord | 300 ms | ease-out |
| Fermeture d'un tiroir | `MOVE_OUT` | 200 ms (environ 65 % de l'entrée) | ease-in |
| Ouverture d'une modale | `DISSOLVE`, plus un léger scale si le prototype le permet | 200 ms | ease-out |
| Toast | `MOVE_IN` par le bas, puis `AFTER_TIMEOUT` à 4 s et `CLOSE` | 200 ms | ease-out |
| Onglets, accordéon | `SMART_ANIMATE` | 200 ms | ease-in-out |

## 4. Animations des composants et des éléments (images clés)

Elles nécessitent l'API motion de Figma, qui peut être désactivée. Au premier message
« … is not a supported API » : **s'arrêter**, ne pas réessayer, garder le prototype en Smart Animate
et décrire les animations dans la fiche motion.

| Animation type | Propriétés | Durée | Remarques |
|---|---|---|---|
| Squelette de chargement | opacité 0,6 → 1 → 0,6, en boucle | 1,2 s | les boucles de plus de 5 s doivent pouvoir être arrêtées (WCAG 2.2.2) ; désactivée en mouvement réduit |
| Ajout au panier | scale 0,95 → 1 sur le bouton, badge du panier +1 (translation Y et opacité) | 150 ms + 200 ms | retour visuel immédiat |
| Apparition des sections au scroll | translation Y 16 → 0 et opacité 0 → 1, décalage de 40 ms | 300 ms | 1 ou 2 éléments par vue au maximum |
| Notification (toast) | translation Y 24 → 0 et opacité | 200 ms | sortie à 130 ms |
| Ouverture d'un menu | opacité et scale 0,98 → 1, depuis le déclencheur | 150 ms | — |

Animer uniquement des descendants, jamais le frame de premier niveau. N'utiliser que la translation,
la rotation, l'échelle et l'opacité.

## 5. Règles (standards §I et accessibilité)

- Durées et easing tirés des tokens `Motion`. Une sortie dure environ 60 à 70 % de l'entrée.
- Pas de rebond ni d'élastique. Toute animation exprime une cause et un effet.
- Jamais plus de **3 flashs par seconde** (WCAG 2.3.1).
- Tout mouvement automatique de plus de 5 s peut être mis en pause (WCAG 2.2.2).
- Aucune information portée uniquement par le mouvement.
- Toujours une alternative `prefers-reduced-motion` (WCAG 2.3.3), documentée et prototypée.
- Pas de parallaxe ni de zoom en plein écran sur le parcours d'achat.

## 6. Vérification

- `get_screenshot` ne montre que l'état au repos.
- Pour les animations par images clés, faire un seul `export_video` d'un frame de premier niveau
  (petite taille, 5 images par seconde, qualité basse), en extraire 4 à 6 images avec `ffmpeg`, puis
  corriger en une passe. L'export vidéo est lent : 1 ou 2 rendus au maximum.
- Contrôler la liste des réactions par un `use_figma` en lecture seule (`reactions` de chaque nœud
  interactif et de chaque frame) : aucune destination manquante, chaque parcours va jusqu'au bout.

## 7. Livrable `03b-motion.md`

```markdown
# Interactions et motion : <projet>

## Prototypes
| Parcours | Breakpoint | Point de départ | Lien |
|---|---|---|---|
| Achat | Laptop L | Parcours Achat · Laptop L | https://www.figma.com/proto/<fileKey>/?node-id=<id>&starting-point-node-id=<id> |

## Composants interactifs
| Composant | Déclencheur | Variante cible | Durée (token) | Easing |

## Transitions
| De → vers | Type | Durée (token) | Easing | Mouvement réduit |

## Animations
| Élément | Propriétés (de → à) | Durée | Délai / décalage | Easing | Boucle | Alternative réduite |

## Limites
- API motion activée : oui | non (dans ce cas, animations décrites mais non animées dans Figma)
```

Côté code, figma-to-code implémente ces animations avec `figma-implement-motion` (outil
`get_motion_context`), en suivant cette fiche.
