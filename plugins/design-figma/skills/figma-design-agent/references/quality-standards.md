# Standards de qualité (A à J)

Principes reformulés et adaptés à Figma, inspirés de **UI UX Pro Max** (nextlevelbuilder, MIT) et
d'**Impeccable** (Paul Bakaus, Apache 2.0). Ils s'appliquent dans le cadre du brief : une charte imposée
est toujours prioritaire.

## A. Direction : la règle avant le goût

- **Le brief prime.** Une charte, une police ou une palette imposées sont respectées. Réorienter un brief
  clair vers ses préférences est une faute.
- **Nature de l'interface** :
  - *Persuader* (landing, marketing) : contraste fort, rythme éditorial, une seule action principale,
    typographie expressive.
  - *Opérer* (app, back-office) : densité maîtrisée, échelle typographique fixe, états exhaustifs, très
    peu d'effets.
- **Le style suit le produit et le secteur** : une banque n'est pas un studio créatif. Lister 3 à 5
  anti-patterns propres au secteur.
- **Test « IA générique »** : si quelqu'un voyait l'écran, dirait-il aussitôt qu'une IA l'a fait ? Si
  oui, l'écran est à retravailler.

## B. Marqueurs d'une interface générée par IA (à proscrire)

Compléter avec `taste-rules.md` (nature de l'activité, une section par écran, produit en grand,
tics de rédaction).

- Inter, Roboto, Arial, Open Sans ou la police système **par défaut**. Inter est la police par défaut de
  Figma ; elle reste acceptable si la charte l'impose.
- Dégradés violet→bleu, cyan sur fond sombre, néons sur fond noir, « glow » décoratif.
- Des cartes partout, des cartes dans des cartes, une grille répétée icône + titre + texte, une icône
  dans un carré arrondi au-dessus de chaque titre.
- Tout centré, ou le même espacement partout.
- Du texte gris sur un fond coloré : utiliser une teinte plus foncée du fond.
- Des émojis à la place d'icônes, ou des familles d'icônes mélangées.
- Du #000000 ou du #FFFFFF purs : utiliser des neutres teintés.

## C. Typographie

- 1 ou 2 familles au maximum. Pistes disponibles dans Figma : Instrument Sans, Plus Jakarta Sans,
  Figtree, Onest, Outfit, Manrope, DM Sans, plus un serif éditorial en titre si la direction s'y prête.
  Vérifier la disponibilité avec `figma.listAvailableFontsAsync()`.
- **Licence** : une police de marque n'est utilisée qu'avec une licence **web** confirmée (le site la
  charge). Noter la famille, les graisses, la licence et qui fournit les fichiers sur la page `Handoff`.
- **Hébergement** : polices auto-hébergées en WOFF2, jamais chargées depuis Google Fonts ou Adobe Fonts
  (adresse IP transmise sans consentement) ; 2 familles et 4 fichiers au plus, repli aux métriques
  ajustées. Détail : `privacy-and-fonts.md` du skill `design-team`.
- **Interlignage explicite** dans chaque style de texte (en px ou en %), jamais « Auto » : il n'a pas
  d'équivalent exact en CSS.
- Échelle modulaire de ratio 1,2 à 1,333, avec 6 à 8 tailles, par exemple 12 / 14 / 16 / 18 / 24 / 32 /
  40 / 56. Préférer peu de tailles bien contrastées.
- Corps de texte à 16 px minimum, jamais sous 12 px. Interligne du corps de 1,5 à 1,7. Titres :
  interligne de 1,1 à 1,25, avec une approche légèrement négative au-delà de 32 px.
- Longueur de ligne : 60 à 75 caractères sur desktop, 35 à 60 sur mobile. Donner une largeur maximale
  aux blocs de texte.
- Graisses : corps 400, libellés 500, titres 600 à 700.
- Chiffres tabulaires pour les prix, quantités et tableaux.
- Hiérarchie par la taille, la graisse et l'espace, jamais par la couleur seule.

## D. Couleur

- Construire les gammes en **OKLCH**, un espace perceptuellement uniforme, avec
  `scripts/palette.py ramp`. Convertir en RGB pour Figma et noter la valeur OKLCH dans la description de
  la variable.
- **Neutres teintés** : chroma d'environ 0,005 à 0,015 dans la teinte de la marque
  (`scripts/palette.py neutral`).
- Répartition **60-30-10** : 60 % de fond neutre, 30 % de surfaces et texte, 10 % d'accent. L'accent est
  réservé à l'action principale et aux états clés.
- Couleurs sémantiques (succès, alerte, erreur, info) toujours accompagnées d'une icône ou d'un texte.
- La transparence sert aux voiles (scrims) et aux états. En abuser trahit une palette incomplète.
- **Mode sombre** : la profondeur vient de surfaces plus claires, pas d'ombres. Couleurs désaturées et
  non inversées. Contrastes vérifiés séparément.

## E. Espace et mise en page

- Échelle sur une base de 4 : 4, 8, 12, 16, 24, 32, 48, 64, 96. Serré à l'intérieur d'un groupe,
  généreux entre les sections.
- Paliers entre sections : 48 / 64 / 96 sur desktop, 32 / 48 sur mobile.
- Grille de 12 colonnes sur desktop, 8 sur tablette, 4 sur mobile. Largeur maximale de contenu
  constante.
- Une seule **action principale** par écran. L'action destructive est séparée et marquée.
- Préférer l'alignement à gauche et une asymétrie maîtrisée au tout-centré.
- N'utiliser une carte que pour une unité manipulable.
- **Test du plissement des yeux** : en floutant la capture, la hiérarchie reste lisible (un point
  d'entrée, puis 2 ou 3 niveaux).

## F. Détails visuels

- **Icônes : Lucide par défaut** (lucide.dev, licence ISC, usage commercial autorisé). Une autre
  famille n'est utilisée que si la charte l'impose, et jamais en mélange.
  - Grille de 24×24 avec 1 px de marge, trait de 2 px centré, extrémités et jonctions arrondies. Ne pas
    modifier ces réglages icône par icône.
  - Tailles en tokens (`icon/size/sm | md | lg` = 16 / 20 / 24). La couleur passe par une variable
    (`color/icon/default`, `color/icon/muted`, `color/icon/inverse`…).
  - Nommer les composants `icon/<nom-lucide>` (par exemple `icon/shopping-cart`), pour que le code les
    retrouve dans `lucide-react` (`ShoppingCart`).
  - Ne jamais redessiner ni modifier une icône Lucide. Si une icône manque, choisir la plus proche avec
    `scripts/lucide.py search`, ou signaler le besoin au Lead.
  - **Logos de marque** (réseaux sociaux, moyens de paiement, partenaires) : Lucide n'en fournit pas.
    Utiliser les assets officiels des marques et respecter leurs règles d'usage.
- Échelle d'élévation de 3 niveaux au maximum. Rayons cohérents avec le style. Le flou ne sert qu'à
  signaler un fond mis en retrait.
- Logos officiels uniquement, avec leurs proportions et leur zone de protection.

## G. Interaction et états

- États **Default, Hover, Focus, Pressed, Disabled** sur chaque composant interactif, plus **Loading**
  pour les boutons asynchrones et **Error / Filled / Read-only** pour les champs. Disabled est atténué
  (opacité de 38 à 50 %) mais reste lisible. Read-only et Disabled sont distincts.
- Un changement d'état ne décale jamais la mise en page.
- **Formulaires** :
  - libellé visible au-dessus du champ (jamais seulement un placeholder) ;
  - champs obligatoires signalés, avec une légende ;
  - aide persistante ;
  - erreur sous le champ, avec icône et texte qui donnent la cause et la correction ;
  - récapitulatif des erreurs en haut quand il y en a plusieurs, relié aux champs ;
  - hauteur de champ de 44 px minimum.
- Feedback : bouton en chargement pendant l'action, puis succès ou erreur. Toast de 3 à 5 s qui ne vole
  pas le focus. Confirmation des actions destructives, avec annulation quand c'est possible.
- **États vides** : expliquer la situation et proposer l'action suivante.

## H. Navigation

- Libellé et icône ensemble. La page courante est indiquée.
- Navigation basse sur mobile : 5 entrées au maximum. Barre latérale à partir de 1024 px. Fil d'Ariane
  dès 3 niveaux.
- Placement constant d'une page à l'autre, y compris pour l'aide et le contact (WCAG 3.2.6).
- Les modales ont une fermeture visible et ne servent jamais à la navigation principale.

## I. Mouvement

Le mouvement est documenté dans Figma par des tokens et des annotations, à destination du code.

- Variables `motion/duration/fast | base | slow` de type TIMING (par exemple 0,15 / 0,25 / 0,4 s) et
  un easing de type EASING (ease-out quart ou expo), avec leur code syntax. Le kit les convertit en
  `ms` et en `cubic-bezier()`.
- Repères :
  - feedback : 100 à 150 ms ;
  - changement d'état : 200 à 300 ms ;
  - mise en page : 300 à 500 ms ;
  - une sortie dure environ 60 à 70 % de l'entrée ;
  - décalage de 30 à 50 ms entre les éléments d'une liste.
- Pas de rebond ni d'élastique. Animer uniquement `transform` et `opacity`, sur 1 ou 2 éléments clés
  par vue. Toujours noter l'alternative `prefers-reduced-motion`.

## J. Rédaction de l'interface (FR)

- Boutons : commencer par un verbe d'action précis (« Ajouter au panier », pas « OK »).
- Erreurs : dire ce qui s'est passé et comment corriger, sans jargon ni reproche.
- Ton cohérent. Jamais de lorem ipsum.
