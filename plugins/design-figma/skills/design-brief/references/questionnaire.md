# Questionnaire guidé : banque de questions

Sept tours de questions, **un appel AskUserQuestion par tour**. Chaque tour compte 4 questions au plus,
chaque question 2 à 4 options, et chaque en-tête 12 caractères au plus. L'option recommandée est placée
en premier et suffixée « (Recommandé) ». Le pilote peut toujours répondre librement dans « Autre »
(liens, précisions, « à valider avec le client »).

Avant chaque tour, envoyer au pilote une ligne de contexte avec SendUserMessage, par exemple
« Tour 3/7 : le périmètre ». Sauter toute question déjà tranchée par la demande initiale ou par les
documents fournis (brief client, spécifications, charte), et le dire en une ligne : « Plateforme déjà
connue : Shopify ».

---

## Tour 1/7 : le projet

| En-tête | Question | Options (la première est recommandée) | Sélection |
|---|---|---|---|
| Offre | Quelle offre a été vendue au client ? | Essentiel (3 écrans, 1 parcours prototypé) · Standard (6 écrans, 2 parcours) · Complet (9 écrans et plus, tous les parcours) · Pas encore décidée (je recommanderai selon le périmètre) | unique |
| Projet | Quel type de projet ? | Refonte d'un site existant · Création d'un nouveau site · Landing ou opération commerciale · Évolution (nouveaux écrans sur un site existant) | unique |
| Plateforme | Sur quelle plateforme le site tourne-t-il ou tournera-t-il ? | Shopify · Adobe Commerce (Magento) · PrestaShop · Headless React (Next.js, Hydrogen…) | unique (Autre : SFCC, autre) |
| Objectifs | Quels sont les objectifs prioritaires du client ? | Augmenter la conversion · Moderniser l'image de marque · Améliorer l'expérience mobile · Lancer une marque ou une gamme | multiple |

Si la plateforme est **Headless React** : au tour 7, poser la question conditionnelle « Socle ».

## Tour 2/7 : le client et ses acheteurs

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Secteur | Dans quel secteur est le client ? | Mode et accessoires · Beauté et bien-être · Maison et déco · Alimentaire et boissons | unique (Autre : sport, luxe, B2B…) |
| Cible | Qui sont les acheteurs principaux ? | Grand public 25–45 ans · Jeunes 18–25 ans · Clientèle premium (CSP+) · Professionnels (B2B) | multiple |
| Appareil | Sur quel appareil achètent-ils surtout ? | Mobile majoritaire, plus de 60 % (Recommandé en B2C) · Mobile et desktop à parts égales · Desktop majoritaire | unique |
| Achat | Comment achètent-ils ? | Achat réfléchi, avec comparaison · Achat d'impulsion, petit panier · Achat récurrent (réassort) · Achat expert ou sur devis | unique |

## Tour 3/7 : le périmètre

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Écrans | Quels groupes d'écrans entrent dans le périmètre ? | Conversion : fiche produit, panier, tunnel · Découverte : accueil, liste produits, recherche · Compte et suivi de commande · Landing ou page de campagne | multiple (préciser dans Autre si besoin) |
| Prototype | Quels parcours faut-il prototyper ? | Ajout au panier jusqu'à la commande · Découverte jusqu'à la fiche produit · Recherche jusqu'au résultat · Création de compte et connexion | multiple |
| Marchés | Sur quels marchés le site vend-il ? | France uniquement · France et Europe (plusieurs langues) · International (plusieurs devises) | unique |
| Mode | Comment le client veut-il valider ? | Direct, validation à chaque étape (Recommandé pour un premier projet) · Auto, validation de la recherche et du rendu final | unique |

Contrôler la cohérence avec l'offre : 3 écrans pour l'Essentiel, 6 pour le Standard. Si les groupes
choisis dépassent l'offre, le signaler et demander quels écrans garder.

## Tour 4/7 : la marque

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Charte | Quelle charte graphique existe ? | Complète (logo, couleurs, typos, règles) · Partielle (logo et couleurs) · Aucune, à créer · En cours de refonte | unique |
| Liberté | Quelle liberté le client nous laisse-t-il ? | Faire évoluer la charte en la modernisant (Recommandé) · Respecter strictement la charte · Carte blanche | unique |
| Personnalité | Quelle personnalité la marque doit-elle dégager ? (2 au maximum) | Premium et épurée · Chaleureuse et naturelle · Audacieuse et colorée · Experte et rassurante | multiple, **avec aperçus** (ci-dessous) |
| Ton | Comment la marque s'adresse-t-elle à ses clients ? | Vouvoiement chaleureux (Recommandé) · Vouvoiement sobre et expert · Tutoiement complice · Selon la charte éditoriale existante | unique |

Aperçus de la question « Personnalité » (champ `preview` de chaque option) :

- **Premium et épurée** : beaucoup d'air, neutres et un seul accent, serif ou sans-serif fine pour les
  titres, angles peu arrondis, photos grand format, animations discrètes.
- **Chaleureuse et naturelle** : tons naturels ou pastel, formes arrondies, typographies humanistes,
  photos lifestyle, ton proche.
- **Audacieuse et colorée** : couleurs vives, gros titres, contrastes forts, formes affirmées,
  animations expressives.
- **Experte et rassurante** : neutres et bleus ou verts, sans-serif nette, informations denses et
  structurées, réassurance très visible, animations sobres.

Si la liberté est « Respecter strictement » et que la charte est complète, sauter les questions
Typo et Couleur du tour 5.

## Tour 5/7 : la direction visuelle

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Densité | Quelle densité d'information souhaite-t-on ? | Équilibrée (Recommandé) · Aérée, type magazine · Dense, type catalogue | unique |
| Formes | Quel style de formes ? | Légèrement arrondies (Recommandé) · Arrondies et douces · Angles nets et géométriques | unique |
| Typo | Quelle orientation typographique ? | Selon la charte · Sans-serif moderne · Serif éditorial pour les titres · Géométrique et affirmée | unique |
| Couleur | Quelle approche de la couleur ? | Selon la charte · Neutres et un accent fort · Palette vive et colorée · Tons naturels et sourds | unique |

## Tour 6/7 : images, mouvement, références

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Visuels | Quel type de visuels produit ? | Mix de packshots et de lifestyle (Recommandé) · Packshots sur fond neutre · Lifestyle, en situation · Illustrations ou 3D | unique |
| Animation | Quel niveau d'animation ? | Modéré : transitions et micro-interactions (Recommandé) · Sobre : feedback uniquement · Expressif : animations de marque | unique |
| Sombre | Faut-il un mode sombre ? | Non · Plus tard, en prévoyant les tokens · Oui, dès la v1 | unique |
| Références | Le client a-t-il des sites de référence (aimés ou à éviter) ? | Non, proposez-en dans le benchmark · Il les enverra plus tard | unique (les liens se collent dans Autre) |

## Tour 7/7 : contenus, fonctionnalités, technique

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Contenus | Qui fournit les textes ? | Rédigés par Decade, validés par le client (Recommandé) · Fournis par le client · Un mix des deux | unique |
| Photos | D'où viennent les photos ? | Photos HD fournies par le client · Shooting prévu · Banque d'images · Génération par IA (payante, sur accord) | unique |
| Fonctions | Quelles fonctionnalités spécifiques faut-il prévoir ? | Avis clients · Liste d'envies · Personnalisation ou configurateur · Click & collect ou retrait en magasin | multiple (Autre : abonnement, prix B2B, marketplace…) |
| Code | Qu'existe-t-il côté code ? | Thème de la plateforme existant · Repo avec des tokens existants (lien dans Autre) · Rien, nouveau projet | unique |

## Tour 7b : la technique de style, les polices et le consentement

Un appel AskUserQuestion à part. La question « Socle » n'est posée que si la plateforme est Headless
React.

| En-tête | Question | Options | Sélection |
|---|---|---|---|
| Styles | Quelle architecture CSS le projet utilise-t-il ? | BEM + ITCSS, standard Decade (Recommandé) · Tailwind CSS · CSS Modules · À définir par l'équipe de développement | unique |
| Polices | D'où viennent les polices en production ? | Police libre auto-hébergée (Recommandé) · Police de marque, licence web à confirmer · Service en ligne (Adobe Fonts, Monotype), à valider RGPD | unique |
| Cookies | Quel outil gère le consentement aux cookies ? | À dessiner selon les règles CNIL (Recommandé) · Plateforme existante (Didomi, Axeptio, OneTrust…), à reprendre telle quelle · À définir | unique |
| Socle | Proposer Base UI comme socle de composants (évolution prévue après la v1) ? | Le proposer au client · Pas pour ce projet · shadcn/ui sur Base UI | unique (Headless React uniquement) |

**BEM + ITCSS est le standard Decade ; Tailwind et CSS Modules sont des options.** La réponse fixe le
**profil** du kit design system (`build-ds-kit.py --profile`), donc la convention de nommage côté code
et les squelettes générés (voir `naming-conventions.md` du skill `figma-design-agent`). Les variables
CSS sont produites dans tous les cas. Si un thème de plateforme ou un repo existe déjà, reprendre son
architecture sans la changer, et le noter dans « Autre » (par exemple « Sass sans BEM » ou « CSS
natif »).

## Informations libres à recueillir

Recueillir ces informations par un court message, seulement si elles ne sont pas déjà connues :

- nom du client et du projet ;
- échéance ;
- interlocuteur décisionnaire ;
- liens (site actuel, charte, Figma existant, repo) ;
- indicateurs connus (taux de conversion, part du mobile, abandon de panier).

Les demander **toutes ensemble** avant le tour 1, ou après le tour 7 si le pilote préfère.

## Récapitulatif et validation

1. Envoyer avec SendUserMessage le récapitulatif : les réponses et, pour chacune, l'implication de
   design (voir `answers-to-design.md`), en 15 lignes au plus.
2. Poser la question finale :

| En-tête | Question | Options |
|---|---|---|
| Brief | Ce brief est-il prêt à lancer l'équipe design ? | Valider et lancer · Valider, avec des points à confirmer par le client · Corriger un point (préciser dans Autre) |

## Règles

- **Réponse « je ne sais pas » ou « à valider avec le client »** : appliquer la valeur recommandée,
  l'inscrire dans « Points à confirmer avec le client » du brief, et continuer.
- **Brief express** (si le pilote le demande) : poser seulement les tours 1, 3 et 4. Appliquer les
  valeurs recommandées pour le reste et les lister comme hypothèses.
- **Session sans personne pour répondre** : ne pas poser de questions. Appliquer les valeurs
  recommandées, les marquer comme hypothèses, et produire le brief avec la liste des points à
  confirmer.
