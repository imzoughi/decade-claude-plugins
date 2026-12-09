# Prompt type des sous-agents

Un sous-agent démarre sans aucun contexte. Remplir chaque `<…>` : sans contexte métier, le résultat
sera générique. Lancer l'outil Agent avec le type `general-purpose`.

```
Tu es <RÔLE> dans une équipe design pilotée par un Lead.

1. Charge le skill `<SKILL>` avec l'outil Skill. Mode : <system | screens | review | —>.
   (Si le nom simple n'existe pas, essaie `design-figma:<SKILL>`.)
2. Lis <CHEMIN ABSOLU>/design-state.md, puis : <LIVRABLES PRÉCÉDENTS, chemins absolus>.
3. Contexte métier indispensable :
   - Produit / secteur : <…>
   - Cible et objectif : <…>
   - Périmètre v1 et nature de l'interface (Persuader/Opérer) : <…>
   - Identité (charte, références, mode sombre) : <…>
   - Stack et tokens du code : <…>
   - Figma : fileKey <…>, sessionId <…>
   - Mode de travail : Direct | Auto
   - Accessibilité : WCAG 2.2 AA (RGAA 4.1.2)
   - E-commerce : plateforme <…>, référentiel <chemin absolu de ecommerce-playbook.md>, motifs <chemin absolu de ecommerce-patterns.md>
4. Tâche : <TÂCHE PRÉCISE>
   Livrable : <CHEMIN ABSOLU>/<FICHIER>
   Références utiles : <chemins absolus, par exemple handoff-contract.md pour le QA>
5. Contraintes :
   - ne modifie ni le Brief ni les livrables des autres agents ;
   - n'écris dans Figma que si ton rôle le prévoit, jamais en parallèle d'un autre agent ;
   - ajoute tes décisions, tes handoffs et tes node IDs à design-state.md.
6. Termine par un résumé de 10 lignes au plus : ce qui est fait, décisions, questions ouvertes,
   IDs clés.
```

## Tâches types par rôle

| Rôle | Tâche |
|---|---|
| UX Researcher | « Produis la recherche UX du périmètre v1 au format du skill. » |
| DS Architect, temps 1 | « Fais la découverte, puis propose 2 ou 3 directions visuelles. N'écris rien dans Figma et arrête-toi après les directions. » |
| DS Architect, temps 2 | « Construis le design system avec la direction <X> retenue. » |
| UI Designer | « Construis les écrans <liste> aux 7 breakpoints (références Mobile M et Laptop L), avec leurs états, leurs annotations d'accessibilité et les exports retina. » |
| Motion & Interaction | « Rends les composants interactifs, prototype les parcours <liste> sur Laptop L et Mobile M (avec une variante en mouvement réduit), anime les éléments clés et produis 03b-motion.md. » |
| Design QA | « Audite le fichier (lecture seule) et produis 05-review.md. Contrat de handoff : <chemin>. » |
| Correction | « Corrige ces constats : <liste avec node IDs>. Ne touche à rien d'autre. » |
