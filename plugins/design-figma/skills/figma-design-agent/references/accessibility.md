# Accessibilité : WCAG 2.2 AA (cible) et RGAA 4.1.2 (référentiel légal FR)

## Contexte

- **European Accessibility Act** : il s'applique depuis le 28 juin 2025 au e-commerce et aux services
  numériques grand public. Les micro-entreprises en sont exemptées.
- **RGAA 4.1.2** : il repose sur les WCAG 2.1 AA. Le RGAA 5, qui intégrera les WCAG 2.2, est annoncé.
- **Cible** : viser les **WCAG 2.2 AA** couvre le RGAA et anticipe sa prochaine version.

Une grande part de la conformité se joue au design : un défaut créé dans Figma sera implémenté tel quel.

## Perceptible

| Règle | Seuil | Critère |
|---|---|---|
| Contraste du texte | **4,5:1**, ou **3:1** pour le texte large (≥ 24 px, ou ≥ 18,66 px en gras) | 1.4.3 |
| Contraste non textuel : bordures de champs, icônes porteuses de sens, indicateur de focus, éléments de graphique, états sélectionnés | **3:1** | 1.4.11 |
| La couleur ne porte jamais seule l'information : liens soulignés dans le texte courant, erreurs avec icône et texte, statuts avec libellé, graphiques avec motifs ou étiquettes | — | 1.4.1 |
| Texte sur image : voile (scrim) mesuré sur la zone la plus claire de l'image | 4,5:1 | 1.4.3 |
| Redimensionnement : aucun bloc de texte à hauteur fixe (mode « hug ») | zoom à 200 % | 1.4.4, 1.4.12 |
| Reflow : à 320 px de large, ni troncature ni scroll horizontal | 320 px | 1.4.10 |
| Mode sombre : contrastes vérifiés séparément | idem | 1.4.3 |

Calcul : `python3 scripts/palette.py contrast <fg> <bg>`, ou `check <paires.json>` pour un lot.

**Test de reflow** : le frame **Mobile S (320 px)**, l'un des 7 breakpoints, sert de test. Sur sa
capture, il ne doit y avoir ni débordement, ni troncature, ni scroll horizontal.

## Mouvement

| Règle | Critère |
|---|---|
| Pas plus de 3 flashs par seconde | 2.3.1 |
| Tout mouvement automatique de plus de 5 s peut être mis en pause, arrêté ou masqué (carrousels, squelettes en boucle, vidéos d'arrière-plan) | 2.2.2 |
| Alternative en mouvement réduit (`prefers-reduced-motion`), prototypée et documentée | 2.3.3 (AAA, adopté par Decade) |
| Aucune information portée uniquement par le mouvement | 1.3.3 |

## Utilisable

| Règle | Seuil | Critère |
|---|---|---|
| **Focus visible** : variante Focus sur chaque composant interactif, avec un anneau contrasté à 3:1 avec son entourage | anneau ≥ 2 px | 2.4.7 |
| **Focus non masqué** : un header sticky, un bandeau cookies ou une barre basse ne cachent jamais l'élément focalisé | — | 2.4.11 |
| **Taille des cibles**, avec 8 px d'écart entre deux cibles | ≥ 24×24 px, 44×44 px recommandé sur tactile | 2.5.8 |
| **Alternative au glisser** : sliders, carrousels et réordonnancement ont des boutons | — | 2.5.7 |
| Aucun contenu ni aucune action accessible uniquement au survol | — | 1.4.13 |
| Carrousel : bouton pause visible, pas de défilement automatique sans contrôle | — | 2.2.2 |
| Lien d'évitement « Aller au contenu », dessiné dans son état focus | — | 2.4.1 |
| Les modales, menus et parcours en plusieurs étapes ont une sortie (fermer, retour) | — | 2.1.2 |
| Ordre de focus identique à l'ordre visuel | — | 2.4.3 |

## Compréhensible

| Règle | Critère |
|---|---|
| Libellés visibles et cohérents : une même fonction porte le même nom partout | 3.3.2, 3.2.4 |
| Erreurs : cause et correction affichées sous le champ, avec un récapitulatif pour les formulaires longs | 3.3.1, 3.3.3 |
| **Saisie redondante** : ne pas redemander une information déjà fournie dans le parcours | 3.3.7 |
| **Authentification accessible** : collage et gestionnaire de mots de passe autorisés, aucun puzzle cognitif, une alternative (lien magique ou code) | 3.3.8 |
| Aide et contact placés au même endroit sur chaque page | 3.2.6 |
| Langue du contenu : français. Abréviations explicitées. | 3.1.1 |

## Annotations pour les développeurs

Sur les frames de référence **Laptop L** et **Mobile M**, poser des **annotations Dev Mode** avec la propriété `annotations`
de la Plugin API, après avoir vérifié la syntaxe dans `figma-use`. Si elles sont indisponibles, créer à
côté un frame `a11y-annotations-<écran>` avec des repères numérotés.

1. **Titres** : niveaux h1 à h6, un seul h1, aucun niveau sauté.
2. **Repères (landmarks)** : header, nav, main, aside, footer, search.
3. **Ordre de lecture et de focus** : numéroté et identique à l'ordre visuel.
4. **Noms accessibles** des boutons qui n'ont qu'une icône (« Fermer », « Ouvrir le menu »).
5. **Images** : texte alternatif pour celles qui portent du sens, mention « décorative » pour les autres.
6. **Rôles et états** des composants sur mesure : onglets (sélectionné), accordéon (déplié),
   interrupteur (activé), menu (ouvert).
7. **Messages dynamiques** : panier, toasts et erreurs, en région live polite ou assertive.
8. **Modales** : focus piégé à l'intérieur, fermeture par Échap, retour du focus sur le déclencheur.
9. **Champs** : type de saisie (`email`, `tel`…) et attribut `autocomplete`.

## Rappel des principaux critères RGAA 4.1.2 concernés par le design

Images (thème 1), couleurs (3), multimédia (4), tableaux (5), liens (6), structure (9), présentation
(10), formulaires (11), navigation (12). Rattacher chaque constat à son critère WCAG ; le critère RGAA
correspondant figure dans la table de correspondance publiée avec le référentiel.
