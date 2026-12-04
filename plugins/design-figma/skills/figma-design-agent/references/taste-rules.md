# Règles « taste » adaptées à Figma

Ce fichier reformule pour Figma les règles du skill open source **taste-skill** (Leonxlnx, licence MIT,
`tasteskill` 2.5.1, relu le 1er décembre 2026). taste-skill vise des sites « au niveau de figma.com et
x.ai » plutôt qu'une landing page générique : textes simples, un seul système, une section par écran,
bords égaux, vraies photos, peu d'effets.

**Deux usages** :

- **Toujours** : appliquer les règles ci-dessous, même si le skill n'est pas installé.
- **Si le skill `design-taste-frontend` est installé** (`npx skills add Leonxlnx/taste-skill`) : lire en
  plus ses références (dossier du skill, `references/`) au moment indiqué dans la dernière colonne du
  tableau §6. Ne **pas** lancer ses scripts ni son « gate » sur Figma : ils contrôlent une page HTML dans
  un navigateur. Ils servent à l'étape code (voir §7).

Les standards Decade gardent la priorité : accessibilité (WCAG 2.2 AA), règles légales et
référentiel e-commerce (§6).

---

## 1. La nature de l'activité décide de tout

Avant les directions visuelles, classer le projet et l'écrire dans `02-design-system.md`.

| Activité | Exemples | Ce qui est permis |
|---|---|---|
| **Produit** (e-commerce par défaut) | mode, sport, maison, beauté vendus en ligne | photos, aplats, typographie, un bandeau de marque ; pas d'effet ni de fond animé |
| **Lieu** | boutique physique, café, hôtel, salon | photos du lieu en premier, aplats, rayons carrés, un « moment » typographique (adresse ou nom en grand) |
| **Service** | agence, cabinet, artisan | photos des personnes et du travail, un schéma fixe au plus |
| **Tech** | logiciel, SaaS, matériel, jeu | l'interface réelle du produit, schémas animés, un seul effet (fond shader, objet 3D) |

Conséquences :

- les effets, fonds dégradés ou animés, scènes et pages sombres sont **réservés au tech** ;
- la palette est choisie pour le métier, **jamais violette** (Decade : jamais de dégradé violet-bleu) ;
- rayons : nets pour la finance et les outils de développement, doux par défaut, arrondis pour les
  apps grand public, carrés pour un lieu.

## 2. Mise en page

Pour les pages **Persuader** (accueil, landing, page de marque, éditorial) :

- **Une section par écran** : à 1440 × 900, chaque section fait un ou deux écrans de haut, son titre
  en premier ; le hero est seul sur le premier écran, avec l'action principale à l'intérieur ; pas de
  titre de la section suivante qui dépasse.
- **Bords gauche et droit égaux** : chaque bloc s'aligne sur le conteneur ou sur les colonnes de la
  grille ; rien ne déborde d'un seul côté.
- **Aucune zone vide** : chaque visuel est rempli aux 7 breakpoints ; jamais de section à moitié vide.
- **Pas de légende sous les images** : une image n'est ni expliquée ni étiquetée ; les crédits photo
  tiennent en une ligne dans le pied de page.

Pour les pages **Opérer** (fiche produit, liste, panier, tunnel, compte), la règle « une section par
écran » ne s'applique pas : la densité vient du référentiel e-commerce.

**Dans Figma** (page d'accueil de la démo Lap & Layer) :

- hero en hauteur fixe = hauteur d'écran moins l'en-tête (900 − 72 à 1440) ; sections suivantes en
  auto-layout « hug » avec `minHeight` = hauteur d'écran sur desktop, contenu centré ; mobile et
  tablette : hauteur au contenu ;
- s'il reste du vide, **agrandir les images** de la section (plafond de ratio), pas les marges ;
- mesurer après chaque appel la hauteur du contenu face à celle de la section, puis vérifier sur
  capture aux 7 breakpoints (le moment typographique déborde vite à 1024 px) ;
- moment typographique : un style par breakpoint (`Display/XL`, `Display/XL/laptop`, `/tablet`,
  `/mobile`) plutôt qu'une taille modifiée dans l'écran (le texte perdrait son style) ; `clamp()` en
  code.

## 3. Le produit et les images

- **Le produit en grand**, entier, qui occupe l'essentiel de son cadre ; jamais en taille moyenne dans
  un panneau gris arrondi sur fond gris.
- **Une image différente par section**, jamais la même vue deux fois ; le même objet porte au plus
  trois sections, d'autres visuels portent le reste (usage, détails, contexte).
- **Chaque promesse d'un titre est montrée** en image (« pour la pluie » : une photo sous la pluie).
- **Le sélecteur de coloris change l'image** ; chaque coloris est montré une fois.
- **Vraies photos** : celles du client. À défaut, des photos de remplacement **sous licence**, du même
  type d'objet, listées dans `04-handoff.md` ; jamais d'images d'ambiance génériques ni d'objets
  dessinés à la place du produit. Une image générée par IA reste soumise à l'accord du client.
- **Vraies icônes** : logos réels des marques, moyens de paiement et outils cités ; Lucide pour
  l'interface.
- **Aucun fait répété** d'une section à l'autre.

## 4. Rédaction (en français)

- Le **h1 nomme la catégorie** et l'acheteur ou le lieu ; **un fait concret** sur le premier écran
  (un prix, un délai, une matière, un chiffre).
- **Un nom dans chaque titre** ; boutons = **verbe + objet** (« Ajouter au panier », « Réserver une
  table »).
- **Mots à bannir** (ils remplacent un fait) : révolutionnaire, ultime, incontournable, de pointe,
  sans effort, fluide, sublimer, booster, propulser, plonger au cœur de, véritable écrin, savoir-faire
  unique, « à portée de clic ». Les garder seulement s'ils sont littéraux pour le métier.
- **Formules toutes faites** : « Dans un monde où… », « Que vous soyez… ou… », « Ne cherchez plus »,
  « Bien plus qu'un X, un Y », « en quelques clics », « Rejoignez des milliers de… ».
- **Tournures de modèle** : la question suivie de sa réponse (« Le résultat ? Trois heures gagnées. »),
  la révélation après deux-points, le participe présent en fin de phrase (« …, garantissant un
  confort optimal »).
- Rien n'est inventé sauf ce que le brief autorise ; une valeur supposée est marquée comme hypothèse.

## 5. Mouvement

Dans les limites des tokens `Motion` du projet et de `motion-prototyping.md` :

- **Chaque élément cliquable répond au pointeur** : une carte liée monte de 2 px, une photo zoome de
  1,02 à 1,03 dans son cadre, un bouton change au survol et s'enfonce au clic, un soulignement se
  dessine.
- **Le hero entre une fois** au chargement ; une page Persuader porte **un ou deux « moments »**
  (une section qui se révèle, un mot qui se surligne), photo ou typographie hors tech.
- **Interdits** : inclinaison 3D au survol, carrousel automatique, onglets qui tournent seuls, carte
  qui bouge parce que la page défile.
- Une alternative en mouvement réduit, toujours.

## 6. Arbitrage avec les standards Decade

| Sujet | Règle taste | Décision Decade |
|---|---|---|
| Accessibilité, mentions légales | — | priment toujours (WCAG 2.2 AA, Omnibus, CNIL) |
| Carrousel | aucun | interdit pour le marketing ; **autorisé pour la galerie d'une fiche produit** (balayage, boutons précédent/suivant, jamais automatique) |
| Une section par écran | toutes les pages | pages Persuader uniquement |
| Pas de légende sous les images | absolu | les mentions obligatoires (prix de référence, origine, composition) ne sont pas des légendes |
| Photos de remplacement | recherche de photos libres | seulement si le brief l'autorise, licence vérifiée et listée |
| Coordonnées fictives | domaines `.example`, pas de vrai numéro | à appliquer aux contenus de démonstration |

**Références du skill à lire s'il est installé** :

| Moment | Références de `design-taste-frontend` |
|---|---|
| Directions visuelles (mode system) | `layout-v4.md` §1, `sections.md` (Product, Place), `system.md` (couleur) |
| Écrans (mode screens) | `sections.md`, `sections-library.md`, `photos.md`, `copy.md`, `copy-voice.md` |
| Prototype (mode motion) | `motion.md`, `moments.md` |
| Revue (mode review) | `copy-tells.md`, la checklist §5 de son `SKILL.md`, `gate.md` |

## 7. À l'étape code

Le « gate » de taste-skill (`scripts/gate.mjs`) contrôle une **page HTML** dans Chrome : hauteurs de
section, bords, débordements à 320 px, cibles tactiles, textes. Il est recommandé de le lancer sur la
page produite par figma-to-code (ou decade-front), pas sur Figma. Il demande Node 22 et Chrome.

## 8. Contrôle en revue

Ajouter à `05-review.md` une section « Taste » :

- [ ] Nature de l'activité écrite, et les effets sont cohérents avec elle.
- [ ] Pages Persuader : une section par écran, hero seul avec son action, bords égaux, aucune zone vide.
- [ ] Produit en grand, une image différente par section, chaque promesse montrée, aucun fait répété.
- [ ] Aucune légende sous les images ; vraies photos et vraies icônes, ou remplacements listés.
- [ ] Titres avec un nom, boutons verbe + objet, aucun mot ni formule bannis (§4).
- [ ] Survols et appuis dessinés ; hero qui entre ; un ou deux moments ; ni inclinaison ni carrousel
      automatique.

Un écart flagrant (page « template », mots bannis en série, effets sur une boutique) est un **P1** ;
un écart isolé est un **P2**.
