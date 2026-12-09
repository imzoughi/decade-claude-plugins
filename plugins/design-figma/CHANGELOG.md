# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions en
[SemVer](https://semver.org/lang/fr/).

## [0.12.0] - 2026-12-09

Bonnes pratiques tirées de la revue du fichier Jacadi (mode enfant, Shopify).

### Ajouté
- `skills/design-team/references/ecommerce-patterns.md` : comment dessiner dans Figma ce que demande
  le référentiel e-commerce.
  - Micro-parcours marchands en rangées d'états, mobile et desktop côte à côte : sélecteur de marché,
    header au retour de scroll, recherche instantanée, filtres actifs, ajout rapide, ajouté au panier,
    guide des tailles, alerte de retour en stock, compléter le look, panier selon le client.
  - États métier en propriétés de composant (`Availability`, `Surface`, `Tone`, `Show …`, `Has …`).
  - Un gabarit de PDP par typologie de produit (textile, chaussures, mobilier, look).
  - Premier écran et superpositions dans des frames à hauteur de viewport.
  - Écrans assemblés à partir de blocs configurables (réglages du schéma de section).
  - Anatomie du tunnel natif Shopify et ce qui se personnalise.
  - Planches documentées lisibles par le client (`Doc / Header`, `Doc / Swatch`, spécimens).
  - Écarts relevés à ne pas reproduire.
- `scripts/audit-components.js` : audit en lecture seule de l'API des composants (`Property 1`,
  options `Frame N`, propriété au nom du composant, booléens en double par la casse, composants
  homonymes, doublons `D-` / `M-`, composant interactif sans `State` ou sans Focus, descriptions
  manquantes, plus de 30 variantes, styles de texte de moins de 12 px). Fonctionne sur un fichier
  hors pipeline avec `CONFIG.pageId`. Testé sur le fichier Jacadi (226 composants).
- `breakpoints-retina.md` : frames à hauteur de viewport (375 × 667, 1440 × 800) pour le premier
  écran (`Above-the-fold`) et les superpositions.
- `file-structure.md` : § 2b planches documentées ; micro-parcours en sections imbriquées.

### Modifié
- `audit-handoff.js` : option `CONFIG.pageId` pour les fichiers hors pipeline.
- `build-ds-kit.py` : les composants `Doc / *` sont exclus du kit.
- `ecommerce-playbook.md` : composants (`SizeGuide`, `NotifyMeForm`, `QuickAdd`, `StickyAddToCart`,
  `FreeShippingProgress`, `MarketSelector`, `LookList`, `LoyaltyBlock`, blocs de page), états
  (stock faible par taille, taille unique, client connecté et fidélité, header, recherche avant
  saisie, filtres actifs), plateforme (tunnel natif, catalogue varié).
- `naming-conventions.md` : pas de préfixe d'appareil (propriété `Viewport`), propriétés d'états
  métier, booléens `Show` / `Has`, composants `Doc /`, contrôles de `audit-components.js`.
- `review-rubric.md` : collecte avec `audit-components.js` et `pageId`, gravités de ses constats
  (Focus manquant = P0), contrôles e-commerce (micro-parcours, premier écran, typologies).
- Contrat de handoff, point 5 : états métier en propriétés, descriptions, `audit-components.js`.
- Skills `design-review`, `figma-design-agent`, `design-team`, `ux-research-agent`, agents, modèle de
  prompt, workflow `design-review` et `docs/architecture.md` : nouveaux référentiel et script.

## [0.11.0] - 2026-12-04

Polices et RGPD.

### Ajouté
- `skills/design-team/references/privacy-and-fonts.md` : référentiel appliqué à tout projet.
  - Polices : licence (OFL, commerciale, services en ligne), **auto-hébergement** obligatoire
    (jugement LG München I du 20 janvier 2022 sur Google Fonts), WOFF2, sous-ensembles, repli aux
    métriques ajustées, section Polices du handoff.
  - Cookies (CNIL) : « Tout refuser » de même niveau, croix = refus, préférences désactivées par
    défaut, lien permanent dans le pied de page, choix conservé 6 mois.
  - Contenus tiers (carte, vidéo, avis, chat) : composant `ConsentPlaceholder` avec alternative.
  - Formulaires : minimisation, consentements distincts et décochés, jamais liés aux CGU, mention
    d'information sous le bouton.
  - Espace client : préférences de contact, « Télécharger mes données », « Supprimer mon compte ».
  - Interfaces trompeuses à proscrire, checklist de revue, sources CNIL.
- Contrat de handoff : **point 17** « Polices et RGPD » (17 points au lieu de 16).
- Workflow `design-review` : 6e dimension « conformité légale ».
- Brief : tour 7b enrichi (source des polices, outil de consentement) ; standards Decade du brief
  complétés.

### Modifié
- Référentiel e-commerce : lignes Contenus tiers, Formulaires et compte, Polices ; composants
  `CookiePreferences` et `ConsentPlaceholder`.
- `quality-standards.md` (hébergement des polices), `review-rubric.md` (checklist RGPD),
  template `04-handoff.md` (polices détaillées, section « Données personnelles et consentement »).
- Agents : le Lead transmet `privacy-and-fonts.md` ; règles ajoutées au UX Researcher, au Design
  System Architect, à l'UI Designer et au QA.

## [0.10.0] - 2026-12-04

Vrais sous-agents et workflows multi-agents.

### Ajouté

- `agents/design-lead.md` : l'orchestrateur (opus), à lancer comme agent principal de la session
  (`claude --agent design-figma:design-lead`) : brief avec le pilote, délégation aux 5 agents de rôle
  (outil Agent restreint à ces agents), checkpoints, workflows, handoff.
- Docs : guide d'utilisation (deux façons de lancer un projet, tableau des agents, workflows, exemples) et FAQ (orchestrateur lancé en sous-agent, agents absents, consommation des workflows) mis à jour.
- `agents/` : 5 agents de rôle, chacun avec son rôle, son modèle, ses outils, son skill préchargé et le
  format du résumé rendu au Lead :
  - `design-ux-researcher` (sonnet, sans Figma, WebSearch / WebFetch) ;
  - `design-ds-architect` (opus, mode system) ;
  - `design-ui-designer` (opus, mode screens) ;
  - `design-motion-designer` (sonnet, mode motion) ;
  - `design-qa` (opus, mode review et `design-review`, lecture seule).
- `workflows/design-review.js` : revue en 5 dimensions parallèles, vérification contradictoire des P0 et
  P1, rapport `05-review.md` et corrections par rôle.
- `workflows/design-build.js` : écrans construits un par un, relus et corrigés (2 boucles au plus), puis
  prototype ; écritures Figma strictement séquentielles.

### Modifié

- `design-team` : le tableau de l'équipe donne le `subagent_type` de chaque rôle ; la section « Lancer
  les sous-agents » utilise les agents du plugin (repli sur `general-purpose` + `subagent-prompt.md`) ;
  nouvelle section « Workflows multi-agents ».
- `docs/architecture.md` : agents et workflows.

## [0.9.0] - 2026-12-04

Contrôles issus de la comparaison avec le support « Figma to Code » de Jacadi (21 points P1).

### Ajouté

- `audit-handoff.js` : neuf nouvelles catégories. `groupsInLayout` (Group qui contient du texte, un
  frame ou une instance), `hiddenLayers` (calque masqué, seulement le plus haut d'une branche),
  `possibleSpacers` (rectangle ou frame vide sans remplissage dans un Auto Layout), `possibleUiScreenshots`
  (image au nom évocateur ou en bandeau pleine largeur de 120 px de haut au plus, à confirmer sur
  capture), `unboundSpacing` et `unboundRadius` (gap, padding et rayons non liés à une variable),
  `unboundShadows` (ombre hors style d'effet),
  `autoLineHeight` (interlignage « Auto ») et `textStyleOverrides` (style de texte surchargé : taille,
  police, interlignage, approche).
- Tokens `z/<rôle>` (z-index) : convention de nommage et famille `zindex` dans `build-ds-kit.py`
  (valeur sans unité, `$type: number` en DTCG).
- Contrat de handoff : point 16 « Livraison versionnée » (version nommée dans l'historique Figma avec
  `figma.saveVersionHistoryAsync`, aucun composant publié renommé ni supprimé sans annonce).
- `04-handoff.md` : sections « Changements depuis la livraison précédente » et « Polices ».

### Modifié

- Contrat de handoff : points 2 (Groups, spacers, calques masqués), 3 (ombres en styles d'effet liés à
  des variables, z-index, breakpoints, styles de texte sans surcharge, interlignage explicite), 7 (aucune
  capture d'interface) et 14 (polices et version sur la page `Handoff`).
- `quality-standards.md` : licence web des polices et interlignage explicite.
- `review-rubric.md` : gravité des nouvelles catégories (P1, ou P2 pour les surcharges de texte).
- `design-team` : la phase Handoff crée la version nommée et remplit les changements.

## [0.8.0] - 2026-12-03

Norme de structure et de navigation **native** des fichiers Figma, issue de la refonte Intersport.

### Ajouté

- `figma-design-agent/references/file-structure.md` : la norme. Pages dans l'ordre `Couverture`,
  séparateur, `Directions`, `Fondations`, une page `Composants · <Famille>` par famille, `Icônes`,
  séparateur, `Écrans`, `Motifs`, séparateur, `Prototype`, `Handoff`, `_Assets` ; chaque composant seul
  dans une section à son nom ; écrans dans une section `<Lettre> · <Parcours>` ; couverture 1920 × 960
  en vignette ; aucun calque de navigation à liens (sommaire, barres, index). Extraits de code pour
  ranger composants et écrans dans leurs sections.
- `scripts/audit-structure.js` : contrôle en lecture seule de cette structure (`ok: true` attendu),
  validé sur le fichier Intersport.
- Contrat de handoff : point 15 « Structure native du fichier ». Grille de revue : écart de structure
  = P2.

### Modifié

- `import-lucide.js` : icônes sur la page `Icônes`, dans une section « Icônes » (page créée si besoin ;
  ancienne page `Components` encore reconnue).
- `export-design-system.js` : lit toutes les pages `Composants · <Famille>` et `Icônes` (charge chaque
  page), ajoute le champ `family` à chaque composant, signale un composant hors section ; ancienne page
  `Components` encore reconnue.
- `audit-handoff.js` : audite la page `Écrans` (ancienne page `Screens` encore reconnue).
- `figma-design-agent`, `design-team`, `review-rubric.md`, `handoff-contract.md`, `design-state.md`,
  `architecture.md`, `guide-utilisation.md` : anciens noms de pages (`Cover`, `Foundations`,
  `Components`, `Screens`) remplacés par la structure native.

## [0.7.1] - 2026-12-01

Leçons de la page d'accueil de la démo Lap & Layer (première page Persuader construite avec les règles taste).

### Ajouté

- `taste-rules.md` §2 « Dans Figma » : hero à hauteur d'écran, sections desktop en auto-layout avec
  `minHeight`, vide comblé en agrandissant les images, contrôle sur capture aux 7 breakpoints, un style
  par breakpoint pour le moment typographique.
- `figma-design-agent` : cadre d'image des cartes en `lockAspectRatio()` (ratio tenu dans les instances) ;
  `combineAsVariants` seulement depuis la page des composants.
- `figma-design-agent` : Figma renvoie les descriptions échappées en HTML ; ne jamais faire
  `description += …`, réécrire le texte complet.

### Corrigé

- `export-design-system.js` : un calque répété sous des parents de même nom (lignes d'un tableau) n'est
  plus signalé comme doublon.

## [0.7.0] - 2026-12-01

### Ajouté

- **taste-skill** (Leonxlnx, MIT) comme skill compagnon recommandé : `npx skills add Leonxlnx/taste-skill`.
  - `figma-design-agent/references/taste-rules.md` : ses règles reformulées pour Figma et en français
    (nature de l'activité, une section par écran sur les pages Persuader, bords égaux, produit en
    grand, une image par section, mots et tournures de modèle à bannir, survols et moments), avec un
    arbitrage explicite face aux standards Decade (accessibilité, Omnibus, galerie de fiche produit).
  - Lu par les modes system, screens, motion et review ; références du skill installé lues au bon
    moment ; ses scripts ne sont pas lancés sur Figma (ils servent à l'étape code).
  - Revue : section « Taste » dans `05-review.md` (P1 si écart flagrant, P2 sinon).

## [0.6.2] - 2026-12-01

Corrections issues du premier passage réel (démo « Lap & Layer », fichier Figma Professional).

### Corrigé

- `lucide.py bundle` : accepte les noms séparés par des espaces (ne gardait que le premier).
- `export-design-system.js` : les noms par défaut de Figma sont détectés en respectant la casse
  (« star », « text » ne sont plus pris pour des calques non nommés) ; des calques de même nom sous un
  même parent (éléments de liste) ne sont plus signalés comme doublons.
- `audit-handoff.js` et `build-ds-kit.py` : les variables TIMING et EASING (qui n'acceptent pas de scopes)
  ne sont plus signalées en ALL_SCOPES.
- `build-ds-kit.py` :
  - descriptions Figma décodées (`d&#39;achat` → « d'achat ») ;
  - contrôle des contrastes : seuls « sur `fond` » et « Porte `texte` » sont vérifiés, plus de faux
    échecs entre deux fonds ;
  - lint de nommage : `white` / `black` acceptés en primitives, `color/focus/ring` n'est plus pris pour
    un état mal placé ;
  - états `Unavailable`, `Expanded`, `Checked` traduits en props et en sélecteurs (`aria-disabled`,
    `aria-expanded`, `aria-checked`) ;
  - la description des styles de texte devient leur note d'usage dans le README.

## [0.6.1] - 2026-11-06

### Modifié

- Accès à Figma documenté pour Claude Code (`claude mcp add … figma https://mcp.figma.com/mcp`, puis
  `/mcp` → Authenticate) et pour Cowork (connecteur), avec le compte requis : siège Full, offre
  Professional ou plus, accès en édition, serveur distant. README, guide d'utilisation et FAQ.
- `design-team` : au lancement, `whoami` vérifie aussi l'offre et le siège, et signale le serveur local
  sans `use_figma`.

## [0.6.0] - 2026-11-06

### Ajouté

- **Convention de nommage Decade** (`figma-design-agent/references/naming-conventions.md`) : tokens
  `famille/rôle/variante/état`, composants, propriétés, calques d'anatomie, et leur correspondance
  avec **BEM + ITCSS** (standard Decade), **Tailwind CSS** et **CSS Modules**.
- `build-ds-kit.py --profile bem-itcss | tailwind | css-modules | css` :
  - `bem-itcss` : `scss/` en 7 couches ITCSS (`settings` régénéré ; `tools`, `generic`, `elements`,
    `objects`, `utilities`) et un `_components.<bloc>.scss` BEM par composant, plus `main.scss` ;
  - `tailwind` : preset et un squelette `cva` (`<comp>.variants.ts`) par composant ;
  - `css-modules` : un `<Comp>.module.css` par composant (`.root`, parties, `data-*`) ;
  - les squelettes sont créés une fois et jamais écrasés.
- `components.json` : `profile`, `anatomy` et `naming` (bloc, éléments, modificateurs BEM, attributs
  `data-*`, classes de module, variantes cva) par composant.
- Contrôle du nommage dans `sync-report.md` (« Nommage non conforme ») ; export Figma de l'anatomie
  (calques nommés, non nommés, en double).

### Modifié

- Brief, tour 7b : la question « Styles » porte sur l'architecture CSS (BEM + ITCSS recommandé,
  Tailwind, CSS Modules, à définir) et fixe le profil du kit.
- Mode system : calques internes des composants nommés en kebab-case ; revue et contrat de handoff
  (point 13) vérifient le nommage et les squelettes du profil.

## [0.5.1] - 2026-11-06

### Modifié

- **Tailwind devient optionnel** : `build-ds-kit.py --targets` (css toujours ; tailwind, scss, dtcg en
  option ; par défaut `css,dtcg`). Ajout de la sortie Sass `_tokens.scss`.
- Brief guidé : tour 7b « Technique de style » (variables CSS natives, Tailwind, Sass, à définir), qui
  fixe les sorties du kit.

## [0.5.0] - 2026-11-06

### Ajouté

- **Kit design system prêt pour le code**, inspiré de Claude Design (une seule source par valeur, une
  note d'usage par token, des fiches de composants écrites pour celui qui les consomme) :
  - `export-design-system.js` : export Figma en lecture seule (collections, modes, variables avec
    leurs alias, scopes et code syntax, types TIMING et EASING, styles, composants et propriétés) ;
  - `build-ds-kit.py` : `tokens.json` au format Claude Design System, `tokens.css` (thèmes, mode sombre,
    mouvement réduit), `typography.css`, `tailwind.preset.js` (v3 et v4), `tokens.dtcg.json`,
    `components.json`, `components/index.d.ts`, fiches composants, `icons.json`, `README.md` d'usage et
    `sync-report.md` (contrastes vérifiés par thème à partir des notes d'usage). Re-synchronisation
    sans perte du texte humain ; option `--claude-ds` pour publier un design system navigable sur
    claude.ai.
- Audit : taux d'adoption du design system (`designSystemAdoption`) et instances probablement
  détachées.
- Contrat de handoff à 14 points (point 13 : kit design system). Revue QA : section design system et
  kit (P1 si l'adoption est inférieure à 95 %, ou en cas d'instance détachée ou de variable sans code
  syntax).

## [0.4.0] - 2026-11-06

### Ajouté

- **Skill `design-brief`** : questionnaire guidé de lancement en 7 tours, auquel le pilote répond au
  nom du client (offre, plateforme, objectifs, acheteurs, périmètre, marque, direction visuelle,
  images, animation, contenus, fonctionnalités, existant code). Valeurs recommandées, logique de
  saut, brief express, aperçus des personnalités, récapitulatif et validation.
- `answers-to-design.md` : traduction de chaque réponse en choix de design (palette, typographie,
  rayons, densité, grille, tokens `Motion`, UX e-commerce, rédaction).
- Nouveau modèle de `00-brief.md`, avec les sections préférences, implications pour les agents et
  points à confirmer avec le client ; `questionnaire-client.md` à envoyer avant l'atelier.

### Modifié

- La phase 0 de `design-team` passe par `design-brief`. Les agents system, screens, motion et la
  recherche s'appuient sur les sections 4 et 5 du brief.

## [0.3.1] - 2026-11-06

### Ajouté

- `ROADMAP.md` : socle de composants **Base UI** inscrit comme évolution post-v1, à proposer lors du
  brief pour les projets React, sans changer le process v1.

## [0.3.0] - 2026-11-06

### Ajouté

- **7 breakpoints standard** : Mobile S 320, Mobile M 375, Mobile L 425, Tablet 768, Laptop 1024,
  Laptop L 1440, 4K 2560. Mobile M et Laptop L servent de références ; Mobile S, Mobile L et 4K sont
  dérivés. Référence `breakpoints-retina.md`, avec la correspondance Tailwind.
- **Retina** : exports @1x, @2x et @3x, PNG @2x pour chaque écran, contrôle de la résolution des
  sources. L'audit ajoute `lowResImages`, `rasterWithoutRetina`, `screensWithoutExport`,
  `missingBreakpoints` et `wrongBreakpointWidth`.
- **Mode motion** (Motion & Interaction Designer) : composants interactifs, prototype navigable,
  animations par images clés (API motion de Figma), variante en mouvement réduit, fiche
  `03b-motion.md`. Référence `motion-prototyping.md`.
- **Référentiel e-commerce Decade**, appliqué par défaut (`ecommerce-playbook.md`) : écrans types,
  composants, états, règles UX, règles légales (Omnibus, CNIL, bouton de commande, EAA), contraintes
  de plateforme.
- Contrat de handoff passé à 13 points (prototype et motion ; retina). Revue QA : contrôles du motion
  et du e-commerce.

## [0.2.0] - 2026-11-06

### Ajouté

- **Icônes Lucide par défaut** (licence ISC ; les icônes issues de Feather sont aussi sous MIT) :
  - `scripts/lucide.py` : recherche par tags, récupération depuis npm `lucide-static`, lots JSON,
    mention de licence, correspondance avec lucide-react ;
  - `scripts/import-lucide.js` : création des composants `icon/<nom>` dans Figma (24×24, trait de 2,
    couleur liée à `color/icon/default`, export SVG).
- Standards (§F), contrat de handoff (point 6), modèle de handoff, intégration figma-to-code, FAQ et
  crédits mis à jour pour Lucide.

## [0.1.0] - 2026-11-06

### Ajouté

- Skill `design-team` : orchestrateur (Lead design), pipeline en 6 phases, checkpoints, modes Direct et
  Auto, contrat de handoff en 12 points, modèles (brief, état partagé, handoff, prompt des sous-agents).
- Skill `ux-research-agent` : personas, parcours, benchmark sourcé, inventaire écrans × états ×
  composants, exigences d'accessibilité par écran.
- Skill `figma-design-agent` : modes system (directions visuelles, variables OKLCH avec code syntax,
  styles, composants avec tous leurs états), screens (3 breakpoints, états, annotations
  d'accessibilité) et review (critique sur 40, audit WCAG 2.2 / RGAA, gravités P0 à P3).
- Skill `design-review` : audit autonome d'un fichier Figma existant.
- Références : standards de qualité (A à J), accessibilité, grille de revue.
- Scripts : `palette.py` (gammes OKLCH, neutres teintés, contrastes WCAG) et `audit-handoff.js` (audit
  structurel Figma en lecture seule).
- Documentation : README, guide d'utilisation, architecture, intégration figma-to-code, FAQ, crédits.

### Limites connues

- `audit-handoff.js` est testé sur une maquette simulée. Il reste à le valider sur un vrai fichier
  Figma lors du premier projet.
- Les instances détachées ne sont pas détectées automatiquement.
