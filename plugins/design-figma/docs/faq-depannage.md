# FAQ et dépannage

## Connexion et droits

**Claude dit que Figma n'est pas connecté.**

- Claude Code : `claude mcp list` doit montrer `figma`. Sinon, dans un terminal :
  `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp`, relancer `claude`,
  puis `/mcp` → **figma** → **Authenticate**.
- App Claude (Cowork) : *Paramètres → Connecteurs → Figma*.

Vérifier ensuite avec « Utilise l'outil whoami de Figma ».

**La connexion a expiré.**
`/mcp` → **figma** → **Authenticate** à nouveau (Claude Code), ou reconnecter le connecteur (Cowork).

**Figma répond, puis s'arrête en plein projet.**
Limite d'appels atteinte. Offre Starter, ou siège View ou Collab : 20 appels par mois. Siège Full sur
Professional : 200 par jour et 10 par minute. Passer sur un siège Full en offre Professional, ou
reprendre le lendemain (« Reprends le projet design <nom> »).

**L'outil `use_figma` est introuvable.**
Le serveur branché est le serveur local de l'app Figma desktop (`127.0.0.1:3845`), qui ne sait pas
écrire. Brancher le serveur distant `https://mcp.figma.com/mcp`.

**Erreur de droits à l'écriture dans un fichier existant.**
Le compte Figma connecté doit avoir un **siège Full** et un accès en édition au fichier. Un siège Dev
n'écrit que dans ses brouillons. Dupliquez le fichier dans votre espace, ou demandez l'accès avec
l'e-mail affiché par `whoami`.

**Les annotations Dev Mode ne sont pas créées.**
Elles dépendent de l'offre Figma. Dans ce cas, l'UI Designer crée à côté de chaque écran un frame
`a11y-annotations-<écran>` qui contient les mêmes informations.

## Déroulement

**C'est long.**
C'est normal : les écritures dans Figma sont séquentielles, et le QA peut lancer 2 boucles de
correction. Pour aller plus vite :

- réduisez le périmètre (1 ou 2 écrans) ;
- passez en mode Auto ;
- réutilisez un design system existant.

**`design-lead` dit qu'il ne peut pas lancer les autres agents.**
Il a été lancé comme sous-agent (par exemple avec `@design-lead`), et un sous-agent ne peut pas en
lancer d'autres. Relancez la session avec `claude --agent design-figma:design-lead`, ou demandez « Lance
l'équipe design » dans une session normale : le skill `design-team` enchaîne alors les rôles.

**Les agents `design-*` n'apparaissent pas.**
Vérifiez la version du plugin (0.10.0 ou plus) avec `/plugin`, puis mettez-le à jour et relancez
`claude`. Les agents sont listés par `/agents`.

**Un workflow consomme trop.**
`design-review` lance 6 relecteurs et 2 contradicteurs par constat grave ; `design-build` lance au moins
2 agents par écran. Réduisez le périmètre (une section, deux largeurs) ou faites la revue avec le skill
`design-review`, qui n'utilise qu'un agent.

**La session s'est interrompue.**
Demandez « Reprends le projet design <nom> ». Claude relit `design-state.md` (phase en cours, node IDs)
et repart de la dernière étape terminée.

**Je veux changer de direction visuelle après la construction.**
Demandez-le explicitement. Le Design System Architect met à jour les primitives et les alias : les
composants et les écrans suivent, puisque tout est lié à des variables. Faites ensuite relancer un QA.

**Les personas ne correspondent pas à nos clients.**
Corrigez-les au checkpoint 1. Mieux encore, fournissez des données réelles (verbatims, analytics,
tickets) dès le brief : la recherche les synthétise au lieu de faire des hypothèses.

## Qualité

**Le design ressemble à du « déjà-vu IA ».**
Signalez-le : le QA applique le test « IA générique » (§B des standards). Vous pouvez demander :

- « Une direction plus audacieuse » ;
- « Plus sobre » ;
- « Change la typographie pour quelque chose de plus éditorial ».

**Notre charte impose Inter (ou une police jugée générique).**
La charte prime toujours. Les standards ne s'appliquent que dans le cadre du brief.

**Le QA note sévèrement.**
C'est voulu : il est indépendant et ne connaît pas les intentions du designer. Le seuil de livraison
est **≥ 30/40**, sans P0 ni P1 d'accessibilité. Les P2 et P3 restants sont listés : à vous de décider.

**Une couleur de la charte échoue au contraste.**
Elle est conservée pour les usages décoratifs et les grands aplats. Une variante plus foncée, générée en
OKLCH dans la même teinte, est proposée pour le texte et les éléments interactifs. La décision vous est
remontée.

## Breakpoints, retina et prototype

**Pourquoi 4 mises en page conçues et 3 dérivées ?**
Mobile S, Mobile L et 4K partagent la mise en page de leur voisin : ils sont générés par
redimensionnement de l'auto-layout, puis contrôlés et corrigés. Redessiner 7 mises en page
différentes coûterait plus cher sans apporter d'information au développement.

**Où sont les écrans « retina » ?**
Ils ne sont pas dupliqués : Figma travaille en pixels CSS. La version retina, ce sont les exports :
*Fichier → Exporter* sort chaque écran en PNG @2x. Côté site, les images sont servies en @2x et @3x.

**Le prototype n'a pas d'animations, seulement des transitions.**
L'API motion de Figma n'est probablement pas activée sur votre compte. Les animations sont alors
décrites dans `03b-motion.md`, et les développeurs les implémentent à partir de cette fiche.

## Images et assets

**Pourquoi des cadres gris `img-…` ?**
Aucun asset n'a été fourni et la génération d'images n'a pas été autorisée (elle est payante côté
Figma). Fournissez vos visuels, ou autorisez la génération pour certains emplacements.

**figma-to-code demande encore des icônes.**
Vérifiez que l'export en lot a bien été fait (*Fichier → Exporter*). Chaque icône du design system a un
réglage d'export SVG.

## Icônes (Lucide)

**A-t-on le droit d'utiliser Lucide dans des projets clients ?**
Oui. Lucide est sous licence ISC, et certaines icônes issues de Feather sont aussi sous MIT. Ce sont
deux licences permissives qui autorisent l'usage commercial. La seule obligation est de conserver la
mention de copyright et de permission. Elle est reportée sur la page Handoff de Figma, et il est
recommandé de la reprendre dans les mentions tierces du site. *Ce n'est pas un avis juridique : en cas
de doute sur un contrat client particulier, consultez votre conseil.*

**Il manque un logo (Instagram, Visa, PayPal…).**
Lucide ne fournit volontairement aucun logo de marque. Utilisez les assets officiels de chaque marque,
dans le respect de leurs règles d'usage, et importez-les comme images avec un réglage d'export SVG.

**L'icône voulue n'existe pas.**
Lancez `python3 lucide.py search <mots-clés en anglais>` : Lucide compte plus de 2 300 icônes. Si
aucune ne convient, ne la redessinez pas dans un écran : signalez le besoin, pour qu'une icône soit
créée dans le style Lucide (grille de 24, trait de 2, angles arrondis) et ajoutée au design system.

**Le téléchargement des icônes échoue (npm indisponible).**
Installez le plugin Figma officiel « Lucide Icons » (Figma Community), insérez les icônes nécessaires,
puis demandez : « Transforme ces icônes en composants `icon/<nom>` liés à la variable
`color/icon/default` ».

## Accessibilité et conformité

**Le design est-il « conforme RGAA » ?**
Le design est conçu et revu selon les WCAG 2.2 AA, qui couvrent le RGAA 4.1.2. La conformité RGAA se
déclare pourtant sur le **site développé**, après un audit. Le plugin supprime en amont la majorité des
défauts, mais ne remplace pas cet audit.

**Sommes-nous concernés par l'European Accessibility Act ?**
Depuis le 28 juin 2025, il s'applique notamment au e-commerce et aux services numériques grand public,
hors micro-entreprises. Pour une analyse juridique de votre cas, consultez votre conseil : ce plugin ne
fournit pas d'avis juridique.

## Outils

**Comment utiliser `palette.py` à la main ?**

```bash
python3 palette.py ramp "#2F6B4F" --name brand          # gamme 50→950 en OKLCH
python3 palette.py neutral "#2F6B4F" --chroma 0.01      # neutres teintés
python3 palette.py contrast "#6B7280" "#FFFFFF"         # ratio WCAG
python3 palette.py check paires.json                    # lot de paires (code retour 1 si échec)
```

**`audit-handoff.js` signale beaucoup de `unboundFills`.**
Des couleurs ont été posées en dur au lieu d'être liées à une variable. Demandez : « Lie toutes les
couleurs en dur aux variables du design system. »

## Polices et RGPD

**Peut-on utiliser Google Fonts ?**
Oui pour la police, non pour le chargement depuis les serveurs de Google : le navigateur leur transmet
l'adresse IP du visiteur. Les fichiers sont téléchargés et servis par le site (auto-hébergement). Les
polices sous licence OFL le permettent. Détail : `privacy-and-fonts.md`.

**Le client a déjà un outil de consentement (Didomi, Axeptio, OneTrust…).**
Dites-le au brief (tour 7b) : son bandeau est repris tel quel dans les maquettes, et seuls les substituts
des contenus tiers et le lien du pied de page sont dessinés.

**Qui valide les textes légaux (mentions, politique de confidentialité) ?**
Le juriste ou le DPO du client. Les maquettes proposent des textes de travail, signalés « à valider » dans
`04-handoff.md` ; le plugin ne donne pas d'avis juridique.
