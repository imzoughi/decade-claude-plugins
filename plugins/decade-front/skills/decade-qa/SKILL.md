---
name: decade-qa
description: Contrôles qualité Decade (build, tests d’interaction, captures multi-largeurs, accessibilité, règles du BRIEF) et format du rapport. À utiliser pour vérifier un composant, une page ou tout le projet.
---
# QA Decade

Largeurs : `decade.config.json` → `breakpoints`.

| Contrôle | Commande | Vert si… |
| --- | --- | --- |
| Build, lint, types, doc | `npm run check` (se termine par `npm run docs:check`) | aucune erreur |
| Documentation | `npm run docs:check` (`scripts/check-docs.mjs`, kit `decade-portail`) | VERT : aucun Markdown non rendu, aucun HTML échappé affiché, aucun bloc de code vide, aucun lien interne cassé, un seul h1 par page ; styles du kit présents (`.doc-shell`) |
| Stories (react, nextjs) | `npm run test:stories` (`tests/stories.spec.ts` du skill ; filtre : `-- -g "<Composant>"`) | chaque story s’affiche, sa fonction play passe, aucun problème axe sérieux, aucun débordement, en clair et en sombre, à la plus petite et à la plus grande largeur ; Storybook doit tourner. Une ouverture par story (environ 2 à 5 s) ; une seule fois par tour et par agent |
| Interactions | `npm run test:ui` (html : obligatoire ; react, nextjs : parcours de page) | couches, menus, filtres, formulaires, clavier, Échap, focus OK |
| Captures | `npm run shots` | ni débordement, ni texte coupé, ni chevauchement, cartes de même hauteur |
| Accessibilité | axe via Playwright | aucun problème sérieux ; contraste ≥ 4,5:1 |
| Mouvement | `npm run test:ui` en mode réduit émulé | niveaux du catalogue respectés, pause sur tout défilement auto, rien de bloqué |
| Performance | boucle des pages : `npm run perf:page -- <page>` (mobile, fait foi) ; `/qa all` : `npm run perf` puis `npm run perf:desktop` (ordinateur) | LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 300 ms, score ≥ 85, JS ≤ 300 Ko, images ≤ 200 Ko par page (seuils de `performance` dans la config) |
| Code React (react, nextjs) | lecture | règles CRITICAL et HIGH de `vercel-react-best-practices` respectées ; pas d’empilement de booléens (`vercel-composition-patterns`) |
| Erreurs Next.js (nextjs) | Next DevTools MCP `get_errors` | aucune erreur de compilation, d’exécution ou d’hydratation |
| Règles du BRIEF | lecture | casse, police des titres, boutons, icônes conformes |

## Performance : quand et comment
- Outil : `@lhci/cli`, dépendance de développement du projet (installée par `/build-front`), qui pilote le Chrome du poste (sous Linux et WSL, le Chromium de Playwright). Serveur de mesure sur le port 4100 en Next.js, pour laisser `npm run dev` (3000) ouvert (react : `vite preview` sur 4173 ; html : `dist/` servi par Lighthouse CI). Les rapports restent en local (`qa/lighthouse/mobile`, `qa/lighthouse/ordinateur`), jamais d’envoi vers un stockage public.
- **Le mobile fait foi** : Google classe les sites sur leur version mobile, et la plupart des visites e-commerce se font sur téléphone. `perf/lighthouserc.cjs` utilise le profil mobile de Lighthouse (4G lente, processeur ralenti) ; `perf/lighthouserc.desktop.cjs` mesure l’ordinateur, à titre d’information, mêmes seuils.
- Mesure sur le site **construit** (html : `dist/` ; nextjs : `next build` puis `next start`, ou en export statique `out/` servi par `scripts/serve-static.mjs`, basePath compris ; react : `vite build` puis `vite preview`), 3 passages ; les seuils sont vérifiés sur le passage médian (`aggregationMethod: "median-run"`).
- Chemins mesurés : `performance.urls` dans la config s’il est rempli (ex. `["/", "/panier"]`), sinon `/<page>` pour chaque page de `pages` (html : `/<page>.html`). Une page qui ne vit pas sous `/<page>` a son chemin dans `performance.routes` (ex. `{ "compte-commandes": "/compte/commandes" }`) : jamais de table de routes écrite dans `lighthouserc.cjs`. `npm run perf:page -- <page>` ne mesure que cette page.
- Dans la boucle des **pages** : la page vérifiée, en mobile seulement. Dans `/qa all` : toutes les pages, en mobile puis en ordinateur. Jamais dans la boucle des composants.
- On mesure ce que le front maîtrise (affichage, stabilité, poids) : les données sont fictives, pas de test serveur ni d’API.
- `performance.bloquant` vaut false au premier projet (avertissement), puis true ; on resserre les seuils projet après projet.
- Résultat : `qa/perf.json` (une ligne par page et par appareil : `page`, `appareil` (`mobile` ou `ordinateur`), score, LCP, CLS, TBT, poids JS, poids images, `ok`), repris par la page « Performance » du portail. Une ligne sans `appareil` (ancienne mesure) est une mesure ordinateur.
- Navigateur : `lighthouserc.cjs` choisit seul le Chromium de Playwright sous WSL (et sous Linux sans Chrome), sauf si `CHROME_PATH` est défini. Sans cela, sous WSL, Lighthouse lancerait le Chrome de Windows, qui crée des dossiers `C:\Users\…\lighthouse.xxxx` dans le projet.
- **Projet démarré avant la 1.8.9** (à faire avant toute autre mise à jour de la performance) :
  1. Si l’ancien `lighthouserc.cjs` donne des chemins propres au projet (table de routes, ex. `/compte/commandes`), reporte-les dans `performance.routes` de `decade.config.json`. Ensuite, remplace `lighthouserc.cjs` et `lighthouserc.desktop.cjs` par ceux du skill, sans fusion à la main : toute adaptation passe par la config. Si l’ancien fichier contient une autre adaptation que des chemins, garde-la et note-la dans le rapport.
  2. Next.js en export statique (`output: "export"`) : copie `perf/serve-static.mjs` dans `scripts/` s’il manque.
  3. Scripts npm : `perf` (`lhci autorun --config=./lighthouserc.cjs`), `perf:desktop`, `perf:page` (avec `scripts/perf-page.mjs` copié depuis le skill).
  4. Page Performance du portail : sans colonne « Appareil », reprends celle du skill `decade-portail` (nextjs : `src/app/docs/performance/page.tsx` ; html : `docs/templates/performance.njk` et la lecture de `qa/perf.json` dans `tools/build-docs.mjs`). Sinon, les lignes mobile et ordinateur d’une même page s’affichent sans qu’on puisse les distinguer.
  5. Vérifie : `npm run lint` passe, puis `npm run perf:page -- <une page>` mesure la bonne adresse (pas de 404).
- Projet démarré avant la 1.8.8 : copie `perf/perf-page.mjs` dans `scripts/`, ajoute le script `perf:page` (`node scripts/perf-page.mjs`), et dans `lighthouserc.cjs` le filtre `DECADE_PERF_PAGES` et `aggregationMethod: "median-run"`, en gardant les adaptations du projet.
- Projet démarré avant la 1.8.7 : si `lighthouserc.cjs` utilise le port 3000 ou n’a pas le bloc `chromeFlags` (WSL), reprends ces deux réglages du skill (port 4100, second dossier de profil sous WSL) en gardant les adaptations du projet.
- Projet démarré avant la 1.8.6 : si `lighthouserc.cjs` n’a pas la fonction `chromePath()` du skill, ajoute-la (avec `chromePath` dans `collect`) en gardant les adaptations du projet.
- Projet démarré avant la 1.8.5 : si `lighthouserc.desktop.cjs` manque, copie-le depuis le skill et ajoute le script `perf:desktop` ; si `lighthouserc.cjs` force `preset: "desktop"`, retire ce réglage (et range ses rapports dans `qa/lighthouse/mobile`) en gardant les adaptations du projet (routes, port).
- Un résultat ROUGE se diagnostique avec Chrome DevTools MCP (trace de performance) par l’intégrateur, jamais par le contrôleur.

## Verdict
- **VERT** seulement si chaque contrôle obligatoire a réellement tourné et passe. Obligatoires pour un composant (react, nextjs) : typecheck, lint, stories ; pour une page : en plus build, captures, performance ; pour `/qa all` : tout le tableau.
- **ROUGE** : un contrôle a tourné et échoue.
- **BLOQUÉ** : un contrôle obligatoire n’a pas pu tourner (commande refusée, Storybook injoignable, script manquant). Ce n’est pas un tour de correction : la boucle s’arrête et le pilote règle l’environnement. Une relecture du code ne remplace jamais un contrôle.

## Rapport
`qa/qa-<cible>-tour<N>.md` (boucles) ou `qa/qa-<cible>.md` : verdict, tableau (contrôle, statut, détail), section **Preuves** (chaque commande lancée et sa dernière ligne de résultat), puis ce qui reste rouge. Le contrôleur ne corrige jamais : il décrit l’écart et la correction attendue. La session principale écrit le rapport (le contrôleur n’a pas d’outil d’écriture).

## Sources et licences
Où sont les règles et sur quoi elles s’appuient : `REGLES-ET-SOURCES.md` à la racine du dépôt. Licences des projets cités : `THIRD-PARTY-NOTICES.md`.
- Outils : axe-core (MPL-2.0), Playwright (Apache-2.0), Lighthouse CI (Apache-2.0) ; seuils LCP et CLS = Core Web Vitals, autres seuils = choix du plugin.
