# design-figma

**Une équipe d'agents de design qui produit dans Figma des interfaces professionnelles, accessibles et
prêtes à coder.**

Vous décrivez un besoin, par exemple « une landing page pour notre offre B2B ». L'équipe enchaîne la
recherche UX, le design system, les écrans et un contrôle qualité indépendant. Elle livre un fichier
Figma structuré pour que le plugin **figma-to-code** l'implémente sans approximation.

Version 0.12.0, par Decade, agence spécialiste du e-commerce.

---

## Ce que fait le plugin

| Étape | Agent | Ce que vous obtenez |
|---|---|---|
| 0. Brief guidé | Lead design + pilote de projet | questionnaire en 7 tours (offre, plateforme, cible, périmètre, marque, direction visuelle, contenus) ; `00-brief.md` avec les implications de design et les points à confirmer avec le client |
| 1. Recherche UX | UX Researcher | personas, parcours, benchmark sourcé, inventaire écrans × états × composants, exigences d'accessibilité |
| 2. Design system | Design System Architect | 2 ou 3 directions visuelles au choix, puis dans Figma : variables (OKLCH, code syntax), styles, composants avec tous leurs états |
| 3. Écrans | UI Designer | écrans aux **7 breakpoints** (320 · 375 · 425 · 768 · 1024 · 1440 · 2560), états (y compris e-commerce : rupture, promo, panier vide…), parcours de focus, annotations d'accessibilité, **exports retina** |
| 3b. Prototype | Motion & Interaction Designer | composants interactifs, parcours navigables (Laptop L et Mobile M), animations des composants et éléments, variante mouvement réduit, fiche motion |
| 4. Revue | Design QA (indépendant) | note sur 40, audit WCAG 2.2 AA / RGAA, constats classés de P0 à P3, jusqu'à 2 boucles de correction |
| 5. Handoff | Lead design | `04-handoff.md`, une page Handoff dans Figma et les liens prêts pour figma-to-code |

Points forts :

- **Accessibilité intégrée dès le design** : WCAG 2.2 AA, qui couvre le RGAA 4.1.2. Pour
  l'e-commerce, l'European Accessibility Act s'applique depuis le 28 juin 2025.
- **Anti « IA générique »** : des standards de typographie, de couleur, d'espace et de rédaction
  inspirés de UI UX Pro Max et d'Impeccable (voir [CREDITS.md](CREDITS.md)).
- **Spécialiste e-commerce** : référentiel Decade appliqué par défaut (écrans types PLP / PDP / panier / tunnel, composants, états, règles Baymard, obligations Omnibus, CNIL et EAA, contraintes de plateforme).
- **Motifs e-commerce dans Figma** (`ecommerce-patterns.md`, d'après la revue Jacadi) : micro-parcours complets (ajout rapide, ajouté au panier, guide des tailles, alerte de stock, filtres), états métier en propriétés de composant, un gabarit de PDP par typologie de produit, premier écran et superpositions dans des frames à hauteur de viewport, blocs de page configurables, tunnel natif, planches documentées lisibles par le client.
- **7 breakpoints standard et retina** : 4 mises en page conçues et 3 dérivées. Exports @2x et @3x, sans écrans dupliqués.
- **Prototype et motion** : interactions, parcours cliquables et animations, avec une alternative en mouvement réduit.
- **Convention de nommage Decade** (`naming-conventions.md`) : un même nom de la variable Figma à la classe CSS ; tokens `famille/rôle/variante/état`, calques de composant nommés qui deviennent éléments BEM, classes de module ou slots Tailwind ; contrôle automatique dans le rapport du kit.
- **Kit design system prêt pour le code**, généré depuis Figma et inspiré de Claude Design : `tokens.css`, squelettes de code selon l'**architecture CSS** du projet (**BEM + ITCSS**, standard Decade ; Tailwind ; CSS Modules), types TypeScript des composants, contrat `components.json`, fiches composants, format DTCG, rapport de synchronisation. Publication possible comme design system navigable sur claude.ai.
- **Navigation native dans Figma** (`file-structure.md`) : couverture, séparateurs de pages, une page par famille de composants avec une section par composant, écrans rangés en sections par parcours ; aucun sommaire à liens à entretenir ; contrôle automatique (`audit-structure.js`).
- **Polices et RGPD** (`privacy-and-fonts.md`) : polices sous licence web et auto-hébergées (jamais Google Fonts ni Adobe Fonts chargés depuis leurs serveurs), bandeau et préférences cookies conformes à la CNIL, contenus tiers sous consentement, consentements distincts dans les formulaires, mentions d'information, « Mes données » dans l'espace client ; vérifiés en revue.
- **Contrat de handoff en 17 points**, aligné sur ce que lit figma-to-code.
- **Icônes Lucide par défaut**, sous licence ISC compatible avec un usage commercial. Elles sont nommées
  comme dans `lucide-react`, ce qui évite l'export SVG côté code.
- **Vous gardez la main** : un checkpoint après la recherche, le choix de la direction visuelle et une
  validation finale. En mode *Direct*, une validation à chaque étape.

---

## Composants

| Type | Nom | Rôle |
|---|---|---|
| Skill | `design-team` | Point d'entrée principal : orchestre tout le process |
| Skill | `design-brief` | Questionnaire guidé de lancement pour le pilote, et questionnaire à envoyer au client |
| Skill | `ux-research-agent` | Rôle UX Researcher, utilisable seul pour cadrer un écran |
| Skill | `figma-design-agent` | Rôles Design System Architect, UI Designer et Design QA |
| Skill | `design-review` | Audit autonome d'un fichier Figma existant |
| Script | `palette.py` | Gammes OKLCH, neutres teintés, contrastes WCAG (Python, sans dépendance) |
| Script | `audit-handoff.js` | Audit structurel du fichier Figma, en lecture seule |
| Script | `audit-components.js` | Audit de l'API des composants (propriétés, collisions, doublons par appareil, état Focus, descriptions), en lecture seule, y compris sur un fichier d'agence |
| Script | `export-design-system.js` et `build-ds-kit.py` | Kit design system : export Figma, puis génération des tokens CSS, des squelettes BEM + ITCSS, Tailwind ou CSS Modules, des types et des fiches composants, contrôle du nommage |
| Script | `lucide.py` et `import-lucide.js` | Icônes **Lucide** par défaut (licence ISC) : recherche, récupération et création des composants `icon/<nom>` dans Figma |
| Agent | `design-lead` | Lead design (orchestrateur) : brief, délégation, checkpoints, handoff ; à lancer comme agent principal (`claude --agent design-figma:design-lead`) |
| Agent | `design-ux-researcher` | UX Researcher : recherche, parcours, inventaire (sans Figma) |
| Agent | `design-ds-architect` | Design System Architect : directions, variables, styles, composants, kit |
| Agent | `design-ui-designer` | UI Designer : écrans, états, breakpoints, exports |
| Agent | `design-motion-designer` | Motion & Interaction Designer : prototype et animations |
| Agent | `design-qa` | Design QA indépendant, en lecture seule |
| Workflow | `design-review.js` | Revue en 6 dimensions parallèles (dont la conformité légale), vérification contradictoire, `05-review.md` |
| Workflow | `design-build.js` | Écrans construits, relus et corrigés un par un, puis prototype |
| Modèles | brief, état partagé, handoff, prompt des sous-agents | Fichiers de travail standardisés |

Le plugin embarque 6 agents (`agents/`, dont l'orchestrateur `design-lead`) et 2 workflows (`workflows/`, à lancer avec l'outil Workflow et
votre accord). Il n'a ni hook ni serveur MCP propre : il s'appuie sur le connecteur Figma de votre compte.

---

## Installation et prérequis

1. **Installer le plugin**, depuis le dépôt [imzoughi/decade-claude-plugins](https://github.com/imzoughi/decade-claude-plugins)
   (marketplace `decade`). Dans Claude Code, une commande à la fois :

   ```text
   /plugin marketplace add imzoughi/decade-claude-plugins
   /plugin install design-figma@decade
   ```

   Puis relancer Claude Code et vérifier la version dans `/plugin`. Mise à jour :
   `/plugin marketplace update decade`. Dans l'app Claude (Cowork), ajouter ce dépôt comme marketplace
   dans les paramètres des plugins, ou ouvrir le fichier `design-figma.plugin` livré en zip.
2. **Brancher Figma** (obligatoire, une fois par poste). Le plugin n'embarque pas d'accès à Figma : il
   passe par le **serveur MCP distant officiel de Figma**, avec votre compte Figma. Voir
   [Accès à Figma](#accès-à-figma) ci-dessous.
3. **Recommandé** :
   - plugin **Figma** (guides `figma-use`, `figma-generate-library`, `figma-generate-design`). Sans lui,
     les agents lisent ces guides directement depuis le connecteur ;
   - plugin **Design** d'Anthropic (synthèse de recherche, critique, revue d'accessibilité, UX writing) ;
   - plugin **figma-to-code** (Decade) pour l'étape suivante.
4. **Optionnel, recommandé pour le rendu** : le skill open source **taste-skill** (MIT), qui donne aux
   agents un niveau d'exigence « site de marque » (une section par écran, produit en grand, rédaction
   sans tics de modèle). Dans Claude Code :

   ```text
   npx skills add Leonxlnx/taste-skill
   ```

   Ses règles sont déjà adaptées dans le plugin (`taste-rules.md`) ; le skill installé ajoute ses
   références détaillées. Il contient des scripts (vérification de pages HTML dans Chrome, recherche de
   photos libres) et un hook de fin de session : le relire avant installation, noter la version
   installée (relue : `tasteskill` 2.5.1, commit `952435f`).
5. **Optionnel** : les skills open source **ui-ux-pro-max** et **impeccable**. Ils sont utilisés
   automatiquement s'ils sont installés.
6. **Conseillé** : connecter un dossier de votre ordinateur. Les fichiers de travail (brief, recherche,
   revue, handoff) y sont enregistrés dans `design-team/<projet>/`.

### Accès à Figma

**Dans Claude Code** (même serveur que le plugin decade-front : s'il est déjà branché, rien à refaire) :

1. Dans un terminal, pas dans `claude` :

   ```bash
   claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp
   ```

2. Lancer `claude`, taper `/mcp`, choisir **figma**, puis **Authenticate**. Dans le navigateur, cliquer
   **Allow access** avec le compte Figma qui a le siège **Full**.
3. Tester : « Utilise l'outil whoami de Figma ». Votre e-mail, votre offre et votre siège s'affichent.

**Dans l'app Claude (Cowork)** : *Paramètres → Connecteurs → Figma*, se connecter, puis demander « Qui
suis-je sur Figma ? ».

**Compte Figma requis** : design-figma **écrit** dans les fichiers (variables, composants, écrans).

| Besoin | Pourquoi |
|---|---|
| Siège **Full** | seul ce siège écrit dans les fichiers partagés. Un siège Dev n'écrit que dans ses brouillons ; View et Collab sont en lecture seule |
| Offre **Professional** ou plus | Starter ne propose pas de siège Full, et limite le serveur à 20 appels par mois ; un projet complet en demande plusieurs centaines. Professional : 200 appels de lecture par jour, 10 par minute. Professional est aussi nécessaire pour publier la bibliothèque du design system |
| Accès en **édition** au fichier | se faire inviter avec l'e-mail affiché par `whoami`, ou dupliquer le fichier dans son espace |
| Serveur **distant** (`https://mcp.figma.com/mcp`) | l'outil d'écriture `use_figma` n'existe que sur le serveur distant : le serveur local de l'app Figma desktop (`127.0.0.1:3845`) ne suffit pas |

Limites et droits relevés le 6 novembre 2026 sur la documentation Figma
([limites d'appels](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/),
[FAQ](https://help.figma.com/hc/en-us/articles/39252411778583-Figma-MCP-server-FAQs)) ; Figma peut les
modifier. L'écriture dans le canevas est gratuite pendant la bêta et deviendra payante à l'usage.

---

## Démarrage rapide

```
Lance l'équipe design pour la page d'accueil de notre nouvelle boutique de cosmétiques bio.
Charte : logo et couleurs dans le dossier Brand. Fichier Figma : nouveau. Mode Direct.
```

```
Audite ce design avant dev : https://www.figma.com/design/XXXX/Maquette?node-id=12-34
```

```
Fais seulement la recherche UX pour un tunnel de commande en 3 étapes.
```

Pour le pas-à-pas complet, voir le **[guide d'utilisation](docs/guide-utilisation.md)**.

---

## Documentation

| Document | Pour qui | Contenu |
|---|---|---|
| [Guide d'utilisation](docs/guide-utilisation.md) | Toute l'équipe | Lancer un projet, les checkpoints, les modes, bien rédiger un brief, exemples |
| [Architecture](docs/architecture.md) | Lead, contributeurs | Rôles, pipeline, fichiers partagés, règles de coordination |
| [Intégration figma-to-code](docs/integration-figma-to-code.md) | Dev front | Contrat de handoff, enchaînement, correspondance des tokens |
| [FAQ et dépannage](docs/faq-depannage.md) | Tous | Problèmes fréquents et solutions |
| [Crédits](CREDITS.md) | — | Sources et licences des principes repris |
| [Changelog](CHANGELOG.md) | — | Historique des versions |
| [Feuille de route](ROADMAP.md) | Lead, contributeurs | Évolutions prévues, dont le socle de composants Base UI |

---

## Limites connues (v0.5.0)

- **Écriture séquentielle** : le connecteur Figma n'accepte qu'une écriture à la fois. Les agents
  Design System et UI travaillent donc l'un après l'autre. Comptez de 20 à 60 minutes selon le
  périmètre.
- **Périmètre** : 3 écrans au maximum par passage (× 7 breakpoints), pour garder une qualité élevée.
- **Animations Figma** : les animations par images clés dépendent de l'activation de l'API motion de Figma sur votre compte. Sans elle, le prototype utilise Smart Animate et les animations sont décrites dans la fiche motion.
- **Vérification du mouvement** : `get_screenshot` montre l'état au repos ; le contrôle passe par un export vidéo échantillonné, qui est lent.
- **Images** : sans assets fournis, des emplacements `img-*` marqués « à fournir » sont créés. La
  génération d'images Figma est possible mais **payante (crédits IA Figma)** : elle demande toujours
  votre accord.
- **Contrôles automatisés** : `audit-handoff.js` ne détecte pas les instances détachées, et les
  annotations Dev Mode dépendent de votre offre Figma. Ces points sont vérifiés visuellement par le QA.
- **Accessibilité** : la revue du design ne remplace pas un audit RGAA du site développé. Elle
  supprime en amont la majorité des défauts.
