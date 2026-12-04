# Guide d'utilisation : design-figma

Ce guide explique comment obtenir, avec le plugin, un design Figma professionnel, accessible et prêt
pour figma-to-code.

---

## 1. Avant de commencer (5 minutes, une seule fois)

- [ ] Le plugin **design-figma** est installé (Claude Code : `/plugin marketplace add
  imzoughi/decade-claude-plugins`, puis `/plugin install design-figma@decade`).
- [ ] **Figma est branché** (une fois par poste) :
  - Claude Code : dans un terminal, `claude mcp add --scope user --transport http figma
    https://mcp.figma.com/mcp`, puis dans `claude` : `/mcp` → **figma** → **Authenticate** ;
  - app Claude (Cowork) : *Paramètres → Connecteurs → Figma*.
- [ ] Le compte Figma a un **siège Full** sur une offre **Professional** ou plus, et un accès en
  **édition** au fichier visé. Avec Starter, ou un siège View, Collab ou Dev, le plugin ne peut pas
  écrire dans le fichier, ou s'arrête vite (20 appels par mois). Détail : README, « Accès à Figma ».
- [ ] *(Recommandé)* Les plugins **Figma**, **Design** (Anthropic) et **figma-to-code** sont installés.
- [ ] *(Recommandé)* Le skill **taste-skill** est installé (`npx skills add Leonxlnx/taste-skill`) pour un
  rendu plus exigeant ; ses règles s'appliquent de toute façon (`taste-rules.md`).
- [ ] *(Conseillé)* Un **dossier de votre ordinateur** est connecté, pour y retrouver les fichiers de
  travail.

Pour vérifier la connexion Figma, demandez « Utilise l'outil whoami de Figma » (ou « Qui suis-je sur
Figma ? »). Claude doit répondre avec votre e-mail, votre offre et un siège **Full**.

---

## 2. Choisir le bon point d'entrée

| Vous voulez… | Dites par exemple | Skill utilisé |
|---|---|---|
| Un design complet, de la recherche au handoff | « Lance l'équipe design pour… » | `design-team` |
| Seulement cadrer un écran (personas, parcours, inventaire) | « Fais la recherche UX pour… » | `ux-research-agent` |
| Auditer une maquette existante | « Audite ce design Figma : <lien> » | `design-review` |
| Corriger ou compléter un design system existant | « Ajoute un composant Tabs au design system de <lien> » | `figma-design-agent` (system) |

### Deux façons de lancer un projet complet

| | Depuis une session normale | Avec l'orchestrateur `design-lead` (Claude Code) |
|---|---|---|
| Lancement | « Lance l'équipe design pour… » | `claude --agent design-figma:design-lead`, puis « Lance le projet… » |
| Qui pilote | Claude, en suivant le skill `design-team` | l'agent `design-lead`, qui ne fait que cadrer, déléguer, arbitrer et livrer |
| Recherche, design system, écrans, motion, QA | rôles enchaînés dans la même session, ou sous-agents | 5 agents dédiés, lancés par `design-lead` |
| Quand le choisir | projet court, retouches, app Claude (Cowork) | projet complet de plusieurs écrans dans Claude Code |

`design-lead` doit être **l'agent principal** de la session : un sous-agent ne peut pas lancer d'autres
agents. Lancé autrement (par exemple via `@design-lead`), il vous le dit et propose de relancer la
session avec la commande ci-dessus.

### Les agents de l'équipe

| Agent | Rôle | Écrit dans Figma |
|---|---|---|
| `design-lead` | orchestrateur : brief, checkpoints, `design-state.md`, arbitrages, handoff | non (il délègue) |
| `design-ux-researcher` | recherche, parcours, inventaire écrans × états | non |
| `design-ds-architect` | directions visuelles, variables, composants, kit | oui |
| `design-ui-designer` | écrans, états, breakpoints, exports | oui |
| `design-motion-designer` | prototype et animations | oui |
| `design-qa` | revue indépendante notée sur 40 | non, lecture seule |

Un seul agent écrit dans Figma à la fois, et le QA ne relit jamais ce qu'il a conçu.

### Les workflows (beaucoup d'agents, beaucoup de tokens)

| Workflow | Ce qu'il fait | Quand |
|---|---|---|
| `design-build` | construit les écrans un par un, chacun relu par le QA et corrigé (2 boucles au plus), puis le prototype | après les checkpoints de recherche et de design system |
| `design-review` | 6 relectures en parallèle (UX, visuel, accessibilité, design system, handoff, conformité légale), 2 contradicteurs par constat P0 ou P1, puis `05-review.md` | avant la livraison |

Ils ne se lancent **qu'avec votre accord explicite** (« lance le workflow design-review ») et ne posent
aucune question en cours de route : les checkpoints se font avant et après.

---

## 3. Lancer un projet complet, pas à pas

### Étape 0 : le brief guidé

Au lancement, Claude vous guide, vous, **le pilote de projet**, à travers **7 tours de questions à
choix**, en 10 minutes environ. Vous répondez au nom du client :

| Tour | Sujet | Exemples de questions |
|---|---|---|
| 1 | Le projet | offre vendue, refonte ou création, plateforme, objectifs |
| 2 | Les acheteurs | secteur, cible, appareil dominant, comportement d'achat |
| 3 | Le périmètre | groupes d'écrans, parcours à prototyper, marchés, mode de validation |
| 4 | La marque | charte, liberté créative, personnalité (avec aperçus), ton (tu ou vous) |
| 5 | La direction visuelle | densité, formes, typographie, couleur |
| 6 | Images et mouvement | type de visuels, niveau d'animation, mode sombre, références |
| 7 | Contenus et technique | textes, photos, fonctionnalités (avis, liste d'envies, click & collect…), existant code |
| 7b | Technique de style | architecture CSS : BEM + ITCSS (standard Decade), Tailwind, CSS Modules ou à définir ; socle Base UI pour les projets React |

Bon à savoir :

- **Chaque question a une réponse recommandée**, placée en premier.
- **Vous ne savez pas ?** Choisissez « Autre » et écrivez « à valider » : la valeur recommandée est
  appliquée et le point est ajouté à la liste **à confirmer avec le client**.
- **Pressé ?** Demandez le **brief express** : 3 tours seulement, des hypothèses pour le reste.
- **Déjà dit dans votre demande ?** Claude ne le redemande pas.
- **Pour faire remplir le client en amont** : demandez « Donne-moi le questionnaire client »,
  une version à cocher à envoyer avant l'atelier.

À la fin, Claude récapitule chaque réponse et sa conséquence sur le design. Par exemple : « premium et
épurée → neutres et un accent, serif de titrage, rayons de 0 à 4 px, mise en page aérée ». Vous validez,
et `00-brief.md` guide ensuite tous les agents.

Exemple de lancement :

```
Lance l'équipe design pour Gamme Verte, cosmétiques bio sur Shopify.
```

Claude saute les questions déjà tranchées (secteur, plateforme) et commence le questionnaire.

### Étape 1 : la recherche UX

Le UX Researcher produit `01-ux-research.md`. **Checkpoint 1 (toujours)** : Claude vous présente un
résumé en 8 lignes.

Ce qu'il faut vérifier :

- les **personas** ressemblent à vos vrais clients (ce sont des hypothèses : corrigez-les) ;
- le **parcours clé** est le bon ;
- l'**inventaire des écrans et des états** (vide, chargement, erreur) est complet ;
- les **principes de design** sont vérifiables.

Répondez « OK » ou donnez vos corrections : elles sont intégrées avant la suite.

### Étape 2 : les directions visuelles, puis le design system

Le Design System Architect propose **2 ou 3 directions** (intention, palette, typographie, effets
évités). **Vous choisissez** en mode Direct ; en mode Auto, il choisit et justifie.

Il construit ensuite dans Figma :

- une navigation 100 % native : `Couverture`, puis le design system (`Fondations`, une page
  `Composants · <Famille>` par famille, `Icônes`), les `Écrans` rangés en sections par parcours, et la
  livraison (`Prototype`, `Handoff`), séparés par des séparateurs de pages ;
- les variables de couleur (gammes OKLCH, neutres teintés), d'espacement, de rayon, de typographie et
  de mouvement, chacune avec sa *code syntax* `var(--…)` ;
- les composants avec tous leurs états : défaut, survol, focus, pressé, désactivé, chargement, erreur…

En mode Direct, vous recevez une capture des pages de composants et la table des contrastes.

### Étape 3 : les écrans

L'UI Designer construit chaque écran aux **7 breakpoints standard** : Mobile S (320), **Mobile M (375)**,
Mobile L (425), Tablet (768), Laptop (1024), **Laptop L (1440)** et 4K (2560). Les deux références en
gras, la Tablet et le Laptop sont conçus ; les trois autres en sont dérivés puis contrôlés. Il n'utilise
que les composants du système. Il ajoute :

- les **états** Empty, Loading, Error et un *Focus-walkthrough* (le parcours au clavier) ;
- les **annotations d'accessibilité** : titres, zones, ordre de focus, textes alternatifs… ;
- les **exports retina** : PNG @2x de chaque écran pour vos présentations, photos en @1x, @2x et @3x,
  logos et icônes en SVG. Les écrans ne sont jamais dupliqués « en 2x ».

### Étape 3b : le prototype et les animations

Le Motion & Interaction Designer :

- rend les composants interactifs (survol, appui, clic) ;
- relie les **parcours** de votre offre (1, 2 ou tous) sur Laptop L et Mobile M ;
- anime les éléments clés : ajout au panier, mini-panier, squelettes, notifications ;
- prévoit une **version en mouvement réduit**.

Vous recevez les liens de prototype à tester et `03b-motion.md`, qui détaille chaque interaction pour
les développeurs.

> 💡 **Images** : fournissez vos photos si vous en avez. Sinon, des emplacements `img-…` « à fournir »
> sont créés. La génération d'images par Figma est **payante** : Claude demande toujours votre accord.

### Étape 4 : la revue indépendante

Un Design QA **qui n'a pas conçu les écrans** produit `05-review.md` :

- une **note sur 40** (10 heuristiques de Nielsen, chacune sur 4) ;
- un **test « IA générique »** ;
- un **audit WCAG 2.2 AA / RGAA** ;
- la vérification du **contrat de handoff** ;
- la **conformité légale** : polices sous licence et auto-hébergées, bandeau cookies, consentements
  des formulaires, contenus tiers, « Mes données » (`privacy-and-fonts.md`) ;
- des constats classés : **P0** bloquant, **P1** majeur, **P2** mineur, **P3** finition.

**Seuil de livraison** : aucun P0, aucun P1 d'accessibilité, et au moins 30/40. Sinon, les corrections
sont faites automatiquement (2 boucles au maximum). Ce qui reste vous est présenté.

### Étape 5 : le handoff

Vous recevez :

- `04-handoff.md` : liens directs vers chaque frame, tokens, composants, assets, accessibilité ;
- la page `Handoff` dans Figma ;
- une proposition d'enchaîner sur **figma-to-code** avec les bons liens.

---

## 4. Où sont les fichiers ?

Dans votre dossier connecté (sinon dans la session) :

```
design-team/<projet>/
  design-state.md      état partagé : décisions, node IDs, questions ouvertes
  00-brief.md
  01-ux-research.md
  02-design-system.md
  03-ui-screens.md
  03b-motion.md
  04-handoff.md
  05-review.md
```

`design-state.md` est le journal du projet : en cas d'interruption, demandez « Reprends le projet
design <nom> », et Claude repart de là.

---

## 5. Auditer une maquette existante

```
Audite ce design avant dev : https://www.figma.com/design/XXXX/Maquette?node-id=12-34
Contexte : tunnel de commande e-commerce, utilisé surtout sur mobile.
```

Vous obtenez `05-review.md` (note, constats P0 à P3 rattachés aux critères WCAG, contrat de handoff) et
un résumé dans le chat. **Le fichier Figma n'est pas modifié** sans votre accord. Claude peut ensuite
proposer de corriger les constats.

---

## 6. Bonnes pratiques

- **Un passage = 3 écrans au maximum.** Pour un site complet, faites plusieurs passages qui réutilisent
  le même design system (« Ajoute les écrans X et Y au projet <nom> »).
- **Donnez vos tokens de code** s'ils existent : le design system Figma reprendra leurs noms, et
  figma-to-code n'aura rien à traduire.
- **Fournissez du vrai contenu** (offres, prix, FAQ) : la qualité des écrans en dépend.
- **Une charte imposée est respectée.** Dites-le si vous acceptez qu'elle soit challengée.
- **Mode Direct pour un premier projet**, mode Auto ensuite, quand vous connaissez le process.

---

## 7. Exemples de demandes

| Situation | Demande |
|---|---|
| Nouvelle landing | « Lance l'équipe design : landing pour notre offre SaaS de facturation, cible DAF de PME, Persuader, carte blanche, mode Auto. » |
| Back-office | « Lance l'équipe design : écran de gestion des commandes (liste + détail), Opérer, avec notre design system Figma <lien>. » |
| Reprise | « Reprends le projet design gamme-verte et ajoute la page panier. » |
| Projet piloté par l'orchestrateur | `claude --agent design-figma:design-lead`, puis « Lance le projet gamme-verte : fiche produit et panier. » |
| Revue complète avant livraison | « Lance le workflow design-review sur la section Panier, 1440 et 375. » |
| Construction en série | « Lance le workflow design-build pour les écrans Détail de commande et Retour. » |
| Audit RGAA | « Vérifie l'accessibilité de cette maquette avant recette : <lien>. » |
| Enchaînement code | « Implémente le handoff du projet gamme-verte avec figma-to-code dans le repo gamme-verte-web. » |

Pour les problèmes fréquents, voir [FAQ et dépannage](faq-depannage.md).
