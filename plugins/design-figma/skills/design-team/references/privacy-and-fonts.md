# Polices et RGPD : règles de conception

Ce référentiel s'applique à tout projet, marchand ou non. Ce sont des rappels de conception, à faire
confirmer par le juriste ou le DPO du client : ce n'est pas un avis juridique. Le brief prime quand le
client a déjà une plateforme de consentement (CMP) ou une politique validée ; on dessine alors ses
écrans, sans les réinventer.

---

## 1. Polices

### 1.1 Licence

| Cas | Règle |
|---|---|
| Police libre (SIL Open Font License : Onest, Instrument Sans, Figtree, DM Sans…) | Usage web, app et print autorisé ; le fichier `OFL.txt` accompagne les fichiers de police dans le code. |
| Police commerciale de marque | Licence **web** confirmée par le client (souvent au nombre de pages vues), plus une licence **app** si une application native est prévue. Sans confirmation : alternative libre proche, notée dans « Points à confirmer ». |
| Police de service (Adobe Fonts, Monotype Fonts) | Chargée depuis les serveurs du fournisseur : même question RGPD que Google Fonts (§ 1.2). À valider avec le client. |

### 1.2 Hébergement : toujours chez le client

- **Aucune police chargée depuis un CDN tiers** (Google Fonts, Adobe Fonts) sans base légale : le
  navigateur transmet l'adresse IP du visiteur au fournisseur. Le tribunal régional de Munich (LG
  München I, 20 janvier 2022, 3 O 17493/20) a jugé cette transmission sans consentement contraire au
  RGPD et accordé 100 € de dommages et intérêts.
- **Règle Decade** : les fichiers de police sont **auto-hébergés** (servis par le site lui-même). Les
  polices Google sous OFL se téléchargent et s'auto-hébergent sans difficulté (par exemple via
  Fontsource).
- Dans Figma, utiliser la même famille que le code (vérifier avec `figma.listAvailableFontsAsync()`).
  Le catalogue Google de Figma sert au design ; il ne dit rien de l'hébergement en production.

### 1.3 Performance (à transmettre au code)

- Format **WOFF2** uniquement ; sous-ensemble `latin` (couvre le français : é, œ, «, €) ; `latin-ext`
  seulement si des noms propres l'exigent.
- **2 familles au maximum**, et 4 fichiers au plus ; une **police variable** dès qu'on utilise 3
  graisses ou plus.
- `font-display: swap`, `preload` des 1 ou 2 fichiers visibles au premier écran.
- Police de repli aux métriques ajustées (`size-adjust`, `ascent-override`) pour limiter le décalage de
  mise en page (CLS) au chargement.

### 1.4 Livrables

- Variables `font/family/*` avec une pile de repli complète en code syntax (par exemple
  `"Onest", "Onest Fallback", system-ui, sans-serif`).
- Section **Polices** de `04-handoff.md` et de la page `Handoff` : famille, graisses, licence, source
  des fichiers, **hébergement** (auto-hébergé), sous-ensembles, fichiers à précharger.

---

## 2. Consentement aux cookies et traceurs (CNIL)

### 2.1 Bandeau (`CookieBanner`)

- Premier niveau : **« Tout accepter » et « Tout refuser » de même niveau** (même taille, même style,
  même emplacement) et un lien ou bouton « Personnaliser ». Fermer le bandeau (croix) ou continuer à
  naviguer vaut **refus**.
- Texte court et complet : finalités (mesure d'audience, publicité, contenus tiers), lien vers la liste
  des partenaires et la politique cookies.
- Second niveau (`CookiePreferences`, tiroir ou modale) : une ligne par finalité avec un `Switch`
  **désactivé par défaut**, sauf « Nécessaires » (toujours actif, sans interrupteur actionnable) ;
  boutons « Tout refuser », « Tout accepter », « Enregistrer mes choix ».
- Le bandeau ne masque pas l'élément focalisé (WCAG 2.4.11), est atteignable au clavier en premier, et
  reste utilisable à 320 px et avec un zoom à 200 %.
- **Retrait aussi simple que le consentement** : lien « Gestion des cookies » permanent dans le pied
  de page, qui rouvre le second niveau.
- Choix conservé **6 mois** (bonne pratique CNIL), puis nouvelle demande.
- Pas de *cookie wall* (accès conditionné à l'acceptation) sans validation juridique.
- Mesure d'audience exemptée de consentement seulement sous conditions (données anonymes, réservées à
  l'éditeur, sans croisement) : à confirmer avec le client, sinon elle passe sous consentement.

### 2.2 Contenus tiers sous consentement (`ConsentPlaceholder`)

Carte (Google Maps, Mapbox), vidéo (YouTube, Vimeo), avis embarqués, chat, boutons de partage : ils
déposent des traceurs. Tant que la finalité n'est pas acceptée, le bloc affiche un **substitut** :

- titre et phrase d'explication (« Cette carte est fournie par Google Maps, qui dépose des cookies. ») ;
- bouton « Afficher la carte » (consentement pour ce contenu) et lien « Gérer mes cookies » ;
- **une alternative qui ne bloque rien** : adresse en texte, lien « Itinéraire » qui ouvre le service
  dans un nouvel onglet, lien vers la vidéo, résumé des avis.

Le composant a deux états : `Consent=Required` (substitut) et `Consent=Granted` (contenu).

---

## 3. Formulaires

| Règle | Conception |
|---|---|
| Minimisation | Seulement les champs nécessaires à la finalité. Tout champ non nécessaire est **facultatif** et dit pourquoi on le demande (« Date de naissance, pour votre cadeau d'anniversaire »). |
| Obligatoire / facultatif | Astérisque et consigne « * Champs obligatoires » en tête. |
| Consentements distincts | **Une case par finalité** (newsletter e-mail, SMS, offres des partenaires), **jamais précochée**, jamais regroupée avec l'acceptation des CGU ou CGV. Accepter les CGU ne vaut pas consentement à la prospection. |
| Prospection e-mail (B to C) | Consentement préalable obligatoire. Exception « produits analogues » seulement pour un client ayant acheté, avec une case d'opposition décochée au moment de la collecte ; la création de compte seule ne suffit pas. |
| Mention d'information (premier niveau) | Sous le bouton d'envoi, en `Body-S` lisible (contraste AA) : responsable, finalité, base légale si utile, durée de conservation, droits et lien « Politique de confidentialité ». Exemple : « <Marque> traite vos données pour gérer votre compte et vos commandes. Vous pouvez exercer vos droits d'accès, de rectification et d'effacement depuis votre espace client ou par e-mail. En savoir plus : Politique de confidentialité. » |
| Champs sensibles | Pas de donnée de santé, d'opinion ou de mesure corporelle détaillée sans consentement explicite et sans validation du DPO. |
| Données de maquette | Toujours fictives ou masquées (`i•••••@exemple.fr`, `06 •• •• •• 55`). Jamais de données réelles d'un client, du pilote ou d'une capture. |

---

## 4. Espace client et droits des personnes

- **Préférences de contact** : un `Switch` par canal et par finalité, enregistré aussitôt, avec un
  `Toast` de confirmation. Retirer son consentement est aussi simple que le donner.
- **Section « Mes données »** (ou « Confidentialité ») :
  - « Télécharger mes données » (portabilité, format lisible et réutilisable, délai annoncé) ;
  - « Supprimer mon compte » : écran de confirmation qui dit ce qui est supprimé, ce qui est conservé
    par obligation légale (factures), l'effet sur les avantages fidélité, et le délai ;
  - lien vers la politique de confidentialité et contact du DPO ;
  - délai de réponse rappelé : un mois au plus.
- Supprimer son compte ne demande ni appel, ni courrier, ni parcours caché : l'entrée est visible dans
  l'espace client.

---

## 5. Interfaces trompeuses (dark patterns) à proscrire

- Refus moins visible que l'acceptation (bouton gris, lien minuscule, second niveau obligatoire).
- *Confirmshaming* : « Non merci, je préfère payer plus cher ».
- Cases précochées, consentement groupé, interrupteurs actifs par défaut.
- Désinscription ou suppression de compte enfouie, ou plus longue que l'inscription.
- Fausse urgence pour obtenir un consentement.

---

## 6. Checklist (revue et handoff)

- [ ] Polices : licence web confirmée, fichiers auto-hébergés, WOFF2, 2 familles au plus, repli ajusté, section Polices complète.
- [ ] `CookieBanner` : « Tout refuser » de même niveau que « Tout accepter », personnalisation, croix = refus, lien permanent dans le pied de page.
- [ ] `CookiePreferences` : finalités désactivées par défaut, « Nécessaires » non actionnable.
- [ ] Chaque contenu tiers (carte, vidéo, avis, chat) a son `ConsentPlaceholder` et une alternative.
- [ ] Formulaires : champs minimaux, obligatoires signalés, consentements distincts et décochés, mention d'information et lien vers la politique de confidentialité.
- [ ] Espace client : préférences de contact, télécharger mes données, supprimer mon compte.
- [ ] Aucune interface trompeuse (§ 5) ; aucune donnée réelle dans les maquettes.
- [ ] `04-handoff.md` : liste des services tiers, leur finalité et leur catégorie de consentement.

Un manquement à cette checklist est au moins un **P1** (dimension « conformité »).

## Sources

- CNIL, *Questions-réponses sur les lignes directrices modificatives et la recommandation « cookies et
  autres traceurs »* : https://cnil.fr/questions-reponses-lignes-directrices-modificatives-et-recommandation-cookies-traceurs
- CNIL, *Exemples de formulaire de collecte de données à caractère personnel* :
  https://cnil.fr/fr/exemples-de-formulaire-de-collecte-de-donnees-caractere-personnel
- CNIL, *La prospection commerciale par courrier électronique, SMS-MMS et automate d'appel* :
  https://cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel
- CNIL, *Le droit à l'effacement* : https://www.cnil.fr/fr/le-droit-leffacement-supprimer-vos-donnees-en-ligne
- LG München I, 20 janvier 2022, 3 O 17493/20 (Google Fonts) : https://www.theregister.com/2022/01/31/website_fine_google_fonts_gdpr/
- SIL Open Font License 1.1 : https://openfontlicense.org/
