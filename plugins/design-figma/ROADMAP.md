# Feuille de route

## Version 1 : périmètre actuel

Process complet en équipe d'agents, référentiel e-commerce, 7 breakpoints, retina, prototype et motion,
accessibilité WCAG 2.2 AA / RGAA, icônes Lucide, handoff pour figma-to-code.

## Évolution proposée : socle de composants Base UI

**Statut** : proposition, à intégrer après la v1. Cette évolution est à mener en même temps que
l'intégration de Base UI dans figma-to-code.

**Pour quels projets** : uniquement les projets React (Next.js, Shopify Hydrogen, headless). Les thèmes
Liquid, Magento Luma ou PrestaShop ne sont pas concernés.

**Ce que ça apporterait**

- Les composants Figma reprennent les noms, les sous-éléments et les états de
  [Base UI](https://base-ui.com) (`@base-ui/react`, 37 composants). On les relie à leur équivalent code
  par Code Connect : figma-to-code réutilise alors les composants au lieu de les reconstruire.
- Le comportement accessible (clavier, focus, attributs d'accessibilité) est assuré par Base UI. La
  revue se concentre sur l'accessibilité visuelle.
- Le design system peut partir d'un kit Figma Base UI ou shadcn/ui, à rhabiller aux couleurs du client.

**Ce qu'il faudra faire**

1. Analyser le kit Figma Base UI de la Communauté : couverture, anatomie, variables, construction,
   licence. Il faut d'abord en dupliquer une copie dans l'espace Figma de Decade.
2. Choisir le socle : Base UI seul avec Tailwind, ou shadcn/ui basé sur Base UI.
3. Ajouter au plugin :
   - la question « socle de composants » dans le brief ;
   - une référence qui aligne chaque composant Figma sur son équivalent Base UI ;
   - une étape Code Connect à la fin du design system.
4. Compléter ce que Base UI ne couvre pas, en priorité pour le e-commerce : carrousel ou galerie
   produit, sélecteur de date (créneau de livraison), fil d'Ariane, notation, pagination, tableau.
5. Prévoir les règles anti « IA générique » pour éviter le rendu shadcn par défaut.

**En attendant** : si un projet React le justifie, le Lead peut **proposer** Base UI au client lors du
brief, et noter ce choix dans `00-brief.md`. Le process v1 reste appliqué tel quel.
