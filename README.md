# Decade · plugins Claude Code

Les **skills**, **sous-agents** et **garde-fous** maison de Decade, **variabilisés** pour servir tous les projets.
Deux plugins dans la marketplace `decade` :

| Plugin | Rôle | Version | Documentation |
| --- | --- | --- | --- |
| **decade-front** | Figma de l’agence → audit → Claude Design → maquettes HTML / SCSS / JS ou Next.js | 1.8.10 | ce README, [ONBOARDING.md](ONBOARDING.md) |
| **design-figma** | Équipe d’agents de design e-commerce qui produit le fichier Figma : brief guidé, recherche UX, design system, écrans aux 7 breakpoints, prototype et motion, revue WCAG 2.2 AA, kit design system prêt pour le code | 0.7.0 | [plugins/design-figma/README.md](plugins/design-figma/README.md) |

`design-figma` produit le design en amont ; `decade-front` (ou figma-to-code) l’implémente.

**decade-front, version actuelle : 1.8.10.** Nouveautés et marche à suivre pour un projet déjà démarré : [ONBOARDING.md](ONBOARDING.md), section 1.3 (« Mettre à jour le plugin » et « Quoi de neuf »).

> **Claude Design passe dans Claude.** Le site séparé `claude.ai/design` ferme le **14 décembre 2026** (lecture seule ensuite). Les design systems se créent désormais dans Claude ; ceux créés sur l’ancien site doivent être déplacés (« Move to Claude ») ou exportés avant cette date. Marche à suivre : ONBOARDING, section 1.3. Le plugin 1.9 adaptera l’étape 4 (`/pack-design` crée le design system dans Claude, `/import-ds <lien>` le récupère sans zip).

## Trois niveaux de variables
| Niveau | Où | Qui le maintient | Exemples |
| --- | --- | --- | --- |
| Entreprise | ce dépôt (plugin `decade-front`) | équipe technique Decade | grilles d’audit, conventions de stack, règles UI/UX, garde-fous |
| Type de projet | `skills/decade-brief/presets/*.json` | équipe technique | pages et couches par défaut d’un e-commerce, d’un site vitrine |
| Projet | `decade.config.json` dans chaque dépôt | le pilote | client, lien Figma, stack, pages, seuils, tours de boucle, dossiers protégés |

On améliore une grille ou une convention **une fois**, dans le plugin : tous les projets en profitent à la mise à jour.

## Ce que contient le plugin
```
plugins/decade-front/
  .claude-plugin/plugin.json
  commands/   build-front (démarrage), next-step (en cours), audit, pack-design, import-ds, sync-figma, qa, publish, docs, conso, handoff (+ internes ds-component, page)
  agents/     decade-auditeur, decade-preparateur-design, decade-integrateur,
              decade-controleur-qa, decade-documentaliste, decade-passeur-backend
  skills/     decade-brief, decade-audit-figma, decade-ui-ux, decade-claude-design,
              decade-stack-html, decade-stack-nextjs, decade-qa, decade-motion,
              decade-regles-or, decade-portail (références HTML et Next.js), decade-stack-react,
              decade-guide-pilote (bloc « 🧭 À toi, pilote » et fiches des étapes),
              decade-chiffrage (chiffrage à l’audit, scénarios P50 / P80 / P90),
              decade-modeles (le bon modèle pour chaque tâche, escalade),
              decade-passation-backend (livraison/backend/ pour une équipe ou une IA backend),
              vercel-react-best-practices, vercel-composition-patterns (tiers, MIT, version figée)
  hooks/      hooks.json + guard-bash, guard-files, check-tokens, log-agent,
              etat, guide-session, check-guide, log-tokens, conso (Node, Windows compris)
project-template/   CLAUDE.md, decade.config.json, .claude/settings.json, scripts/loop.(sh|ps1)
```

## Entrées et sorties de chaque étape
| Étape | Commande | Entrées | Sorties |
| --- | --- | --- | --- |
| 1 Démarrer et cadrer | `/build-front <lien Figma>` | lien Figma, réponses du pilote, preset | `decade.config.json`, `BRIEF.md`, backlog |
| 2 Auditer | `/audit` | Figma, config, BRIEF | rapport (scores, décision), retours agence, corrections UX, photo du Figma |
| 3 Préparer | `/pack-design` | Figma, audit, corrections cochées | `design/pack.zip` (tokens, motion, assets, captures, inventaire, règles d’or, prompts) |
| 4 Design system | Claude Design | `pack.zip` | `design/ds-export/` (version, journal, tokens, CSS, composants, README) |
| 5 Composants | `/import-ds` + boucle | `ds-export/`, stack | composants vérifiés, portail et doc à jour |
| 6 Pages | boucle | composants, données de démo | pages vérifiées, reliées au portail |
| 7 Publier | `/qa all`, `/publish` | QA verte, recette du pilote | portail + doc publiés, commandes git |
| Mise à jour | `/sync-figma` | Figma modifié, photo précédente | rapport de changements, retours designer, `pack-maj.zip`, backlog à refaire |

## Le livrable : portail + documentation, identique pour chaque projet
Reprise du projet de référence Intersport, en HTML comme en Next.js (skill `decade-portail`) : un portail qui regroupe toutes les pages par parcours, et une documentation avec démarrage, architecture, guide de marque, tokens, une fiche par composant (règles, exemple vivant, code à copier), pages, JavaScript / SCSS et journal des versions.


Régénérer la doc à tout moment : `/decade-front:docs` (met le projet au kit si besoin, reconstruit, contrôle avec docs:check ; `/decade-front:docs verifier` contrôle sans rien modifier).

Kit de documentation (`decade-portail/doc-kit/`) : mêmes styles que la doc Intersport pour toutes les stacks (seul `_doc-theme.scss` s’adapte au projet), Markdown rendu par un vrai parseur (GFM), code coloré au build (Shiki), et `npm run docs:check` qui bloque toute doc avec du Markdown non rendu, des liens cassés ou un balisage incorrect.

## Trois stacks, choisies au démarrage
La stack est choisie à l’étape 1 (`/build-front`, question obligatoire, sans valeur par défaut) et validée par le pilote avec le BRIEF. `/import-ds` refuse de démarrer tant qu’elle est vide. Elle peut changer sans perte jusqu’à l’étape 4.
| Stack | Quand | Skills chargés | Outils MCP ajoutés par `/build-front` |
| --- | --- | --- | --- |
| `html` | CMS intégré par le backend, stack inconnue, maquettes de validation | decade-stack-html | — |
| `react` | application React sans Next.js (Vite) | decade-stack-react + skills Vercel | Storybook MCP |
| `nextjs` | application cible en Next.js | decade-stack-nextjs (+ react) + skills Vercel | Storybook MCP, Next DevTools MCP |

Skills tiers intégrés au plugin, à version figée et relus (voir `VENDOR.md`) : `vercel-react-best-practices` (performance React / Next.js) et `vercel-composition-patterns` (API des composants). Storybook MCP est en préversion : s’il ne répond pas, l’agent continue sans lui. Storybook lui-même, en revanche, doit tourner pendant les boucles (react, nextjs) : les tests des stories en dépendent, et le script de boucle refuse de démarrer sans lui.

## Tests des composants dans la QA
Chaque story Storybook est jouée comme un test (`npm run test:stories`, fichier `tests/stories.spec.ts` copié par `/build-front`) : la story s’affiche, sa fonction `play` passe, aucun problème d’accessibilité sérieux (axe), aucun débordement, en thème clair et sombre, à la plus petite et à la plus grande largeur. Une ouverture par story, 2 à 5 secondes. Un composant interactif (couche, menu, onglets, formulaire) doit avoir une story `play` qui prouve le clavier, Échap et le retour du focus.

Trois verdicts : **VERT** seulement si chaque contrôle obligatoire a réellement tourné et passe (le rapport liste les commandes et leurs résultats) ; **ROUGE** si un contrôle échoue ; **BLOQUÉ** si un contrôle n’a pas pu tourner. BLOQUÉ arrête la boucle tout de suite et écrit la marche à suivre dans `workflow/STOP-BOUCLE.md`.

## Performance dans la QA
Lighthouse CI (`@lhci/cli`, installé dans le projet) sur le site construit (en Next.js export statique : `out/` servi en local), 3 passages, **en profil mobile** (le mobile fait foi ; `/qa all` mesure aussi l’ordinateur) : score ≥ 85, LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 300 ms, JS ≤ 300 Ko et images ≤ 200 Ko par page. Seuils dans `decade.config.json` → `performance` (avertissement au premier projet, bloquant ensuite). Mesuré dans la boucle des pages (la page vérifiée seulement, en mobile : `npm run perf:page -- <page>`) et par `/qa all` (tout le site, mobile puis ordinateur : `npm run perf` et `npm run perf:desktop`), jamais dans la boucle des composants. 3 passages, seuils vérifiés sur le passage médian. En Next.js, le serveur de mesure utilise le port 4100, pour ne pas gêner `npm run dev` (3000). Sous WSL, et sous Linux sans Chrome, Lighthouse utilise le Chromium de Playwright ; sous WSL, avec un dossier de profil Linux (pas de dossiers `C:\Users\…` dans le projet). Résultats dans `qa/perf.json` (une ligne par page et par appareil), `qa/lighthouse/mobile` et `qa/lighthouse/ordinateur`, et dans la page « Performance » du portail. Diagnostic d’un résultat rouge : Chrome DevTools MCP (optionnel).

## Faire vivre le design system
1. Le designer livre une mise à jour : `/sync-figma` compare le Figma à la photo prise à l’audit (nouveau, modifié, supprimé).
2. Chaque changement passe les **règles d’or** (skill `decade-regles-or`) : conforme, à corriger par le designer, ou écart à valider par le pilote.
3. Le pilote coche ce qui entre ; un pack de mise à jour ne contient que ces composants.
4. Claude Design applique les changements, monte la version et écrit le journal.
5. `/import-ds` ne reprend que les composants changés ; la boucle revérifie ces composants et les pages qui les utilisent.

## Le pilote est toujours guidé
Trois mécanismes, pour qu’à aucun moment le pilote ne se demande « et maintenant ? » :
1. **À l’ouverture** de Claude Code, le hook `guide-session` lit le dépôt et affiche l’étape et la prochaine action (`🧭 Étape 4 sur 7 · Design system → …`).
2. **À la fin de chaque commande**, le bloc « 🧭 À toi, pilote » : fait, à faire maintenant (une seule action), à vérifier, ensuite. Le hook `check-guide` refuse de rendre la main sans lui.
3. **Hors de Claude Code**, une check-list dans le dépôt : `design/pack/GUIDE-ETAPE-4.md` pour Claude Design, `audit/retours-agence.md` en NO-GO, `qa/recette.md` pour la recette. Les boucles finissent par « lance /next-step ».

L’état vient toujours des fichiers (`hooks/etat.js`), pas de la mémoire de Claude : deux pilotes, ou deux sessions, lisent la même chose. Les fiches de chaque étape (fait, vérifie, ne fait pas, terminé quand) sont dans `skills/decade-guide-pilote/fiches.md`.

## Le bon modèle pour chaque tâche (économie de tokens)
Skill `decade-modeles` : le modèle le moins cher qui réussit du premier coup.

| Tâche | Modèle |
| --- | --- |
| Session principale du projet | sonnet (`"model"` dans `.claude/settings.json`) |
| `/decade-front:next-step`, sessions de boucle, documentation | haiku |
| Pack Claude Design, intégration, contrôle QA | sonnet |
| Audit du Figma, règles d’or de `/sync-figma` | opus |
| Dernier tour d’une boucle encore ROUGE | opus (escalade) |

Réglable par projet dans `decade.config.json` → `modeles`. Mesure : hook `log-tokens` (chaque tour, par étape, modèle et agent) et `/decade-front:conso` (rapport comparé au budget `budgetTokens` de la stack). Les permissions refusent aussi la lecture de `node_modules/`, `.next/`, `out/`, `storybook-static/` et `.lighthouseci/`, qui coûtent cher sans rien apporter.

## Comment fonctionnent les agents
1. Le **pilote** (chef de projet et dev backend à la fois) tape `/build-front <lien Figma>` pour démarrer, puis `/next-step` à chaque reprise.
2. La **session principale** lit l’état du dépôt et choisit l’étape. Elle ne fait pas le travail : elle **délègue**.
3. Chaque **sous-agent** démarre avec un contexte neuf, ses **outils limités** et ses **skills préchargés** ; il rend un résumé court.
4. Dans les boucles, **intégrateur → contrôleur QA**, au premier plan : celui qui code n’est jamais celui qui valide. Seul un verdict VERT, prouvé par des commandes réellement lancées, coche le backlog ; au bout de `toursMax` tours, l’écart part dans `workflow/blocages.md` ; un verdict BLOQUÉ arrête la boucle (`workflow/STOP-BOUCLE.md`).
5. Les **hooks** vérifient chaque action, et `log-agent` trace chaque fin de sous-agent dans `workflow/logs/agents.jsonl`.

| Sous-agent | Rôle | Peut | Ne peut pas |
| --- | --- | --- | --- |
| decade-auditeur | scores A et B, go / no-go, retours agence | lire le Figma, écrire dans `audit/` | modifier le code |
| decade-preparateur-design | pack pour Claude Design | écrire dans `design/pack/`, zipper | toucher au code |
| decade-integrateur | composants et pages | écrire le code, lancer `npm run *` (typecheck, lint, tests des stories) | cocher le backlog, pousser |
| decade-controleur-qa | verdict VERT / ROUGE / BLOQUÉ | lancer tests, captures et mesures | modifier un fichier |
| decade-documentaliste | doc, portail, publication préparée | écrire la doc | pousser sur git |
| decade-passeur-backend | passation pour l’équipe ou l’IA backend (`livraison/backend/`) | écrire la passation | modifier les styles, tokens et composants |

## Quatre couches de garde-fous
1. **Permissions** (`.claude/settings.json`) : liste de commandes autorisées, `git push`, `rm -rf` et `.env` refusés.
2. **Hooks** du plugin, actifs même en mode automatique :
   - `guard-bash` bloque `rm -rf`, `git reset --hard`, push forcé, tout `git push`, `curl | sh`, `npm publish`, l’affichage de secrets et la lecture d’un fichier secret en ligne de commande (`cat .env`, `type .npmrc`…) ;
   - `guard-files` bloque les secrets (`.env*`, clés `.pem` `.key` `.p12`, `id_rsa`, `.npmrc`, `.netrc`, `credentials*.json`, `secrets*.json`, `service-account*.json`), l’écriture hors du projet et dans `design/ds-export/` (référence validée) ;
   - `check-tokens` refuse une couleur, une durée ou une courbe d’animation écrite en dur dans un composant et demande un token ;
   - `log-agent` garde la trace de chaque sous-agent ;
   - `guide-session` et `check-guide` garantissent le guidage du pilote (voir plus haut).
3. **Sous-agents à outils limités** : l’auditeur et le contrôleur n’écrivent pas de code ; personne ne pousse.
4. **Humains et bornes** : 4 validations du pilote (BRIEF, audit, design system, recette), relecture des diffs, boucles bornées (`toursMax`, `--max-turns`).

Guide pas à pas pour les équipes : [ONBOARDING.md](ONBOARDING.md).

## Chiffrage (à l’audit)
`/decade-front:audit` classe chaque composant et chaque page (S, M, L, XL, grille sur 12 points), puis `skills/decade-chiffrage/chiffrage.mjs` tire 5 000 scénarios et écrit `audit/chiffrage.md` : délai, travail du pilote et travail d’un dev front classique, en P50, **P80 (date d’engagement)** et P90. Les dépendances externes (écrans attendus, validation client) sont annoncées comme des conditions. Paramètres dans `skills/decade-chiffrage/parametres.json`, à recaler après chaque projet.

## Sécurité : MCP et services utilisés

| Outil | Où | Ce qui passe | Accès |
|---|---|---|---|
| MCP Figma (serveur distant `mcp.figma.com/mcp`, plugin officiel, ou app desktop `127.0.0.1:3845`) | en ligne (ou local) | le fichier Figma du client, avec le compte Figma du pilote | autorisé sans confirmation |
| MCP Storybook | local (`localhost:6006`) | composants du projet | autorisé |
| MCP Next DevTools | local, dépendance du projet (`next-devtools-mcp`, version fixée) | erreurs de build et d’hydratation | autorisé |
| MCP Chrome DevTools | local, dépendance du projet (`chrome-devtools-mcp`, version fixée), désactivé par défaut | traces de performance | confirmation |
| Claude Code (Anthropic) | en ligne | code, contenus Figma lus, rapports | abonnement |
| Claude Design (dans Claude) | en ligne, manuel | le pack déposé par le pilote | manuel |
| GitHub | en ligne | plugin (dépôt privé), projet (push par le pilote), portail sur Pages | `git push` interdit à Claude |
| npm | en ligne | dépendances du projet, à l’installation | — |

- Aucun serveur MCP n’est lancé par `npx -y` ni en `@latest` : chaque serveur est une dépendance du projet, version fixée, sous `package-lock.json`, lancé avec `npx --no-install`.
- Les hooks ne font aucun appel réseau. Lighthouse CI (`@lhci/cli`, dépendance du projet) garde ses rapports en local.
- Le portail publié sur GitHub Pages est **public**, même si le dépôt est privé : accord du client, ou hébergement protégé.
- Skills tiers ([impeccable](https://github.com/pbakaus/impeccable), [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)) : uniquement depuis leur dépôt officiel, à une version précise, relus avant installation (voir ONBOARDING 1.5).
- Règles et sources : [`REGLES-ET-SOURCES.md`](REGLES-ET-SOURCES.md) (où est chaque règle, sur quelle norme elle s’appuie). Composants tiers et licences : [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
- Télémétrie de Claude Code : `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1` si la politique interne l’exige.

## Installation
Pas à pas complet (Windows compris) : [ONBOARDING.md](ONBOARDING.md), « Démarrage express » puis sections 1.1 à 1.4.

**Prérequis** (détail : ONBOARDING, section 1.1) :
- abonnement Claude (Pro au minimum, Max conseillé) avec Claude Code et Claude Design **dans Claude** (création d’un design system ; Enterprise : Artifacts et Design systems à activer par l’administrateur). Le site séparé `claude.ai/design` ferme le 14 décembre 2026 : ONBOARDING, section 1.3, « Claude Design : fin du site séparé » ;
- Node.js 22 (20.11 au minimum), Git, accès en lecture à ce dépôt, Google Chrome (obligatoire sous Windows et macOS ; sous WSL, ou sous Linux sans Chrome, le Chromium de Playwright du projet est utilisé) ;
- **compte Figma avec un siège Dev** (Dev Mode) **ou Full**, attribué par l’administrateur Figma de l’équipe : pas d’abonnement personnel à payer, le siège vient du plan payant de l’équipe (Professional ou plus). Sans ce siège, Figma limite le MCP à 20 appels par mois. Plus l’accès au fichier Figma de l’agence ;
- **serveur MCP Figma branché, une fois par poste**, sous le nom `figma` :
  ```text
  claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp
  ```
  puis dans `claude` : `/mcp` → figma → Authenticate. Test : « Utilise l’outil whoami de Figma ».

Une fois par poste, depuis le dépôt [imzoughi/decade-claude-plugins](https://github.com/imzoughi/decade-claude-plugins) — dans Claude Code, une commande à la fois :
```text
/plugin marketplace add imzoughi/decade-claude-plugins
/plugin install decade-front@decade
/plugin install design-figma@decade
```
(`design-figma` est facultatif : à installer sur les postes qui produisent les maquettes.)

**Figma pour design-figma.** Les deux plugins utilisent le même serveur MCP Figma, branché une fois par poste (commande ci-dessus). Mais design-figma **écrit** dans les fichiers, ce qui demande plus que decade-front :

| | decade-front (lit le Figma) | design-figma (écrit dans le Figma) |
| --- | --- | --- |
| Siège Figma | Dev ou Full | **Full** (un siège Dev n’écrit que dans ses brouillons) |
| Offre Figma | Professional ou plus | Professional ou plus |
| Accès au fichier | lecture | **édition** |
| Serveur | distant ou local (app desktop) | **distant uniquement** (`https://mcp.figma.com/mcp`) : le serveur local n’a pas l’outil d’écriture |

Test : « Utilise l’outil whoami de Figma » doit afficher un siège **Full**. Pas à pas : [ONBOARDING.md](ONBOARDING.md), section 1.7, et [plugins/design-figma/README.md](plugins/design-figma/README.md).
Puis `/exit`, relancer `claude`, vérifier `/plugin` (version, aucune erreur). Mise à jour : `/plugin marketplace update decade`.
Sans accès à GitHub : extraire le zip dans `C:\Users\<toi>\decade-claude-plugins` et utiliser `/plugin marketplace add C:/Users/<toi>/decade-claude-plugins` (ONBOARDING, section 1.3, option B).

Les projets créés depuis `project-template/` déclarent ce dépôt (`extraKnownMarketplaces`) : Claude Code propose d’installer le plugin à un collègue qui ne l’a pas.

Par projet (10 minutes) :
1. Copier le contenu de `project-template/` à la racine du projet.
2. Lancer `claude` : la ligne `🧭 Nouveau projet…` confirme que le plugin est actif.
3. `/decade-front:build-front <lien Figma>` pour démarrer (il revérifie Figma, ton siège et l’accès au fichier), puis `/decade-front:next-step` à chaque étape.

Mettre à jour :
1. Installation depuis GitHub : `/plugin marketplace update decade`. Installation depuis un zip : remplacer d’abord le dossier par le nouveau zip, puis la même commande.
2. Relancer `claude` et vérifier la version dans `/plugin`. La version est montée à chaque livraison (sinon Claude Code garde l’ancienne copie en cache).
3. Projet déjà démarré : copier `project-template/scripts/loop.ps1` et `loop.sh` dans `scripts/` du projet. Le test des stories s’installe au prochain composant ; la configuration Lighthouse (adresses propres au projet dans `performance.routes`), `scripts/perf-page.mjs`, `scripts/serve-static.mjs` et la page Performance du portail au prochain `/qa` ou à la prochaine page de la boucle. Vérifier ensuite `npm run lint` et `npm run perf:page -- <une page>` (ONBOARDING, « Mettre à jour le plugin »).

Boucles : `scripts/loop.sh composants` · `scripts/loop.sh pages` (Windows : `./scripts/loop.ps1 composants`). Stack react ou nextjs : lancer d’abord `npm run storybook` (et `npm run dev` pour Next.js) dans un autre terminal.

## Animations
Les animations font partie du design system : tokens `motion.*` (durées, courbes, distances), un catalogue par composant et trois niveaux pour le mode « réduire les animations » (retirer, adoucir, garder), repris du skill *accessible-animation* d’iart-ai. Tout est défini dans Claude Design, exporté, puis appliqué par l’intégrateur ; le contrôleur QA rejoue les tests en mode réduit. Skill : `decade-motion`.

## Faire évoluer
- Nouvelle règle d’audit, de stack ou d’UI/UX : modifier le skill, monter `version` dans `plugin.json` et `marketplace.json`.
- `design-figma` : même règle (version dans `plugins/design-figma/.claude-plugin/plugin.json`, `marketplace.json` et `CHANGELOG.md` du plugin).
- Nouveau garde-fou : un script dans `hooks/` + une entrée dans `hooks.json`.
- Nouvelle stack (ex. Vue) : un skill `decade-stack-vue` + la valeur `"stack": "vue"`.
- Retour d’expérience d’un projet : l’ajouter dans `skills/decade-stack-*/pieges.md`.
