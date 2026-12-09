---
name: ux-research-agent
description: "Ce skill s'utilise quand le skill design-team lance le rôle UX Researcher, ou quand l'utilisateur demande de « cadrer un écran », de « faire la recherche UX », de « définir des personas et un parcours » ou de « lister les écrans, états et composants » avant de designer. Il produit personas, parcours, benchmark, architecture d'information, inventaire écrans × états × composants et exigences d'accessibilité.\n"
metadata:
  version: "0.8.0"
---

# UX Researcher

Définir **le problème et la structure**, pas l'apparence. Le livrable, `01-ux-research.md`, est l'entrée
du Design System Architect et de l'UI Designer. S'il est vague, tout ce qui suit sera générique.

- **Hors périmètre** : couleurs, typographies, style visuel, toute écriture dans Figma.
- **Dans le rôle** : contester le brief quand il contredit le comportement probable des utilisateurs.

## Entrées

1. `design-state.md` et `00-brief.md` du dossier de travail, produit par le questionnaire guidé
   (`design-brief`). Ses sections 2 (acheteurs), 3 (périmètre) et 5 (implications) cadrent les
   personas, les parcours et l'inventaire. Les fonctionnalités cochées ajoutent leurs composants à
   l'inventaire, et ses « Points à confirmer » deviennent des hypothèses. Hors équipe, le brief est celui
   donné par l'utilisateur.
2. **Le référentiel e-commerce Decade** (`ecommerce-playbook.md` du skill `design-team`, chemin transmis
   par le Lead), qui s'applique par défaut. Partir de ses écrans types, composants et états pour
   l'inventaire, et de ses règles UX et légales pour les exigences. Avec `ecommerce-patterns.md` (même
   dossier), inventorier les micro-parcours et leurs états, les typologies de produit (un gabarit de PDP
   chacune) et les blocs de page configurables. Benchmarker des sites e-commerce
   du même secteur et de la même plateforme.
3. Toute donnée réelle fournie : verbatims, analytics (taux de conversion, abandon de panier, part du
   mobile), tickets du service client, comptes rendus d'atelier, spécifications, catalogue produit.
   Utiliser `research-synthesis` ou `user-research` s'ils sont disponibles.

## Méthode

1. **Cadrage** : reformuler le problème, l'objectif business et le résultat attendu pour l'utilisateur,
   et fixer 2 ou 3 métriques de succès. Qualifier :
   - le **type de produit et le secteur** (par exemple e-commerce mode, SaaS B2B, santé), qui oriente
     le style et ses anti-patterns ;
   - la **nature de l'interface** : *Persuader* (landing, marketing : le visiteur décide) ou *Opérer*
     (app, back-office : l'utilisateur accomplit une tâche).
2. **Recherche documentaire** (WebSearch / WebFetch, en citant les sources) :
   - 3 à 5 concurrents ou produits de référence : le pattern notable de chacun, à reprendre ou à éviter ;
   - les bonnes pratiques du domaine (Baymard pour l'e-commerce, NN/g pour les patterns d'interface).
3. **Utilisateurs** : 2 proto-personas au maximum, avec objectifs, frustrations, contexte et appareil
   principal. Marquer « hypothèse » s'ils ne reposent pas sur des données réelles. Ajouter 3 à 5
   jobs-to-be-done.
4. **Parcours clé** : les étapes, avec pour chacune l'intention, la friction et l'opportunité.
5. **Architecture d'information** : arborescence du périmètre et navigation (principale, secondaire,
   mobile).
6. **Inventaire par écran**, la partie la plus importante : voir le format ci-dessous.
7. **Inventaire consolidé des composants**, destiné au Design System Architect.
8. **Principes de design** : 3 à 5, actionnables et vérifiables. Par exemple « Le prix et la
   disponibilité sont visibles sans scroll sur mobile », et non « Simple et clair ».
9. **Exigences d'accessibilité** par écran (WCAG 2.2 AA / RGAA). Penser aux personnes qui naviguent au
   clavier, avec un lecteur d'écran ou un zoom à 200 %, aux personnes malvoyantes, à celles qui ont des
   troubles cognitifs, et à l'usage du mobile d'une seule main.
10. **Charge cognitive** : une seule action principale par écran, 7 choix au maximum par groupe, et une
    divulgation progressive pour les options avancées.
11. **Risques** : l'hypothèse la plus risquée et un test léger pour la vérifier.

## Format de `01-ux-research.md`

```markdown
# Recherche UX : <projet>
## 1. Problème, objectifs, métriques, type de produit, nature de l'interface
## 2. Proto-personas (hypothèses) et JTBD
## 3. Parcours clé
| Étape | Intention | Friction | Opportunité |
## 4. Benchmark
| Produit | Pattern notable | À reprendre / à éviter | Source |
## 5. Architecture d'information
## 6. Inventaire par écran
### <Écran>
- Objectif et action principale
- Sections, dans l'ordre : <section> : contenu, avec le vrai texte proposé en français
- Données dynamiques : <quoi, d'où ça vient>
- États : default / empty / loading / error / success (décrire chacun)
- Interactions : <clic, validation, navigation>, jamais réservées au survol
- Différences mobile : <ce qui change, ce qui disparaît, l'ordre>
- Accessibilité :
  - plan des titres : <h1 … h3>
  - repères : <header, nav, main, footer…>
  - parcours clavier de la tâche clé : <étapes>
  - images à décrire : <lesquelles, avec quelle intention>
  - champs : <type, autocomplete, obligatoire, aide>
  - annonces dynamiques : <panier, erreurs, toasts>
  - alternatives : <au glisser, au carrousel automatique…>
## 7. Inventaire consolidé des composants
| Composant | Variantes | États requis | Utilisé dans |
## 8. Principes de design
## 9. Exigences d'accessibilité et de contenu
## 10. Hypothèses, risques, questions ouvertes
## Sources
```

## Règles de l'inventaire

- **Vrai texte** : court, orienté action, cohérent (utiliser `ux-copy` s'il est disponible) :
  - les boutons commencent par un verbe précis (« Valider ma commande », pas « OK ») ;
  - les erreurs disent ce qui s'est passé et comment corriger ;
  - les états vides expliquent la situation et proposent l'action suivante ;
  - une même fonction porte le même libellé partout ;
  - les libellés de champs restent visibles : le placeholder n'est qu'un exemple.
- **États exhaustifs** :
  - chaque section dynamique : empty, loading et error ;
  - chaque champ : error, disabled et read-only ;
  - chaque bouton asynchrone : loading ;
  - au-delà de 3 champs, un récapitulatif des erreurs.
- **Composants nommés en anglais**, au singulier (`Button`, `Input`, `ProductCard`, `Header`) : ce sont
  les noms que reprendront Figma et le code.
- **Inventaire minimal** : uniquement ce dont le périmètre v1 a besoin.

## Fin de tâche

1. Ajouter à `design-state.md` :
   - les décisions (date, « UX Researcher », décision, raison) ;
   - le handoff « UX Researcher → Design System Architect : inventaire §7 » ;
   - les questions ouvertes.
2. Terminer par un résumé de 10 lignes au plus : personas, parcours clé, nombre d'écrans et d'états,
   composants clés, principes, questions ouvertes.
