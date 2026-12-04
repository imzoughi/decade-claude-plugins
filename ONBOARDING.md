# Onboarding : du Figma de l’agence au package de maquettes

Guide pas à pas du workflow Decade, de l’installation du poste jusqu’à la livraison du package de maquettes. Il s’adresse au **pilote** : la personne qui conduit le projet, à la fois chef de projet et développeur backend.

> **En une minute**
> - **Avant tout, les prérequis** (section 1.1) : un abonnement Claude, Node.js, Git avec accès au dépôt du plugin, Google Chrome (Windows, macOS), et **un compte Figma avec un siège Dev ou Full** relié à Claude Code par le **serveur MCP Figma** (section 1.4). Sans Figma branché, rien ne démarre.
> - Installation du plugin : section 1.3 (depuis le dépôt GitHub imzoughi/decade-claude-plugins).
> - Au démarrage : `/decade-front:build-front <lien Figma>` (les commandes portent le préfixe `decade-front:`).
> - Ensuite, à chaque session : `/decade-front:next-step`. Cette commande dit toujours où on en est, quoi faire, et qui doit valider.
> - Trois acteurs : 👤 le **pilote** (chef de projet et dev backend) décide, valide et lance les commandes ; 🤖 **Claude Code** et 🤖 **Claude Design** font le travail.
> - Le pilote valide à 4 moments : le BRIEF, l’audit, le design system et la recette.
> - Tu es toujours guidé : chaque commande finit par le bloc **🧭 À toi, pilote**, qui dit quoi faire maintenant et quoi vérifier.
> - Claude ne pousse jamais sur Git : c’est le pilote qui relit, commit et pousse.
> - **Tu produis aussi les maquettes dans Figma ?** Plugin `design-figma`, section 1.7 : même serveur Figma, mais un **siège Full** et un accès en **édition** au fichier.

### Démarrage express (30 minutes, une seule fois par poste)

| # | À faire | Commande ou lien | C’est bon si… |
| --- | --- | --- | --- |
| 1 | Vérifier les prérequis | tableau 1.1 | toutes les cases sont cochées |
| 2 | Installer Claude Code | page officielle, puis `claude --version` | une version s’affiche |
| 3 | Installer le plugin | dans `claude` : `/plugin marketplace add imzoughi/decade-claude-plugins` puis `/plugin install decade-front@decade` | `/plugin` montre **decade-front** sans erreur |
| 4 | Brancher Figma | dans un terminal : `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp`, puis dans `claude` : `/mcp` → **figma** → **Authenticate** | `/mcp` affiche **figma · connected** |
| 5 | Tester Figma | dans `claude` : « Utilise l’outil whoami de Figma » | ton e-mail et un siège **Dev** ou **Full** s’affichent |
| 6 | Créer le projet | section 2 (copie du modèle), puis `/decade-front:build-front <lien Figma>` | la liste des pages du Figma s’affiche |
| 7 | *(facultatif)* Installer design-figma | dans `claude` : `/plugin install design-figma@decade` ; siège Figma **Full** requis (section 1.7) | `/plugin` montre **design-figma** ; `whoami` affiche **Full** |

Ensuite, une seule commande à retenir : `/decade-front:next-step`.

---

## Sommaire

0. [Qui fait quoi](#0-qui-fait-quoi)
1. [Installer le poste (une seule fois)](#1-installer-le-poste-une-seule-fois)
2. [Créer le projet (10 minutes)](#2-créer-le-projet-10-minutes)
3. [Le parcours en 7 étapes](#3-le-parcours-en-7-étapes)
4. [Livrer le package de maquettes](#4-livrer-le-package-de-maquettes)
5. [Après la livraison : mises à jour du Figma](#5-après-la-livraison--mises-à-jour-du-figma)
6. [Aide-mémoire](#6-aide-mémoire) · [6 bis. Économiser les tokens](#6-bis-économiser-les-tokens--le-bon-modèle-pour-chaque-tâche)
7. [Garde-fous : ce que Claude ne fera pas](#7-garde-fous--ce-que-claude-ne-fera-pas)
8. [Dépannage](#8-dépannage)
9. [Checklists](#9-checklists)

---

## 0. Qui fait quoi

👤 = une personne · 🤖 = un agent (IA) · l’agence est un fournisseur externe

| Rôle | Fait | Ne fait pas |
| --- | --- | --- |
| 👤 **Agence** | Livre le Figma, corrige selon les retours d’audit | — |
| 👤 **Pilote** (chef de projet et dev backend) | Décide et valide (BRIEF et stack, go / no-go, corrections UX, design system, recette), lance les commandes, fait passer les fichiers entre Claude Code et Claude Design, relit, commit, pousse | N’écrit ni CSS ni composant |
| 🤖 **Claude Code** | Audit, pack, import, composants, pages, QA, doc, package | Ne pousse pas, ne décide pas du design |
| 🤖 **Claude Design** | Design system visuel, affinage UI/UX, export | — |

🤖 Côté Claude Code, le travail est réparti entre un **chef d’orchestre** (la session principale, qui répond à `/next-step`) et 6 sous-agents spécialisés : l’**auditeur**, le **préparateur**, l’**intégrateur**, le **contrôleur QA**, le **documentaliste** et le **passeur backend** (passation pour l’équipe backend). Tu n’as pas à les appeler : les commandes s’en chargent.

### Comment tu es guidé, à chaque étape

Tu n’as jamais à te demander « et maintenant ? ». Trois mécanismes le garantissent :

1. **À l’ouverture de Claude Code**, une ligne s’affiche avant même que tu tapes quoi que ce soit :
   `🧭 Étape 4 sur 7 · Design system → Suivre design/pack/GUIDE-ETAPE-4.md dans Claude Design…`
2. **À la fin de chaque commande**, le bloc « À toi, pilote ». Si Claude l’oublie, un garde-fou l’oblige à le donner avant de te rendre la main.
   ```text
   🧭 À toi, pilote — étape 2 sur 7 · Auditer
   ✔ Fait : audit rendu, score A 82, score B 68 (audit/audit-2026-10-01.md)
   ▶ À faire maintenant : cocher les corrections UX acceptées dans design/pack/ux-corrections.md
   ☐ À vérifier : les critères bloquants cités · l’impact planning
   ⏭ Ensuite : /pack-design
   ```
3. **Quand l’action se passe hors de Claude Code**, une check-list t’attend dans le dépôt, à cocher au fur et à mesure :

| Moment | Check-list | Écrite par |
| --- | --- | --- |
| Étape 2, NO-GO | `audit/retours-agence.md`, prête à envoyer à l’agence | `/audit` |
| Étape 4, Claude Design | `design/pack/GUIDE-ETAPE-4.md` : ouvrir, coller, vérifier, exporter, déposer | `/pack-design` |
| Étape 7, recette | `qa/recette.md` : une case par page | `/qa all` |

L’état du projet est lu dans les fichiers du dépôt, pas dans la mémoire de Claude : si tu reprends après une semaine, ou si un collègue reprend ton projet, il voit exactement la même chose.

---

## 1. Installer le poste (une seule fois)

### 1.1 Prérequis

À réunir **avant** d’installer quoi que ce soit. Les points 1 à 6 sont obligatoires, et le point 7 sous Windows et macOS.

| # | Prérequis | Pourquoi | Comment l’obtenir | Vérifier |
| --- | --- | --- | --- | --- |
| 1 | **Abonnement Claude** (Pro au minimum, Max conseillé) | Claude Code fait tourner les agents ; Claude Design crée le design system | claude.ai ; avec Pro, la limite d’usage peut être atteinte sur un projet complet (deux fois sur le projet de démonstration) | `claude` démarre et tu es connecté |
| 2 | **Claude Design dans Claude** (design systems activés) | étape 4 du workflow : le design system se crée dans Claude, comme un artifact « Design System ». Le site séparé `claude.ai/design` ferme le **14 décembre 2026** (voir « Claude Design : fin du site séparé ») | même compte Claude. Team : activé par défaut. **Enterprise : désactivé par défaut**, à faire activer par l’administrateur (Artifacts, puis Design systems) | dans Claude, la création d’un design system est proposée |
| 3 | **Node.js 22** (20.11 au minimum) avec npm | les outils du projet (build, tests, Lighthouse, Playwright) | nodejs.org, version LTS | `node -v` et `npm -v` |
| 4 | **Git** et un **accès en lecture au dépôt** `imzoughi/decade-claude-plugins` | installation du plugin (dépôt privé) | demander l’accès au dépôt ; Git doit savoir s’identifier sur GitHub | `git clone https://github.com/imzoughi/decade-claude-plugins.git` fonctionne |
| 5 | **Compte Figma avec un siège Dev** (Dev Mode) ou Full. **Pas d’abonnement Figma personnel à payer** : le siège est attribué par l’administrateur Figma de l’équipe, sur le plan payant de l’équipe (Professional ou plus, le seul où ce siège existe) | le serveur MCP Figma lit les maquettes ; sans siège Dev ou Full (siège View ou Collab, ou compte Starter gratuit seul), Figma limite le MCP à **20 appels par mois**, trop peu pour un audit | demander un siège Dev à l’administrateur Figma | dans Figma, menu du compte : type de siège ; ou « Utilise l’outil whoami de Figma » dans `claude` |
| 6 | **Accès au fichier Figma de l’agence** (lecture au minimum) | l’audit et l’import lisent ce fichier | l’agence t’invite sur le fichier, **avec l’e-mail de ton compte Figma** | le lien s’ouvre dans Figma avec ton compte |
| 7 | **Google Chrome** (Windows, macOS) | Lighthouse CI mesure la performance avec le Chrome du poste. Sous WSL, ou sous Linux sans Chrome, inutile : le Chromium de Playwright, installé dans le projet, est utilisé | google.com/chrome | Chrome s’ouvre |
| 8 | **VS Code** (conseillé) | ouvrir le projet et le terminal intégré | code.visualstudio.com | — |

> Les outils propres au projet (Lighthouse CI, Playwright, axe-core, Storybook…) **ne sont pas** des prérequis : `/decade-front:build-front` les installe dans le projet, à version fixée.

### 1.2 Installer Claude Code

Suis la page d’installation officielle de Claude Code (installeur pour macOS / Linux, PowerShell pour Windows). Ensuite, dans un terminal :

```bash
claude --version
```

### 1.3 Installer le plugin Decade

Le plugin `decade-front` contient les commandes, les sous-agents, les skills et les garde-fous. Il s’installe **une fois par poste**, puis sert à tous les projets.

Le plugin est dans le dépôt Git **[imzoughi/decade-claude-plugins](https://github.com/imzoughi/decade-claude-plugins)**. C’est l’installation normale (option A). L’option B (dossier local) ne sert que si tu n’as pas accès à GitHub.

#### Option A — depuis le dépôt Git (recommandé)

Lance `claude` dans n’importe quel dossier, puis tape les deux commandes **une par une** (Entrée après chacune, attends la réponse) :

```text
/plugin marketplace add imzoughi/decade-claude-plugins
```
```text
/plugin install decade-front@decade
```

Puis `/exit`, relance `claude` et tape `/plugin` : **decade-front** doit apparaître, avec sa version et **sans erreur**.

> Si le dépôt est privé, il faut que Git sache s’identifier sur GitHub depuis ton poste (par exemple : `git clone https://github.com/imzoughi/decade-claude-plugins.git` doit marcher dans un terminal). Sinon, demande l’accès au dépôt ou utilise l’option B.

#### Option B — depuis un dossier de ton PC (sans accès à GitHub)

**1. Extraire le zip au bon endroit.**

- Clic droit sur `decade-claude-plugins.zip` → **Extraire tout…**. Ne travaille jamais « dans » le zip : Windows l’affiche comme un dossier, mais Claude Code ne peut pas le lire.
- Place le dossier extrait dans un endroit stable (pas dans Téléchargements), de préférence :
  ```text
  C:\Users\<toi>\decade-claude-plugins
  ```
- Vérifie qu’il contient **directement** ces éléments (et pas un second dossier `decade-claude-plugins` à l’intérieur) :
  ```text
  decade-claude-plugins\
    .claude-plugin\        ← dossier qui commence par un point : Affichage → Afficher → Éléments masqués si tu ne le vois pas
    plugins\
    project-template\
    README.md
    ONBOARDING.md
  ```

**2. Déclarer le dossier et installer le plugin**, une commande à la fois :

```text
/plugin marketplace add C:/Users/<toi>/decade-claude-plugins
```
```text
/plugin install decade-front@decade
```

> Écris le chemin avec des `/`, même sous Windows. Ne colle pas les deux commandes sur la même ligne : Claude Code les lirait comme un seul chemin (« Path does not exist »).

**3. Redémarrer.** `/exit`, relance `claude`, puis `/plugin` : **decade-front** doit apparaître sans erreur.

> Tu passes de l’option B à l’option A ? Retire d’abord l’ancienne source : `/plugin marketplace remove decade`, puis suis l’option A.

#### Mettre à jour le plugin

Version actuelle : **1.9.0** (`/plugin` affiche la version installée).


Quand tu reçois une nouvelle version :

1. Option A : rien à préparer, la commande ci-dessous lit la dernière version du dépôt. Option B : remplace d’abord le contenu de ton dossier `decade-claude-plugins` par celui du nouveau zip (même emplacement).
2. Dans Claude Code :
   ```text
   /plugin marketplace update decade
   ```
3. `/exit`, relance `claude`, et vérifie la version dans `/plugin`.
4. **Projet déjà démarré** :
   - copie les nouveaux `scripts/loop.ps1` et `scripts/loop.sh` depuis `project-template/scripts/` du dépôt du plugin vers `scripts/` de ton projet ;
   - le reste se met à jour tout seul : le test des stories au prochain composant ; la configuration Lighthouse, `scripts/perf-page.mjs`, `scripts/serve-static.mjs` (Next.js en export statique) et la page Performance du portail au prochain `/decade-front:qa` ou à la prochaine page de la boucle. Si ton projet mesure des pages à une adresse particulière (ex. `/compte/commandes`), ces adresses passent dans `performance.routes` de `decade.config.json` ;
   - vérifie ensuite : `npm run lint` passe, et `npm run perf:page -- <une page>` mesure la bonne adresse.
   - Projet réglé en `performance.bloquant: true` et mesuré sur ordinateur avant la 1.8.5 : le mobile est plus exigeant, une page peut passer ROUGE. Regarde `npm run perf` avant de relancer une boucle, et desserre les seuils dans la config si besoin.

> Claude Code garde une copie du plugin en cache, rangée par **numéro de version**. Si le numéro n’a pas changé, il ne relit rien : la version est montée à chaque livraison du plugin. En cas de doute (ou d’erreur « Duplicate hooks file detected »), voir le Dépannage.

#### Quoi de neuf (1.8.2 à 1.9.0)

| Version | Ce qui change pour toi |
| --- | --- |
| 1.8.2 | Un VERT exige que les contrôles aient **réellement tourné** (plus jamais sur simple relecture). Nouveau verdict **BLOQUÉ** : la boucle s’arrête au lieu de consommer des tours. Chaque story Storybook devient un test (`npm run test:stories`). La boucle refuse de démarrer sans Storybook. |
| 1.8.3 | Délai des tests de stories adapté au premier passage (compilation de Storybook). |
| 1.8.4 | Tests de stories **environ 4 fois plus rapides** (une ouverture par story). Les agents de la boucle travaillent au premier plan : plus de composant perdu en route. |
| 1.8.5 | Performance mesurée **sur mobile** (référence), et sur ordinateur dans `/qa all`. |
| 1.8.6 | Sous WSL (Ubuntu dans Windows), Lighthouse utilise le Chromium de Playwright au lieu du Chrome de Windows. |
| 1.8.7 | Sous WSL, plus aucun dossier `C:\Users\…\lighthouse.xxxx` dans le projet. La mesure de performance utilise le port 4100 (Next.js) : plus de conflit avec `npm run dev` (port 3000). |
| 1.8.8 | La boucle des pages ne mesure plus que la page vérifiée (`npm run perf:page -- <page>`), au lieu de tout le site : nettement plus rapide. Les seuils sont vérifiés sur le passage médian des 3 mesures. |
| 1.8.9 | Mise à jour des projets déjà démarrés vérifiée sur un vrai projet : adresses propres au projet dans `performance.routes` (plus de page 404 mesurée), `npm run lint` ne bloque plus sur la configuration Lighthouse, serveur de mesure compressé comme l’hébergement réel (le poids du JavaScript n’est plus doublé), colonne « Appareil » aussi dans le portail HTML, `npm run test:ui` ne rejoue plus toutes les stories, plus de faux défaut de contraste pendant un changement de thème. |
| 1.8.10 | Le plugin s’importe dans Cowork (Customize → Plugins → Upload plugin) : le modèle de la page composant du portail Next.js est rangé sous `composants/_id_/` (Cowork refuse les crochets dans un zip) et se recopie dans le projet sous `composants/[id]/`. Rien ne change pour les projets existants. |
| 1.9.0 | **Audit outillé** : avant de noter la grille A, l’auditeur lance un contrôle automatique du Figma en lecture seule (`audit-figma.js` via `use_figma`) et un calcul des contrastes (`contraste.mjs`) ; leurs rapports servent de preuves (`audit/controle-outille-AAAA-MM-JJ.json`). Critères de la grille A précisés (variables avec code syntax web, auto-layout sans groupes ni spacers, états e-commerce, annotations Dev Mode, page Handoff, images 2×). Breakpoints par défaut des nouveaux projets : 375, 768, **1024**, 1440. Il faut le serveur Figma distant et, de préférence, le plugin officiel Figma (skill `figma-use`) ; sans eux, l’audit se fait comme avant et le signale. |

#### Claude Design : fin du site séparé le 14 décembre 2026

Claude Design vit maintenant **dans Claude** : un design system y est un artifact « Design System », rangé dans la page Artifacts. Le site séparé `claude.ai/design` ferme le **14 décembre 2026** : il passe ensuite en lecture seule, plus aucun projet ne peut y être créé, puis ses originaux sont supprimés.

| Ta situation | À faire avant le 14 décembre |
| --- | --- |
| Projet dont `design/ds-export/` est déjà dans le dépôt | rien d’urgent : le projet continue avec ce dossier. Pense seulement à déplacer le design system (ligne suivante) pour pouvoir le retoucher plus tard |
| Design system ou projet créé sur `claude.ai/design` | le **propriétaire** le déplace dans Claude : bannière ou fenêtre « Move to Claude » sur `claude.ai/design` ; pour les design systems de l’équipe, bouton « Move team design systems » de la page Artifacts. Avant, télécharge une copie : Share → « Project HTML » → « Project archive » → Export (zip) |
| Organisation Enterprise | l’administrateur active Artifacts et Design systems (désactivés par défaut), sinon rien ne peut être déplacé ni créé |

À savoir :
- les fichiers et le partage sont déplacés ; **les conversations et les commentaires ne le sont pas** (ils restent sur l’ancien site jusqu’à sa fermeture) ;
- une fois déplacée, la copie de l’ancien site passe en lecture seule pour tout le monde : les retouches se font ensuite dans Claude ;
- le connecteur Figma n’est pas autorisé dans un design system : ce n’est pas gênant, le pack de l’étape 3 apporte déjà tout ;
- dans une organisation qui applique une durée de conservation aux artifacts, un design system que personne n’ouvre pendant cette durée peut être supprimé : ouvre-le de temps en temps, et garde toujours `design/ds-export/` dans le dépôt.

Le plugin suit ce changement en **1.9** : `/pack-design` créera directement le design system dans Claude, et `/import-ds <lien>` récupérera ses fichiers dans `design/ds-export/` sans zip à télécharger. L’aller-retour a déjà été vérifié sur le design system d’Avion (fichiers identiques à l’arrivée). En attendant, l’étape 4 ci-dessous reste valable : elle se fait déjà dans Claude.

#### Le nom des commandes

Les commandes d’un plugin portent le nom du plugin devant : **`/decade-front:build-front`**, **`/decade-front:next-step`**, etc. Selon ton environnement (terminal, extension VS Code, application), le nom court (`/build-front`) peut ne pas être reconnu : utilise toujours le nom complet. Astuce : tape `/decade` et l’autocomplétion propose toutes les commandes.

Dans ce guide, les commandes sont parfois écrites en version courte pour la lisibilité : ajoute `decade-front:` devant.

### 1.4 Brancher Figma (obligatoire)

Claude Code lit les maquettes grâce au **serveur MCP Figma** (le serveur distant officiel de Figma). À faire **une fois par poste**.

**1. Déclarer le serveur**, dans un terminal (pas dans `claude`) :

```bash
claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp
```

`--scope user` le rend disponible dans tous tes projets. Garde bien le nom **`figma`** : le plugin l’attend sous ce nom.

**2. Se connecter à Figma.** Lance `claude`, tape `/mcp`, choisis **figma**, puis **Authenticate**. Une page Figma s’ouvre dans le navigateur : clique **Allow access**, avec le compte qui a le siège Dev ou Full. De retour dans Claude Code : « Authentication successful. Connected to figma ».

**3. Tester.** Dans `claude`, écris : « Utilise l’outil whoami de Figma ». Tu dois voir ton e-mail, ton plan et ton siège. Puis colle le lien du fichier de l’agence et demande : « Liste les pages de ce fichier Figma ». Si les pages s’affichent, Figma est prêt.

> **Autres façons de brancher Figma** (déjà prises en charge par le plugin) :
> - le plugin officiel Figma : `claude plugin install figma@claude-plugins-official`, puis `/plugin` → **Installed** → **figma** → se connecter ;
> - l’application Figma desktop, en mode développeur, avec le serveur local activé : `claude mcp add --scope user --transport http figma http://127.0.0.1:3845/mcp` (même nom `figma`). L’application doit rester ouverte. **Lecture seule** : il ne convient pas au plugin `design-figma`, qui écrit dans les fichiers (section 1.7).

| Problème | Solution |
| --- | --- |
| `/mcp` n’affiche pas **figma** | relancer `claude` après la commande `claude mcp add` ; vérifier avec `claude mcp list` |
| « This Figma file could not be accessed » | le compte affiché par `whoami` n’a pas accès au fichier : demander à l’agence de t’inviter avec cet e-mail ; vérifier que le lien est celui d’un fichier Design |
| Ça marchait, puis plus rien en milieu d’audit | limite d’appels atteinte (siège View, Collab ou Starter : 20 appels par mois ; siège Dev ou Full sur Professional : 200 par jour) : demander un siège Dev, ou attendre le lendemain |
| La connexion a expiré | `/mcp` → **figma** → **Authenticate** à nouveau |

### 1.5 Skills UI/UX (conseillés)

Installe les skills **impeccable** et **ui-ux-pro-max** dans Claude Code **et** dans Claude (Cowork), pour qu’ils servent aussi dans Claude Design. Sans eux, le plugin applique une version courte de leurs règles (skill `decade-ui-ux`).

| Skill | Source à utiliser | Licence |
|---|---|---|
| impeccable | https://github.com/pbakaus/impeccable | Apache-2.0 |
| ui-ux-pro-max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (installeur npm `ui-ux-pro-max-cli`) | MIT |

> **Sécurité.** Ce sont des skills tiers : un skill peut contenir des scripts que Claude exécutera. Installe-les uniquement depuis ces dépôts, jamais depuis une copie ou un site de partage, à une version précise (tag ou commit noté par l’équipe), et relis le contenu avant la première installation et à chaque mise à jour. En cas de doute, ne les installe pas : le plugin fonctionne sans.

### 1.6 Vérification rapide

- [ ] Les prérequis 1 à 6 du tableau 1.1 sont réunis (abonnement Claude, Claude Design dans Claude, Node, accès au dépôt, siège Figma Dev ou Full, accès au fichier de l’agence), et Google Chrome sous Windows et macOS
- [ ] `node -v` affiche 20.11 ou plus (22 conseillé). Si une vieille version sort, c’est un autre Node qui passe en premier dans le PATH : corrige-le avant de continuer.
- [ ] `claude --version` répond
- [ ] `/plugin` liste **decade-front**, sans erreur, avec la dernière version
- [ ] Taper `/decade` propose les commandes `decade-front:…`
- [ ] `/mcp` affiche **figma · connected**
- [ ] « Utilise l’outil whoami de Figma » affiche ton e-mail et un siège **Dev** ou **Full**
- [ ] Les pages du fichier de l’agence s’affichent quand tu colles son lien (`/decade-front:build-front` le revérifie à l’étape 2.3)
- [ ] *(design-figma)* `/plugin` liste **design-figma**, et `whoami` affiche un siège **Full** sur une offre Professional ou plus (section 1.7)

### 1.7 Plugin design-figma : produire les maquettes dans Figma (facultatif)

`design-figma` est une équipe d’agents de design e-commerce : brief guidé, recherche UX, design system, écrans aux 7 breakpoints, prototype, revue d’accessibilité, puis un kit design system prêt pour le code. Il **écrit** dans Figma. Guide complet : [`plugins/design-figma/README.md`](plugins/design-figma/README.md) et [`plugins/design-figma/docs/guide-utilisation.md`](plugins/design-figma/docs/guide-utilisation.md).

**1. Installer le plugin**, dans `claude` :

```text
/plugin marketplace add imzoughi/decade-claude-plugins
/plugin install design-figma@decade
```

(La première ligne est inutile si decade-front est déjà installé.) Puis `/exit`, relancer `claude` et vérifier `/plugin`.

**2. Brancher Figma** : c’est le même serveur que pour decade-front (section 1.4). S’il est déjà branché, rien à refaire. Sinon, dans un terminal :

```bash
claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp
```

puis dans `claude` : `/mcp` → **figma** → **Authenticate** → **Allow access** dans le navigateur, avec le compte qui a le siège **Full**.

Dans l’app Claude (Cowork), le plugin passe par le connecteur : *Paramètres → Connecteurs → Figma*.

**3. Vérifier le compte Figma** : « Utilise l’outil whoami de Figma ».

| Il faut | Pourquoi |
| --- | --- |
| un siège **Full** | seul ce siège écrit dans les fichiers partagés ; un siège Dev n’écrit que dans ses brouillons, View et Collab sont en lecture seule |
| une offre **Professional** ou plus | Starter n’a pas de siège Full et limite le serveur à 20 appels par mois ; un projet complet en demande plusieurs centaines (Professional : 200 par jour, 10 par minute) |
| un accès en **édition** au fichier | se faire inviter avec l’e-mail affiché par `whoami`, ou dupliquer le fichier dans son espace |
| le serveur **distant** | l’outil d’écriture `use_figma` n’existe que sur `https://mcp.figma.com/mcp` |

Conseillé : le plugin officiel Figma (`claude plugin install figma@claude-plugins-official`), qui apporte le guide `figma-use` que les agents lisent avant d’écrire. Sans lui, ils le lisent depuis le serveur Figma.

Recommandé pour le rendu : le skill **taste-skill** (licence MIT), dans un terminal du poste :

```bash
npx skills add Leonxlnx/taste-skill
```

Il s’installe sous le nom `design-taste-frontend`. design-figma applique déjà ses règles (fichier `taste-rules.md`) ; le skill installé ajoute ses références détaillées (sections, photos, rédaction, mouvement). **Sécurité** : c’est un skill tiers avec des scripts Node (contrôle de pages HTML dans Chrome, recherche de photos sur Wikimedia Commons et Unsplash) et un hook de fin de session qui lance son contrôle quand un dossier `.taste-skill` existe. Le relire avant installation et à chaque mise à jour ; version relue : `tasteskill` 2.5.1, commit `952435f` (1er décembre 2026).

**4. Lancer** : « Lance l’équipe design pour <ton besoin> ». Le plugin revérifie `whoami` au démarrage et prévient si le siège ou l’offre ne suffit pas.

> Limites relevées le 6 novembre 2026 sur la documentation Figma ([limites d’appels](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/), [FAQ](https://help.figma.com/hc/en-us/articles/39252411778583-Figma-MCP-server-FAQs)) ; Figma peut les modifier. L’écriture dans le canevas est gratuite pendant la bêta et deviendra payante à l’usage.

---

## 2. Créer le projet (10 minutes)

### 2.1 Créer le dépôt

Crée un dépôt Git vide pour le projet, par exemple `client-boutique-front`, et clone-le sur ton poste.

### 2.2 Copier le modèle Decade

Copie **le contenu** de `project-template\` (pas le dossier lui-même) à la racine du projet. Dans PowerShell, depuis le dossier du projet :

```powershell
Copy-Item -Recurse -Force "$env:USERPROFILE\decade-claude-plugins\project-template\*" .
```

Tu dois obtenir :

```text
CLAUDE.md               règles lues par Claude à chaque session
decade.config.json      les réglages du projet (rempli par /decade-front:build-front)
.claude\settings.json   modèle (sonnet), plugin activé, permissions, interdits
.gitignore              dossiers à ne jamais pousser (node_modules, builds, rapports, tmp)
scripts\loop.sh         boucles (macOS, Linux, Git Bash)
scripts\loop.ps1        boucles (Windows PowerShell)
```

Rien à modifier dans `.claude\settings.json` : il active `decade-front@decade` et déclare le dépôt `imzoughi/decade-claude-plugins`. Un collègue qui ouvre le projet sans avoir le plugin se voit proposer de l’installer.

### 2.3 Démarrer

Ouvre le dossier dans VS Code, lance `claude` dans le terminal intégré. Avant même de taper quoi que ce soit, tu dois voir :

```text
🧭 Nouveau projet : lance /decade-front:build-front <lien Figma>
```

Si cette ligne n’apparaît pas, le plugin n’est pas actif dans ce dossier : reprends la vérification 1.6. Sinon :

```text
/decade-front:build-front https://www.figma.com/design/<id-du-fichier>
```

`/build-front` :

1. vérifie l’installation (Node, serveur Figma et ton siège, accès au fichier, plugin, Chrome, skills conseillés) et te dit quoi corriger, avec la section de ce guide à suivre ;
2. crée `decade.config.json` avec le lien Figma ;
3. lance le cadrage, décrit à l’étape 1 ci-dessous ;
4. installe les outils du projet, à version fixée : Lighthouse CI (`@lhci/cli`) pour la performance, Playwright et axe-core pour les captures et l’accessibilité (avec le navigateur de test, téléchargé une fois), et les serveurs MCP selon la stack et les réglages `outils` : Storybook MCP (react, nextjs), Next DevTools MCP (nextjs). Aucun serveur MCP n’est téléchargé au lancement (`npx --no-install`).

> `/build-front` ne sert qu’une fois. Sur un projet déjà démarré, il ne refait rien et te renvoie vers `/next-step`.

---

## 3. Le parcours en 7 étapes

```text
 1 Démarrer        /build-front <lien>    → config + BRIEF              ✔ pilote valide
 2 Auditer         /audit                 → score A + score B           ✔ pilote décide
      NO-GO ─► retours agence → l’agence corrige → /audit   ⟲
 3 Préparer        /pack-design           → pack.zip + prompts
 4 Design system   Claude Design          → design system + export      ✔ pilote valide
 5 Composants      /import-ds + boucle    ⟲ intégrateur → contrôleur QA
 6 Pages           boucle pages           ⟲ intégrateur → contrôleur QA (+ performance)
 7 Publier         /qa all → /publish     → portail, doc, package       ✔ pilote recette
```

À chaque session, commence par **`/next-step`**. Il répond avec le bloc « 🧭 À toi, pilote » : où on en est, ce qui est fait, l’action à faire maintenant, ce qu’il faut vérifier, et la suite. S’il y a un blocage, une ligne « ⚠ Bloqué » dit qui doit agir.

---

### Étape 1 — Démarrer et cadrer

| | |
| --- | --- |
| **Qui** | 👤 Pilote |
| **Commande** | `/build-front <lien Figma>` (voir 2.3) |
| **Entrées** | lien Figma · réponses du pilote · modèle du type de projet (e-commerce, vitrine) |
| **Sorties** | `workflow/pages.md` (toutes les pages du Figma, choisies par toi) · `decade.config.json` · `BRIEF.md` · `workflow/backlog.md` (une ligne par page retenue) |
| **Validation** | le pilote choisit les pages, puis relit `BRIEF.md` et remplit la ligne « Validé par le pilote » (nom + date) |
| **Durée type** | ½ jour |

**1. Tu choisis les pages.** Claude parcourt tout le Figma (y compris les pages masquées) et te montre la liste numérotée de toutes les pages d’écran, en trois groupes :

```text
Pages trouvées dans le Figma
  1. accueil — v2 · bureau + mobile (recommandée)
  2. accueil — v1 · bureau + mobile
  3. liste-produits — v3 · bureau + mobile (recommandée)
  …
Pages attendues pour un e-commerce, absentes du Figma
  9. paiement — à composer avec le design system
Écrans secondaires
 12. mini-panier (tiroir)
```

Réponds par les numéros à garder (`1, 3, 5-7, 9`), par **recommandé** pour la sélection de Claude, ou coche directement `workflow/pages.md`. Une seule version par page. Seules les pages retenues entrent dans le backlog ; les autres restent dans la liste pour plus tard.

**2. Tu réponds aux autres questions.** Claude les pose en une fois, avec une réponse proposée par défaut pour chacune. La plus importante est la **stack**. Elle n’a pas de valeur par défaut :

| Stack | Quand la choisir |
| --- | --- |
| `html` | maquettes pour un CMS que le backend intégrera, stack inconnue, maquettes de validation |
| `react` | application React sans Next.js |
| `nextjs` | l’application finale est en Next.js (on y va directement, sans passer par le HTML) |

> La stack peut encore changer sans perte jusqu’à l’étape 4. Après `/import-ds`, en changer oblige à régénérer composants et pages.

---

### Étape 2 — Auditer le Figma

| | |
| --- | --- |
| **Qui** | 👤 Pilote : lance, puis décide |
| **Commande** | `/audit` |
| **Entrées** | Figma · `decade.config.json` · `BRIEF.md` |
| **Sorties** | `audit/audit-AAAA-MM-JJ.md` · `audit/retours-agence.md` · `design/pack/ux-corrections.md` (si affinage) · `design/figma-snapshot.json` |
| **Validation** | le pilote lit les trois phrases en tête du rapport et confirme la décision |
| **Durée type** | ½ jour, plus le délai de l’agence en cas de NO-GO |

Deux scores sur 100 :

- **A, intégrabilité** : peut-on intégrer ce fichier ? Tokens, composants, responsive…
- **B, qualité UI/UX** : le design est-il bon pour l’utilisateur ? Règles impeccable et ui-ux-pro-max.

| Décision | Condition | Suite |
| --- | --- | --- |
| **NO-GO** | A < 60, ou un critère bloquant à 0 | le pilote envoie `audit/retours-agence.md` à l’agence ; quand le Figma est corrigé, relancer `/audit` |
| **GO fidèle** | A ≥ 60 et B ≥ 75 | on passe à l’étape 3 |
| **GO avec affinage UX** | A ≥ 60 et B < 75 | le pilote **coche** les corrections acceptées dans `design/pack/ux-corrections.md`, puis étape 3 |

> On corrige l’expérience, pas l’identité : logo, couleurs, polices et ton de la marque ne changent pas.

---

### Étape 3 — Préparer le pack pour Claude Design

| | |
| --- | --- |
| **Qui** | 👤 Pilote |
| **Commande** | `/pack-design` |
| **Entrées** | Figma · audit · corrections UX cochées par le pilote |
| **Sorties** | `design/pack/` et `design/pack.zip` : tokens, mouvement, assets, captures, inventaire, règles d’or, `prompts-claude-design.md`, et ta check-list `GUIDE-ETAPE-4.md` |
| **Durée type** | ½ jour |

Claude Design n’a pas accès au Figma : le pack lui apporte tout. Si des corrections UX existent mais qu’aucune n’est cochée, la commande s’arrête et demande la validation du pilote.

---

### Étape 4 — Créer le design system dans Claude Design

| | |
| --- | --- |
| **Qui** | 👤 Pilote, qui valide aussi |
| **Où** | Claude (Cowork), en créant un design system |
| **Entrées** | `design/pack.zip` · `design/pack/prompts-claude-design.md` · ta check-list `design/pack/GUIDE-ETAPE-4.md` |
| **Sorties** | le design system (lien partageable) · l’export `ds-export` (zip) |
| **Validation** | le pilote valide le design system sur son lien |
| **Durée type** | 1 à 2 jours |

> Claude Design se trouve **dans Claude** (Cowork ou claude.ai), pas sur l’ancien site `claude.ai/design`, qui ferme le 14 décembre 2026 (section 1.3, « Claude Design : fin du site séparé »). Tu ne vois pas la création d’un design system ? Organisation Enterprise : demande à l’administrateur d’activer Artifacts et Design systems.

C’est la seule étape qu’aucun agent ne peut faire : Claude Code ne pilote pas Claude Design. 👤 Le pilote fait passer les fichiers, colle les prompts, vérifie groupe par groupe, puis valide le design system à la fin.

Pas à pas (c’est exactement ce que contient `design/pack/GUIDE-ETAPE-4.md`, à cocher au fur et à mesure) :

1. Dans Claude (Cowork), crée un **design system** et joins `design/pack.zip`.
2. Ouvre `design/pack/prompts-claude-design.md` et colle les prompts **un par un**, en attendant la fin de chacun avant le suivant :
   1. le prompt de création (fondations, mouvement, guide de marque) ;
   2. un prompt par groupe de composants ;
   3. le prompt de contrôle final ;
   4. le prompt d’export.
3. Relis le design system sur son lien et valide-le. Si le client doit le voir, partage-lui ce lien.
4. Télécharge le zip `ds-export` et **dézippe-le dans `design/ds-export/`** du projet.
5. Lance `/next-step`.

> `design/ds-export/` est en lecture seule pour Claude : c’est la référence validée. Toute retouche visuelle se fait dans Claude Design, puis nouvel export et `/import-ds`.

---

### Étape 5 — Construire les composants

| | |
| --- | --- |
| **Qui** | 👤 Pilote |
| **Commandes** | `/import-ds`, puis la boucle des composants |
| **Entrées** | `design/ds-export/` · stack de la config |
| **Sorties** | tokens, styles et composants dans le code · portail et doc à jour · rapports `qa/` · backlog coché pour les composants verts |
| **Durée type** | 1 à 2 jours |

1. **Stack react ou nextjs uniquement** : dans un second terminal, lance `npm run storybook` et attends « Storybook started » ; pour Next.js, lance aussi `npm run dev` dans un troisième. Laisse-les ouverts pendant toute la boucle : sans Storybook, le script refuse de démarrer, car le contrôleur QA ne pourrait rien tester.
2. `/import-ds` : il refuse de démarrer si la stack n’est pas choisie.
3. `/next-step` propose ensuite de lancer la boucle. Réponds « oui », ou lance-la toi-même :

```bash
scripts/loop.sh composants                                        # macOS, Linux, Git Bash
powershell -ExecutionPolicy Bypass -File scripts/loop.ps1 composants   # Windows
```

**Avant de lancer la boucle sous Windows :** ouvre trois terminaux PowerShell dans le dossier du projet : un pour `npm run storybook`, un pour `npm run dev` (Next.js), un pour la boucle. Lance la boucle depuis le terminal plutôt que depuis Claude Code si tu veux suivre la progression et pouvoir l’arrêter (Ctrl+C).

**Ce que fait la boucle :** elle prend chaque composant non coché du backlog, un par un. Pour chacun, l’**intégrateur** code, puis le **contrôleur QA** vérifie : typecheck, lint, chaque story jouée comme un test (`npm run test:stories` : rendu, clavier, accessibilité, débordement, clair et sombre), règles d’or. Seul un verdict VERT coche la case, et un VERT exige que chaque contrôle ait réellement tourné. Après 3 tours ratés, l’écart est noté dans `workflow/blocages.md` et la boucle passe au suivant.

Si un contrôle ne peut pas tourner (Storybook arrêté, commande refusée), le verdict est **BLOQUÉ** : la boucle s’arrête tout de suite au lieu de consommer des tours, et `workflow/STOP-BOUCLE.md` dit quoi faire. Règle le problème, puis relance : la boucle reprend avec les éléments encore décochés du backlog (dont ceux restés ROUGE après 3 tours).

| Verdict | Ce que ça veut dire | Ce qui se passe |
| --- | --- | --- |
| **VERT** | tous les contrôles obligatoires ont tourné et passent | la case est cochée, composant suivant |
| **ROUGE** | un contrôle a tourné et échoue : défaut dans le code | tour suivant (3 au maximum, le dernier avec un modèle plus fort) |
| **BLOQUÉ** | un contrôle n’a pas pu tourner : problème d’environnement | la boucle s’arrête ; `workflow/STOP-BOUCLE.md` dit quoi faire |

Chaque rapport de QA est écrit dans `qa/qa-<Composant>-tour<N>.md` (pages : `qa/qa-page-<page>-tour<N>.md`), avec la liste des commandes lancées et leur résultat (section « Preuves »).

**Tester à la main les stories d’un composant** (par exemple après une retouche), Storybook lancé :

```bash
npm run test:stories -- -g "Drawer"                    # macOS, Linux, Git Bash
npx playwright test tests/stories.spec.ts -g "Drawer"  # Windows PowerShell (PowerShell supprime le « -- » de npm)
```

Compte 2 à 5 secondes par story ; le tout premier passage est plus long, le temps que Storybook compile.

**Ton rôle :** relis les diffs et les captures par lots, puis commit.

---

### Étape 6 — Assembler les pages

| | |
| --- | --- |
| **Qui** | 👤 Pilote |
| **Commande** | la boucle des pages |
| **Entrées** | composants validés · données de démo |
| **Sorties** | pages vérifiées, reliées au portail · mesures de performance par page (`qa/perf.json`) |
| **Durée type** | 2 jours |

```bash
scripts/loop.sh pages                                             # macOS, Linux, Git Bash
powershell -ExecutionPolicy Bypass -File scripts/loop.ps1 pages   # Windows
```

À chaque page, le contrôleur mesure aussi la performance de **cette page** (Lighthouse, 3 passages, passage médian) **en profil mobile** : réseau 4G lent et processeur ralenti, comme un téléphone courant. C’est le mobile qui fait foi : Google classe les sites sur leur version mobile. `/qa all` mesure en plus l’ordinateur, à titre d’information.

| Mesure | Seuil de départ |
| --- | --- |
| Score Lighthouse | 85 minimum |
| LCP (affichage du contenu principal) | 2,5 s maximum |
| CLS (stabilité de la mise en page) | 0,1 maximum |
| TBT (temps de blocage) | 300 ms maximum |
| JavaScript / images par page | 300 Ko / 200 Ko maximum |

Les seuils se règlent dans `decade.config.json` → `performance`. Au premier projet, ils ne font qu’avertir (`"bloquant": false`).

**Mesurer à la main**, après `npm run build` :

| Pour mesurer | Commande |
| --- | --- |
| tout le site, mobile | `npm run perf` |
| tout le site, ordinateur | `npm run perf:desktop` |
| une page, mobile | `npm run perf:page -- liste-produits` (PowerShell : `node scripts/perf-page.mjs liste-produits`) |
| une page, ordinateur | `npm run perf:page -- liste-produits --desktop` (PowerShell : `node scripts/perf-page.mjs liste-produits --desktop`) |

Le serveur de mesure démarre seul (Next.js : port 4100), `npm run dev` peut rester ouvert. Rapports dans `qa/lighthouse/mobile` et `qa/lighthouse/ordinateur`.

---

### Étape 7 — Vérifier, faire la recette, publier

| | |
| --- | --- |
| **Qui** | 👤 Pilote, qui fait aussi la recette |
| **Commandes** | `/qa all`, puis `/publish` |
| **Entrées** | toutes les pages vertes · recette du pilote |
| **Sorties** | `qa/qa-all.md` · portail et documentation · `livraison/<projet>-v<version>.zip` · `livraison/LIVRAISON.md` · commandes Git |
| **Validation** | le pilote fait la recette sur le portail et la note dans `BRIEF.md` |
| **Durée type** | 1 jour |

1. `/qa all` : contrôle complet (build, tests, captures, accessibilité, performance de tout le site, en mobile puis en ordinateur).
2. **Recette** : le pilote suit `qa/recette.md` (une case par page, avec le lien du portail et les points à regarder), puis note sa recette dans `BRIEF.md` (« Recette du pilote »).
3. `/publish` : il vérifie que la QA est verte et que la recette est notée, puis prépare le portail, la doc et le package de livraison.
4. Lance toi-même les commandes Git que `/publish` affiche : commit, push, tag.

---

## 4. Livrer le package de maquettes

### 4.1 Ce que contient la livraison

| Élément | Contenu |
| --- | --- |
| **Lien public** | le portail en ligne (GitHub Pages ou Vercel, selon `hebergement`) : toutes les pages par parcours, et la documentation |
| **Package** `livraison/<projet>-v<version>.zip` | **html** : le dossier `dist/` complet, qui s’ouvre sans serveur · **react / nextjs** : les sources (sans `node_modules` ni secrets), le build et les commandes de lancement |
| **`livraison/LIVRAISON.md`** | contenu du package, version du design system, lien public, résultats QA et performance, points ouverts, où brancher les données |
| **Documentation** (dans le portail) | démarrage, architecture, guide de marque, tokens, fiche de chaque composant (règles, exemple vivant, code), pages, JavaScript / SCSS, journal des versions, performance |
| **Design system** | le lien du design system dans Claude, validé, et la version indiquée dans le portail |

### 4.2 Publier

1. Relis `livraison/LIVRAISON.md`.
2. Lance les commandes Git affichées par `/publish` :

```bash
git add -A
git commit -m "Livraison maquettes v1.0.0"
git tag v1.0.0
git push origin main --tags
```

3. **GitHub Pages**, la première fois seulement : Settings → Pages → Source « GitHub Actions ». Ensuite, chaque push sur `main` republie le site.
4. Vérifie le lien public : le portail, une page de chaque parcours et la documentation.

### 4.3 Transmettre

- **Au client** : le lien public, le lien du design system, et `LIVRAISON.md`.
- **À l’équipe backend** : le package, et la page « Comment brancher les données » de la documentation. En HTML, ce sont les fichiers de `src/data/` ; en React / Next.js, la couche `src/lib/api/`.

---

## 5. Après la livraison : mises à jour du Figma

Le designer modifie ou ajoute des composants ? On ne refait pas tout.

1. `/sync-figma` compare le Figma à la photo prise lors de l’audit. Il classe chaque composant en **nouveau**, **modifié** ou **supprimé**, puis le contrôle avec les **règles d’or**. Verdict : conforme, à corriger par le designer, ou écart à valider par le pilote.
2. Le pilote **coche** les changements acceptés dans `design/sync/sync-AAAA-MM-JJ.md`. Les retours au designer sont dans `design/sync/retours-designer.md`.
3. Relance `/sync-figma` : il prépare `design/pack-maj.zip`, qui ne contient que les composants acceptés.
4. Dans le design system, dans Claude, colle les prompts de mise à jour. Le design system passe à une nouvelle version (par exemple 1.3 → 1.4), avec un journal des changements.
5. Dézippe le nouvel export dans `design/ds-export/`, puis lance `/import-ds`. Seuls les composants changés sont repris, et les pages qui les utilisent sont revérifiées.
6. `/qa all`, puis `/publish` : nouvelle version du package.

**Les 9 règles d’or :**

1. tokens seulement ;
2. tous les états ;
3. une version mobile ;
4. accessibilité ;
5. pas de doublon ;
6. nommage Decade ;
7. mouvement du catalogue ;
8. identité respectée ;
9. README complet.

---

## 6. Aide-mémoire

| Quand | Commande | Qui valide ensuite |
| --- | --- | --- |
| Tout début du projet | `/build-front <lien Figma>` | pilote (BRIEF) |
| À chaque session | `/next-step` | — |
| Étape 2 | `/audit` | pilote (go / no-go, corrections UX) |
| Étape 3 | `/pack-design` | — |
| Étape 4 | prompts dans Claude Design | pilote (design system) |
| Étape 5 | `/import-ds` + `scripts/loop.sh composants` | pilote (relecture) |
| Étape 6 | `scripts/loop.sh pages` | pilote |
| Tester les stories d’un composant | `npm run test:stories -- -g "<Composant>"` (PowerShell : `npx playwright test tests/stories.spec.ts -g "<Composant>"`) | — |
| Étape 7 | `/qa all` puis `/publish` | pilote (recette) |
| Nouvelle livraison du designer | `/sync-figma` | pilote (changements acceptés) |
| Régénérer la doc, à tout moment | `/docs` (ou `/docs verifier` pour contrôler sans modifier) | — |
| Voir la consommation de tokens | `/conso` | — |
| Préparer la passation backend (pour une autre équipe ou IA) | `/handoff` | — |

**Fichiers à connaître :**

| Fichier | Rôle |
| --- | --- |
| `decade.config.json` | tous les réglages du projet : stack, pages, seuils d’audit et de performance, nombre de tours, outils |
| `BRIEF.md` | décisions du projet, validations du pilote |
| `workflow/backlog.md` | ce qui reste à faire ; une case n’est cochée que si la QA est verte |
| `workflow/blocages.md` | ce que les boucles n’ont pas réussi à terminer |
| `workflow/STOP-BOUCLE.md` | présent seulement quand une boucle s’est arrêtée sur BLOQUÉ : ce qui bloque et quoi faire (supprimé au prochain lancement) |
| `tests/stories.spec.ts` | le test de toutes les stories, fourni par le plugin (ne pas modifier) |
| `lighthouserc.cjs`, `lighthouserc.desktop.cjs` | la mesure de performance : mobile (référence) et ordinateur |
| `audit/`, `qa/` | rapports d’audit et de QA |
| `design/pack.zip`, `design/ds-export/` | l’aller et le retour avec Claude Design |
| `livraison/` | le package et `LIVRAISON.md` |

---

## 6 bis. Économiser les tokens : le bon modèle pour chaque tâche

Le skill `decade-modeles` choisit le modèle le moins cher qui réussit du premier coup :

| Tâche | Modèle |
| --- | --- |
| Session principale du projet | sonnet (réglé dans `.claude/settings.json`) |
| `/decade-front:next-step`, sessions de boucle, documentation | haiku |
| Pack Claude Design, intégration, contrôle QA | sonnet |
| Audit du Figma, règles d’or de `/sync-figma` | opus |
| Dernier tour d’une boucle encore ROUGE | opus (escalade) |

Ce que tu fais, toi :
- Ne passe pas la session en opus « pour aller plus vite » : les agents qui en ont besoin l’utilisent déjà.
- Entre deux étapes, tape `/compact` : l’état du projet est dans les fichiers, rien n’est perdu.
- Pour changer un réglage sur un projet : `modeles` dans `decade.config.json`.
- Pour voir ce que le projet a consommé : `/decade-front:conso` (total, par étape, par modèle, par agent, comparé au budget de la stack). Le détail reste dans `workflow/conso.md`.

Ordres de grandeur pour ~35 composants et 6 pages (estimation à confirmer par `/decade-front:conso`) :

| Stack | Tokens totaux | dont composants + pages |
| --- | --- | --- |
| HTML / SCSS / JS | ≈ 25 M | ≈ 20 M |
| React | ≈ 30 M | ≈ 25 M |
| Next.js | ≈ 34 M | ≈ 28 M |

Environ 85 % de ces tokens sont relus depuis le cache (beaucoup moins chers) ; ce qui coûte, ce sont les tours de boucle et le modèle utilisé.

---

## 7. Garde-fous : ce que Claude ne fera pas

Ils sont actifs dans tous les modes, même quand les boucles tournent seules.

| Claude ne fera pas | Ce que tu fais à la place |
| --- | --- |
| `git push` (même simple), push forcé, `git reset --hard` | relire, commit et pousser toi-même |
| `rm -rf`, `git clean -f` | supprimer toi-même les fichiers indiqués |
| lire ou modifier `.env`, des clés ou des certificats | gérer les secrets hors de Claude |
| écrire hors du projet | — |
| modifier `design/ds-export/` | retoucher dans Claude Design, réexporter, `/import-ds` |
| écrire une couleur, une durée ou une courbe d’animation en dur dans un composant | rien : Claude reçoit le message et utilise un token |
| cocher une case sans verdict VERT du contrôleur QA | lire `workflow/blocages.md` et décider |

Chaque fin de sous-agent est tracée dans `workflow/logs/agents.jsonl`.

---

## 8. Dépannage

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| `/build-front` : « Figma non joignable » | serveur MCP Figma absent ou non connecté | section 1.4 : `claude mcp add … figma …`, puis `/mcp` → **figma** → **Authenticate** |
| « This Figma file could not be accessed » | ton compte Figma n’a pas accès au fichier, ou lien qui n’est pas un fichier Design | « Utilise l’outil whoami de Figma » pour voir le compte connecté ; demander à l’agence de l’inviter |
| Figma répond, puis s’arrête en plein audit | limite d’appels Figma atteinte (siège View, Collab ou Starter) | demander un siège Dev ou Full (section 1.1, point 5) |
| `/build-front` : siège View ou Collab signalé | pas de siège Dev ou Full | demander un siège Dev avant de lancer l’audit |
| design-figma : écriture refusée dans le fichier | siège Dev, View ou Collab, ou pas d’accès en édition au fichier | siège **Full** et invitation en édition avec l’e-mail de `whoami` (section 1.7) |
| design-figma : « use_figma introuvable » | serveur local de l’app Figma desktop branché à la place du serveur distant | `claude mcp remove figma`, puis la commande `claude mcp add … https://mcp.figma.com/mcp` (section 1.4) |
| Lighthouse : « Chrome not found » | Google Chrome absent du poste | Windows, macOS : installer Google Chrome. Linux, WSL : `npx playwright install chromium` puis `sudo npx playwright install-deps chromium`. Puis relancer `npm run perf` |
| Playwright : « Executable doesn’t exist » | navigateur de test non téléchargé | `npx playwright install chromium` dans le projet |
| `/build-front` : « Projet déjà démarré » | la config et le BRIEF existent | utiliser `/next-step` |
| `/next-step` : « Nouveau projet » | pas de config ni de BRIEF | lancer `/build-front <lien Figma>` |
| `/import-ds` : « Stack non choisie » | champ `stack` vide | choisir la stack (html, react, nextjs), remplir la config, relancer |
| Storybook MCP ne répond pas (react, nextjs) | Storybook non lancé, ou version < 10.3 | `npm run storybook` dans un second terminal ; sans Storybook lancé, la boucle refuse de démarrer |
| « ⛔ Storybook ne répond pas » au lancement de la boucle | Storybook arrêté | `npm run storybook` dans un autre terminal, attendre « Storybook started », relancer la boucle |
| « ⛔ Boucle arrêtée … BLOQUÉ » | un contrôle n’a pas pu tourner (commande refusée, script manquant) | lire `workflow/STOP-BOUCLE.md`, faire l’action indiquée, relancer la boucle |
| Next DevTools MCP muet (nextjs) | serveur de développement arrêté, ou Next.js < 16 | `npm run dev` dans un second terminal |
| Claude ne propose pas de créer un design system | design systems désactivés (Enterprise : désactivés par défaut) | l’administrateur active Artifacts puis Design systems dans les réglages de l’organisation |
| Le design system est sur `claude.ai/design` | créé sur l’ancien site, qui ferme le 14 décembre 2026 | le propriétaire le déplace : « Move to Claude » (section 1.3, « Claude Design : fin du site séparé ») ; télécharger d’abord une copie zip |
| Un composant reste décoché après la boucle | 3 tours ROUGE (la boucle est passée au suivant) | lire `workflow/blocages.md`, corriger dans Claude Design si c’est visuel, relancer la boucle |
| Performance rouge sur une page | image trop lourde, JavaScript trop gros, mise en page instable | demander à Claude « diagnostique la performance de <page> » (Chrome DevTools MCP si activé) |
| Windows : le script ne se lance pas | politique d’exécution PowerShell | `powershell -ExecutionPolicy Bypass -File scripts/loop.ps1 composants` |
| `npm ci` : « EPERM … unlink … esbuild.exe » (Windows) | Storybook ou `npm run dev` tourne encore et verrouille le fichier | arrêter les terminaux du projet (Ctrl+C), sinon `Get-Process esbuild -ErrorAction SilentlyContinue \| Stop-Process`, puis relancer `npm ci` (ne pas arrêter tous les processus `node` : Claude Code en fait partie) |
| WSL : des dossiers `C:\Users\…\AppData\Local\lighthouse.xxxx` apparaissent dans le projet | sous WSL, le lanceur de Lighthouse donne au navigateur un dossier de profil au format Windows (plugin < 1.8.7) | mettre le plugin à jour (1.8.7) puis lancer `/decade-front:qa` ; vérifier d’abord avec `ls -d -- ./C:\\Users*`, puis nettoyer avec `rm -rf -- ./C:\\Users*` (ne supprime que les dossiers dont le nom commence par `C:\Users`, à la racine du projet) ; si le message « Chromium Linux introuvable » s’affiche : `npx playwright install chromium` puis `sudo npx playwright install-deps chromium` |
| WSL : fichiers `…:Zone.Identifier` dans le projet | fichiers copiés depuis Windows | aperçu : `find . -type f -name '*:Zone.Identifier' -not -path './node_modules/*'`, puis la même commande suivie de ` -delete` ; travailler dans un seul environnement (tout dans WSL, ou tout sous Windows) |
| `npm run perf` : « EADDRINUSE … :3000 » | `npm run dev` occupe le port 3000 (plugin < 1.8.7) | mettre le plugin à jour (1.8.7) puis lancer `/decade-front:qa` ; en attendant, arrêter `npm run dev` pendant la mesure |
| `npm run test:stories -- -g "X"` teste toutes les stories (Windows) | PowerShell supprime le `--` | `npx playwright test tests/stories.spec.ts -g "X"` |
| Une story échoue au premier passage par délai dépassé | Storybook compile la story à la demande | relancer ; laisser Storybook ouvert entre deux boucles évite la compilation |
| La doc affiche du Markdown brut (`**`, `|---|`, `#`) ou n’a pas le style habituel | doc écrite sans le kit Decade | `/decade-front:docs` : remet la doc sur le kit, la reconstruit et la contrôle |
| `ERR_UNSUPPORTED_ESM_URL_SCHEME` (Windows) | import d’un chemin `C:\` | déjà traité dans les modèles Decade (`pathToFileURL`) ; à signaler si ça revient |
| « Unknown command: /build-front » | le nom court n’est pas reconnu dans ton environnement | taper le nom complet : `/decade-front:build-front`, `/decade-front:next-step`… (tape `/decade` pour l’autocomplétion) |
| `/plugin` : « Duplicate hooks file detected » | ancienne version du plugin en cache | `/plugin uninstall decade-front@decade`, `/plugin marketplace update decade`, `/plugin install decade-front@decade` ; sinon supprimer `%USERPROFILE%\.claude\plugins\cache\decade` |
| Le plugin modifié n’est pas pris en compte | même numéro de version, Claude Code garde la copie en cache | monter la version dans `plugin.json` et `marketplace.json`, puis `/plugin marketplace update decade` |
| La consommation de tokens grimpe | session principale en opus, gros fichiers lus | vérifier `"model": "sonnet"` dans `.claude/settings.json` et `/model` ; `/compact` entre deux étapes (skill `decade-modeles`) |

---

## 9. Checklists

### Avant de démarrer

- [ ] Prérequis réunis (section 1.1), dont un siège Figma Dev ou Full, et la création d’un design system possible dans Claude
- [ ] Poste installé (section 1) : `/plugin` montre decade-front, `/mcp` montre figma connecté
- [ ] Dépôt créé et modèle copié (section 2)
- [ ] Accès au Figma de l’agence, testé avec ton compte (les pages s’affichent)
- [ ] Réponses du cadrage prêtes (pages, stack, hébergement, contraintes du client)

### Avant de livrer

- [ ] `qa/qa-all.md` est VERT
- [ ] `workflow/blocages.md` est vide, ou ses points sont acceptés par le pilote
- [ ] La recette du pilote est notée dans `BRIEF.md`
- [ ] Le portail affiche la bonne version du design system
- [ ] La page Performance est verte **sur mobile** (ou ses avertissements sont acceptés au premier projet)
- [ ] `livraison/LIVRAISON.md` est relu
- [ ] Commit, tag et push faits par le pilote
- [ ] Le lien public est vérifié (portail, un exemple par parcours, documentation)
- [ ] Liens transmis au client et à l’équipe backend qui intègre

---

*Workflow Decade · plugin decade-front. Pour aller plus loin, voir la documentation « Workflow Figma → Claude Design → maquettes front » et le README du dépôt `decade-claude-plugins`.*
