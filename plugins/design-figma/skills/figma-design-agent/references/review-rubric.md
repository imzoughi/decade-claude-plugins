# Grille de revue (mode review, Design QA)

Juger sans complaisance un travail que l'on n'a pas conçu. Travailler en lecture seule.

## Collecte

1. `get_screenshot` des deux références (Mobile M et Laptop L), de leurs états, puis des 5 autres
   breakpoints, en vérifiant en particulier Mobile S (reflow) et 4K (conteneur maximal).
2. `get_metadata` de la page `Écrans` et des pages `Composants · <Famille>`, puis
   `scripts/audit-structure.js` (structure native du fichier, `file-structure.md`).
3. `get_variable_defs` sur le frame Laptop L.
4. `use_figma` avec `scripts/audit-handoff.js`, puis `scripts/audit-components.js` (une page
   `Composants · <Famille>` par appel), en lecture seule et après avoir chargé `figma-use`. Pour un
   fichier hors pipeline, renseigner `CONFIG.pageId` dans les deux scripts (`get_metadata` sans nodeId
   liste les pages).
5. `python3 scripts/palette.py check <paires.json>` sur toutes les paires texte/fond et non-texte
   relevées.

## 1. Critique notée sur 40

Noter chaque heuristique de Nielsen de 0 à 4 :

| Note | Signification |
|---|---|
| 4 | exemplaire |
| 3 | bon, défauts mineurs |
| 2 | problèmes notables |
| 1 | problèmes graves |
| 0 | absent ou cassé |

1. Visibilité de l'état du système
2. Correspondance avec le monde réel
3. Contrôle et liberté de l'utilisateur
4. Cohérence et standards
5. Prévention des erreurs
6. Reconnaissance plutôt que rappel
7. Flexibilité et efficacité
8. Esthétique et design minimaliste
9. Aide à reconnaître, diagnostiquer et corriger les erreurs
10. Aide et documentation

## 2. Parcours des personas

Chaque proto-persona réalise sa tâche clé, étape par étape. Noter les frictions, les impasses et les
hésitations probables.

## 3. Charge cognitive

- Nombre de choix par écran.
- Regroupement et divulgation progressive.
- Une seule action principale.
- Cohérence des libellés.

## 4. Qualité visuelle

Vérifier les standards A à J (`quality-standards.md`) et chercher les marqueurs du §B. Donner le verdict
du test « IA générique », en citant les marqueurs détectés.

## 5. Audit d'accessibilité

Parcourir `accessibility.md` en entier :

- recalculer soi-même tous les contrastes (texte, non-texte, texte sur image, mode sombre) ;
- vérifier les annotations, le reflow, les variantes Focus et les tailles de cible.

## 6. Interactions, prototype et motion

En suivant `motion-prototyping.md` §5 et §6 :

- chaque parcours du périmètre va jusqu'au bout sur Laptop L et Mobile M ;
- une variante en mouvement réduit existe ;
- les durées et l'easing viennent des tokens ;
- ni rebond ni flash de plus de 3 fois par seconde ;
- chaque boucle peut être mise en pause ;
- `03b-motion.md` est complet.

## 7. E-commerce

Si le projet est marchand, vérifier le référentiel e-commerce (`ecommerce-playbook.md`) :

- écrans et états propres au e-commerce (rupture, promo, panier vide, erreur de paiement) ;
- informations clés de la PDP visibles sans scroll sur mobile ;
- prix de référence affiché pour les réductions (Omnibus) ;
- bandeau cookies conforme à la CNIL ;
- bouton final de commande explicite ;
- contraintes de la plateforme respectées (tunnel natif dessiné dans son anatomie) ;
- micro-parcours complets jusqu'à leur état final (ajout rapide, ajouté au panier, guide des tailles,
  alerte de stock, filtres actifs) et premier écran `Above-the-fold` des PDP sur Mobile M
  (`ecommerce-patterns.md` §1 et §4, skill `design-team`) ;
- états métier en propriétés de composant, pas en calques masqués ni en copies (§2) ;
- un gabarit de PDP par typologie de produit du catalogue (§3).

Un micro-parcours sans état final, ou une PDP dont le premier écran mobile ne montre pas le prix, la
variante et l'ajout au panier, est un **P1**.

Polices et RGPD, pour tout projet : checklist § 6 de `privacy-and-fonts.md` (skill `design-team`,
chemin transmis par le Lead) : licence et auto-hébergement des polices, bandeau et préférences cookies,
substituts des contenus tiers, consentements des formulaires, mentions d'information, « Mes données »,
interfaces trompeuses, données réelles dans les maquettes.

Un manquement légal est au moins un **P1**.

## 8. Design system et kit

Vérifier :

- **adoption** : `designSystemAdoption` (audit) d'au moins 95 % sur les écrans ;
- **instances détachées** : aucune (`possibleDetachedInstances`) ;
- **kit à jour** : `sync-report.md` sans élément « À corriger » ;
- **nommage** : section « Nommage non conforme » vide (`naming-conventions.md`), calques internes des
  composants nommés en kebab-case, squelettes du profil du brief présents (`scss/`, `*.module.css` ou
  `*.variants.ts`) ;
- **notes d'usage** : présentes sur chaque token sémantique ;
- **documentation** : `README.md` et fiches composants sans TODO.
- **structure du fichier** : `scripts/audit-structure.js` renvoie `ok: true` (ordre des pages et
  séparateurs, une page par famille, une section par composant, écrans en sections par parcours,
  aucun calque de navigation à liens ; `file-structure.md`).

- **API des composants** (`audit-components.js`) :
  - `interactiveWithoutFocus` est un **P0** (WCAG 2.4.7) ;
  - `interactiveWithoutState`, `genericVariantValues`, `caseDuplicateProperties` et
    `duplicateComponentNames` sont des **P1** (props ou composants devinés ou en collision dans le code) ;
  - `genericPropertyNames`, `propertyNamedAfterComponent`, `devicePrefixedComponents`,
    `missingDescriptions`, `tooManyVariants` et `smallTextStyles` sont des **P2**, regroupés en un
    constat systémique avec leur nombre.

- **structure des calques** (`audit-handoff.js`) : aucun `groupsInLayout`, `hiddenLayers`,
  `possibleSpacers`, `unboundSpacing`, `unboundRadius`, `unboundShadows`, `textStyleOverrides` ni `autoLineHeight` ;
  chaque `possibleUiScreenshots` est confirmé ou levé sur capture.

Une adoption inférieure à 95 %, une instance détachée ou une variable sans code syntax est un **P1**.
Un Group de mise en page, un calque masqué, un spacer, une capture d'interface confirmée ou un espacement
non lié est un **P1** : le code généré en hérite tel quel. Une surcharge de style de texte ou un
interlignage « Auto » est un **P2**.
Un écart de structure du fichier est un **P2** (un composant hors de sa page de famille, un écran hors
section, un calque de navigation à liens).
Un nom non conforme est un **P2**, et un **P1** s'il casse la correspondance avec le code (collision,
calque de composant non nommé qui devient un élément deviné).

## 8b. Taste

Suivre la checklist §8 de `taste-rules.md` (et `copy-tells.md` du skill `design-taste-frontend` s'il est
installé). Ajouter une section « Taste » à `05-review.md`. Un écart flagrant (page « template », mots
bannis en série, effets sur une boutique) est un **P1** ; un écart isolé, un **P2**.

## 9. Contrat de handoff

Vérifier les 17 points de `handoff-contract.md` (chemin transmis par le Lead), avec les résultats de
`audit-handoff.js` : 7 breakpoints, exports retina, résolution des images.

## Gravité

| Niveau | Définition | Exemples |
|---|---|---|
| **P0** bloquant | échec d'accessibilité AA, tâche clé impossible, contrat de handoff rompu | contraste de 3,1:1 sur le corps de texte, pas de variante Focus, valeurs en dur généralisées |
| **P1** majeur | dégrade fortement l'usage ou la qualité perçue | hiérarchie confuse, marqueurs « IA générique » flagrants, état Error manquant |
| **P2** mineur | gêne localisée | espacement incohérent, libellé ambigu |
| **P3** finition | polish | alignement optique, micro-copie |

**Seuil de livraison** : aucun P0, aucun P1 d'accessibilité, et un score d'au moins 30/40.

## Format de `05-review.md`

```markdown
# Revue design : <projet> (passe n°<n>)

## Verdict
- Score : <xx>/40. Livrable : oui | non (raison)
- Test « IA générique » : réussi | échoué (<marqueurs>)

## Notes par heuristique
| # | Heuristique | Note | Justification |

## Parcours des personas
## Charge cognitive

## Constats
| ID | Gravité | Écran / node ID | Constat | Critère WCAG / RGAA | Correction attendue | Mode responsable |
|---|---|---|---|---|---|---|
| R-01 | P0 | Accueil / 12:34 | … | 1.4.3 | … | system |

## Contrat de handoff
| # | Exigence | OK / KO | Preuve |

## Contrastes vérifiés
| Texte | Fond | Ratio | Seuil | OK |
```

Le reviewer rapporte et ne modifie jamais le fichier.
