---
name: design-brief
description: >
  Ce skill s'utilise au lancement d'un projet design, quand le skill design-team démarre sa phase 0,
  ou quand l'utilisateur demande de « préparer le brief design », de « cadrer le projet avec le
  client », de « faire le questionnaire de lancement » ou de « définir les choix de design du
  client ». Il guide le pilote de projet, question par question, pour fixer les choix du client
  (offre, plateforme, cible, périmètre, marque, direction visuelle, contenus, fonctionnalités) et
  produit un brief exploitable par l'équipe d'agents.
metadata:
  version: "0.6.0"
---

# Brief design guidé

Guider le **pilote de projet** (chef de projet Decade) à travers un questionnaire en 7 tours, puis
produire `00-brief.md`. Ce brief traduit chaque réponse en contraintes de design pour les agents.

Le pilote répond au nom du client. Il ne connaît pas toujours toutes les réponses : chaque question
propose une valeur recommandée, et une réponse « à valider avec le client » ne bloque jamais le brief.

## Ressources

- `references/questionnaire.md` : les 7 tours, avec les questions, les options, les valeurs
  recommandées, la logique de saut et la validation finale. **À suivre à la lettre.**
- `references/answers-to-design.md` : la traduction de chaque réponse en choix de design (palette,
  typographie, rayons, densité, animation, UX e-commerce).
- `templates/00-brief.md` : le format du brief à produire.
- `templates/questionnaire-client.md` : la version à envoyer au client avant l'atelier, si le pilote
  veut recueillir ses réponses en amont.

## Déroulé

1. **Préparer** :
   - lire la demande initiale et les documents fournis (brief client, spécifications, charte, site
     actuel) ;
   - noter tout ce qui y est déjà tranché, pour ne pas le redemander ;
   - si l'outil AskUserQuestion n'est pas disponible, ou si personne ne peut répondre, appliquer la
     règle « session sans personne pour répondre » du questionnaire.
2. **Annoncer** en une ligne (SendUserMessage) : « 7 tours de questions, environ 10 minutes. Répondez
   au nom du client ; en cas de doute, choisissez « Autre » et écrivez « à valider ». » Proposer le
   **brief express** (tours 1, 3 et 4 seulement) si le pilote est pressé.
3. **Recueillir les informations libres** en un seul message : nom du client et du projet, échéance,
   interlocuteur décisionnaire, liens, indicateurs connus. Seulement ce qui manque.
4. **Poser les tours 1 à 7, puis le tour 7b** (technique de style, et socle si le projet est en React), un appel AskUserQuestion par tour, chacun précédé d'une ligne de contexte
   (« Tour 4/7 : la marque »). Après chaque tour :
   - appliquer la logique de saut (par exemple, une charte stricte et complète fait sauter Typo et
     Couleur) ;
   - contrôler la cohérence (le nombre d'écrans doit correspondre à l'offre) ;
   - consigner les réponses au fur et à mesure.
5. **Récapituler** (SendUserMessage, 15 lignes au plus) : chaque réponse et son implication de design,
   tirée de `answers-to-design.md`. Exemple : « Personnalité premium et épurée : neutres et un accent,
   serif de titrage, rayons de 0 à 4 px, mise en page aérée. »
6. **Valider** avec la question finale (« Brief »). En cas de correction, reposer uniquement la
   question concernée.
7. **Produire** `00-brief.md` à partir de `templates/00-brief.md`, dans le dossier du projet
   (`design-team/<slug>/`). Y inclure :
   - la section **Préférences de design** (réponses brutes) ;
   - la section **Implications pour les agents** (traduction, une ligne par sujet) ;
   - la section **Points à confirmer avec le client** (toute réponse « à valider » ou par défaut).
8. **Rendre la main** :
   - si le skill a été appelé par `design-team`, revenir à la phase 1 ;
   - sinon, proposer de lancer l'équipe design ou d'envoyer `questionnaire-client.md` au client
     pour les points à confirmer.

## Règles

- Ne jamais poser plus de 4 questions par appel, ni plus de 4 options par question. Les libellés
  sont courts, et l'option recommandée est placée en premier.
- Ne jamais redemander une information connue : le dire en une ligne et passer à la suite.
- Le pilote garde la main : une réponse libre dans « Autre » prime sur les options.
- **Base UI** n'est proposé que pour un projet Headless React (évolution post-v1, voir `ROADMAP.md`).
- Pour l'accessibilité, la cible WCAG 2.2 AA n'est pas une question : c'est un standard Decade, à
  rappeler dans le récapitulatif.
- Le brief est écrit en français, dans le vocabulaire du client, sans jargon d'agent.
