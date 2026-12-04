# Kit design system : de Figma au code

Le **kit design system** est le pont entre le fichier Figma et le code. Il est généré depuis Figma,
puis livré avec le handoff, et figma-to-code le consomme en premier.

Ses principes sont repris de **Claude Design** et de son format « Design System » (claude.ai) :

- **une seule source par valeur** ;
- **une note d'usage sur chaque token** ;
- des fiches de composants écrites **pour celui qui les consomme**.

## 1. Les principes

1. **Une seule source par valeur.** Les variables Figma font foi. `tokens.css` (et, en option, le preset Tailwind ou les variables Sass) et
   le format DTCG en sont **générés** et ne se modifient jamais à la main. Une valeur fausse se corrige
   dans Figma, puis on relance la génération.
   - **Si le projet a déjà des tokens dans son code**, c'est le code qui fait foi : les variables Figma
     reprennent ses noms (code syntax). Un écart entre les deux est remonté au Lead, jamais tranché en
     silence.
2. **Les noms du code partout.** La code syntax WEB de chaque variable (`var(--color-bg-default)`) donne
   son nom au token. Une variable sans code syntax est signalée dans le rapport (P1) : son nom est alors
   déduit, ce qui crée un risque de divergence.
3. **Une note d'usage sur chaque token**, rédigée dans la description de la variable Figma, qui dit où
   et sur quoi on l'utilise. Les **fonds sont cités entre backticks** : « Texte courant sur
   `color-bg-default` ». Le générateur vérifie alors le contraste dans **chaque thème** : 4,5:1 pour un
   token de texte, 3:1 sinon. Une couleur de remplissage qui porte du texte a son token `on-…`.
4. **Le README est un mode d'emploi, pas une vitrine.** Il est écrit en phrases impératives qui nomment
   les tokens : « Corps de texte en `body-m`, `color-text-primary` sur `color-bg-default` ; l'accent
   `color-action-primary` est réservé à l'action principale et aux promotions ». Il couvre la rédaction
   (tu ou vous, casse), les fondations visuelles, l'iconographie, le mouvement, les breakpoints et la
   manière de consommer le kit. Pas d'historique ni de notes de chantier.
5. **Fiche composant = contrat.** La première phrase résume le composant. Viennent ensuite : quand
   l'utiliser, **ce que fournit le consommateur** (props, contenu, conteneur, données), à faire / à
   éviter, l'accessibilité et le contrat généré (props typées, états CSS, tokens utilisés, lien Figma).
6. **L'inventaire vient de la source.** Ni token ni composant inventé. Ce qui n'a pas pu être exporté
   va dans la section « Non synchronisé » du README.
7. **Re-synchroniser, ne jamais reconstruire.**
   - Les notes d'usage et le texte écrit à la main sont conservés.
   - Les tokens disparus de Figma sont **marqués et listés**. Leur suppression se décide avec un humain.
   - Chaque synchronisation incrémente la `version` et met à jour `meta.synced`.

## 2. Le contenu du kit (`design-team/<projet>/design-system/`)

| Fichier | Pour qui | Contenu |
|---|---|---|
| `tokens.json` | agents, outils | source des tokens, au format Claude Design System : familles en listes `{name, value, usage}`, thèmes de couleur, alias `{token}`, typographie, `meta` de provenance |
| `tokens.css` | dev | variables CSS : thème clair dans `:root`, `[data-theme="dark"]`, `prefers-color-scheme`, durées à 0 ms en `prefers-reduced-motion` |
| `typography.css` | dev | une classe `.ds-text-<style>` par style de texte |
| `tailwind.preset.js` (profil `tailwind`) | dev | **seulement si le projet utilise Tailwind**. Couleurs **sémantiques** (les primitives restent internes), espacements, rayons, ombres, polices, 7 breakpoints, durées et easing, tous en `var(--token)`. Tailwind v3 : `presets` ; v4 : `@config` |
| `scss/` (profil `bem-itcss`) | dev | architecture ITCSS en 7 couches et `main.scss`. `1-settings/_settings.tokens.scss` et `main.scss` sont régénérés ; les autres couches et chaque `6-components/_components.<bloc>.scss` (bloc BEM, éléments issus des calques nommés, modificateurs issus des variantes, états) sont **créés une fois, jamais écrasés** |
| `components/<Comp>/<Comp>.module.css` (profil `css-modules`) | dev | squelette `.root`, parties en camelCase, variantes en `[data-variant]`, états, `focus-visible` ; créé une fois |
| `components/<Comp>/<comp>.variants.ts` (profil `tailwind`) | dev | squelette `cva` : une clé par propriété Figma, une valeur par option, parties (slots) issues des calques nommés ; créé une fois |
| `_tokens.scss` (option `--targets scss`) | dev | pour un projet Sass sans ITCSS : variables Sass vers les variables CSS, et mixin `from($bp)` |
| `tokens.dtcg.json` | outils | format W3C DTCG (Style Dictionary, Tokens Studio), avec les modes en `$extensions` |
| `components.json` | figma-to-code | contrat par composant : nœud et clé Figma, lien, props, états, tokens utilisés, **anatomie** (calques nommés), **noms de code** (`naming` : bloc, éléments et modificateurs BEM, classes de module, variantes cva), emplacement code à remplir (`code.path`, `code.import`, `baseUI`, `codeConnect`) ; `profile` en tête de fichier |
| `components/index.d.ts` | dev | interfaces TypeScript des props, déduites des propriétés Figma |
| `components/<Comp>/README.md` | dev, agents | fiche composant (§1.5). Le bloc `auto` est régénéré, le reste est conservé |
| `icons.json` | dev | icônes Lucide (`icon/<nom>`) et leur import `lucide-react` |
| `README.md` | tous | règles d'usage (§1.4). Créé une fois, jamais écrasé |
| `sync-report.md` | Lead, QA | ajouts, changements, absents ; variables sans code syntax ou en ALL_SCOPES ; **nommage non conforme** ; squelettes créés ; notes manquantes ; contrastes en échec ; éléments non exportés |

### Ce que le générateur déduit des propriétés Figma

| Propriété Figma | Côté code |
|---|---|
| Variante (`Variant`, `Size`…) | prop en union de chaînes, par exemple `variant?: "primary" \| "secondary"` |
| `State` = Hover / Focus / Pressed | **états CSS** (`:hover`, `:focus-visible`, `:active`), jamais des props |
| `State` = Disabled / Loading / Error / Read-only / Selected / Open | props booléennes `disabled`, `loading`, `invalid`, `readOnly`, `selected`, `open`, avec l'attribut ARIA correspondant |
| Texte (TEXT) | `children` (pour un libellé) ou prop `ReactNode` |
| Booléen | prop `boolean` |
| Permutation d'instance (icône) | prop `icon?: LucideIcon` |

Pour que ce contrat soit propre, nommer les propriétés Figma comme les futures props (`Variant`,
`Size`, `State`) et les options en mots simples (`Primary`, `M`, `Disabled`).

## 3. Générer le kit

1. Charger `figma-use`, puis passer `scripts/export-design-system.js` à `use_figma` (lecture seule, page
   `Composants · <Famille>` et `Icônes`). Enregistrer le JSON retourné dans `design-system/figma-export.json`. Si le fichier
   est volumineux, faire deux appels (variables et styles, puis composants) et fusionner les deux JSON.
2. Lancer :

   ```bash
   python3 scripts/build-ds-kit.py <projet>/design-system/figma-export.json --title "<Client>" --file-url "<URL Figma>" --profile <profil>
   ```

   Passer toujours `--title "<Client>"` : l'API Figma renvoie « Document » comme nom de fichier.
   Le `<profil>` vient du brief (« Technique de style », section 5) : `bem-itcss` (standard Decade),
   `tailwind`, `css-modules` ou `css`. `--targets` ajoute des sorties ponctuelles (`scss`, `tailwind`,
   `cssmodules`, `itcss`). Les variables CSS sont toujours produites : elles suffisent à elles seules.
   Les noms de code suivent `naming-conventions.md`.

3. Lire `sync-report.md` :
   - **corriger dans Figma** les variables sans code syntax, celles en ALL_SCOPES, les collisions, les
     contrastes en échec et les noms de la section « Nommage non conforme » (calques de composant non
     nommés compris) ;
   - **compléter** les notes d'usage (descriptions des variables Figma) ;
   - relancer les étapes 1 et 2 jusqu'à ce que la section « À corriger » soit vide.
4. Rédiger le `README.md` (règles d'usage, à partir du brief §4 et §5 et de la direction retenue) et la
   partie humaine de chaque `components/<Comp>/README.md`. Il ne doit plus rester de TODO.
5. Renseigner `CONFIG.componentNames` de `audit-handoff.js` avec les noms de `components.json`, pour la
   détection des instances détachées.

**Quand régénérer** :

- à la fin du mode system ;
- après chaque correction du design system demandée par la revue ;
- au handoff : c'est la version livrée.

## 4. Publication optionnelle : un design system navigable sur claude.ai

Avec l'accord du pilote, le kit peut aussi être publié comme **artefact Design System** sur claude.ai :
une référence navigable (fondations, composants, règles) à partager avec le client et l'équipe de
développement. Claude, Claude Design et d'autres agents peuvent ensuite la lire pour concevoir dans la
même marque.

1. `python3 scripts/build-ds-kit.py … --claude-ds <dossier>` prépare `<dossier>/project/` : un
   `tokens.json` réduit aux champs que lit l'artefact (sans la famille motion), le README et les fiches
   composants.
2. Créer l'artefact à partir du type « Design System » (outil Artifact, `list` avec le scope `types`),
   puis suivre **son** SKILL.md : index `project/design-system.json` écrit en dernier, couverture,
   envoi des fichiers. Les aperçus live des composants sont optionnels : sans eux, les fiches
   s'affichent sans rendu.
3. Ne jamais publier sans accord : la page est privée, mais on peut la partager.

## 5. Ce que figma-to-code doit en faire

Recommandations à intégrer au plugin figma-to-code :

1. **Lire le kit avant Figma** : `README.md`, `components.json`, `components/index.d.ts`, `icons.json`.
2. **Importer** `tokens.css` et `typography.css` à la racine, puis, selon la stack, brancher
   `tailwind.preset.js` ou `_tokens.scss`. Ne
   jamais recopier une valeur qui existe en token.
3. **Implémenter chaque composant selon son contrat** : props et types de `index.d.ts`, états CSS de
   `cssStates`, ARIA des props d'état. Renseigner ensuite `code.path` et `code.import` dans
   `components.json`, puis enregistrer le mapping Code Connect (`add_code_connect_map`).
4. **Icônes** : `lucide-react`, selon `icons.json`. Pas d'export SVG pour ces icônes.
5. **Écart entre le design et le kit** : une valeur absente du kit se signale, elle ne s'invente pas.
