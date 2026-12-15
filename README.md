# MyCard — cartes holographiques

Application **React** pour créer, personnaliser et collectionner des cartes holographiques, pensée comme une
**application mobile** (iPhone et Android via Capacitor) et utilisable aussi dans un navigateur.

> Projet non officiel. Voir [NOTICE.md](NOTICE.md) pour les attributions et [LICENSE](LICENSE) pour la licence.

## Organisation du dépôt
| Dossier | Contenu |
|---|---|
| `app/` | **Code source** de l'application (React + Vite). C'est ici qu'on travaille. |
| `app/src/screens/` | Écrans : accueil, bibliothèque, studio (carte + personnalisation), concours, boutique, profil. |
| `app/src/lib/` | Moteurs sans React : effets holo et fluidité (`fxEngine.js`), dessin PNG/GIF (`draw.js`, `gif.js`), ouverture des boosters (`packOpen.js`), ciel d'étoiles scintillantes des grands moments (`stars.js`), stockage, concours. |
| `app/src/styles/ds.css` | Couche **design system** appliquée à l'appli : thème Nuit et formes iOS des composants communs (tous thèmes). |
| `design-system/` | **Design system** de référence « Nuit bleutée, verre givré » (iOS HIG) : tokens, guide vivant, concept, icônes. |
| `app/ios/`, `app/android/` | Projets natifs générés par Capacitor (à ouvrir dans Xcode / Android Studio). |
| `index.html` | **Version construite** (un seul fichier), générée par `npm run build`. Ne pas modifier à la main. |
| `universal-cards.js` | Cartes de la bibliothèque universelle (les modérateurs y collent les nouvelles cartes). |
| `server/` | Serveur Node : connexion Google (voir `server/README.md`). |
| `legacy/` | Ancienne version (HTML/JS sans framework), gardée pour référence. |

## Fonctions
- **Interface d'appli** : l'écran ne défile jamais en entier. En-tête fixe, zone qui défile seule, barre d'onglets en bas
  (Bibliothèque · Concours · **Créer** · Boutique · Profil), choix secondaires dans des **feuilles qui montent du bas**.
- **Studio** : la carte reste toujours visible et s'adapte à la place ; la personnalisation en 6 étapes
  (Image · Carte · Pouvoir · Attaque · Note · Effet) est dans un panneau en bas qui défile seul.
- **Connexion** par nom d'utilisateur ou **Google** (avec le serveur et un ID client).
- **Bibliothèque** avec miniatures, recherche, tri en 5 critères ; **12 effets holographiques** (dont **Argent**, gratuit, et **Or**, réservé aux membres MyCard+), inclinaison au doigt, **gyroscope**.
- **Export** PNG 840 × 1174 ou **GIF animé** (encodeur écrit pour le projet), partage natif.
- **Fluidité** : vise 120, puis 100, 90, 60 images/s avant de simplifier l'effet ; 30 images/s au repos après 1 minute.
- **Boutique** (3 boosters gratuits par jour, boosters à acheter, thèmes, Card Coins, abonnement **MyCard+**), **concours hebdomadaire**, **modérateur** (code ou Touch ID / Face ID).
- **5 langues** (français, anglais, espagnol, allemand, arabe de droite à gauche), **7 thèmes** (Noir et Blanc gratuits, Bleu, Rouge, Violet, Vert et Arc-en-ciel à acheter dans la boutique), **photo de profil**.
- Les cartes créées avec l'ancienne version sont **retrouvées telles quelles** (mêmes clés de stockage).

## Lancer
Version construite, sans rien installer : ouvrir `index.html`, ou servir le dossier :
```bash
python3 -m http.server 8000          # puis http://localhost:8000
node server/server.js                # avec la connexion Google (voir server/README.md)
```

Développer (Node 20 ou plus) :
```bash
cd app
npm install
npm run dev        # http://localhost:5173, rechargement à chaud
npm run build      # construit et publie index.html à la racine
```

## iPhone et Android (Capacitor)
Capacitor emballe l'application dans une vraie appli native (même code).
```bash
cd app
npm run cap:ios        # construit, copie dans ios/ et ouvre Xcode (Mac obligatoire)
npm run cap:android    # construit, copie dans android/ et ouvre Android Studio
```
- iPhone : Xcode sur Mac, un compte Apple Developer (99 $/an) pour publier sur l'App Store.
- Android : Android Studio, un compte Google Play Console (25 $ une fois) pour publier.
- Dans l'appli native, la connexion Google et les futurs échanges avec le serveur demanderont l'adresse publique du serveur
  (aujourd'hui l'appli appelle `/api/...` sur la même adresse que la page).
- Les achats de Card Coins devront passer par les achats intégrés d'Apple et de Google dans les applis natives.

## Données et stockage
Tout reste **dans le navigateur** ; rien n'est envoyé à un serveur.

| Où | Clé | Contenu |
|---|---|---|
| `localStorage` | `mycard-idx:<nom>` | ordre des cartes |
| `localStorage` | `mycard-c:<nom>:<id>` | une carte (sans son image) |
| IndexedDB `mycard-media` | `img:<nom>:<id>`, `th:<nom>:<id>` | image importée, miniature |
| `localStorage` | `mycard-user`, `mycard-sort`, `mycard-q` | dernier nom, tri choisi, palier de qualité |
| `localStorage` | `mycard-theme`, `mycard-lang`, `mycard-mod`, `mycard-look` | thème, langue, mode modérateur (empreinte de la connexion), apparence des cartes |
| `localStorage` | `mycard-drop:<nom>`, `mycard-wallet:<nom>` | jour du dernier booster gratuit ouvert, solde de Card Coins |
| `localStorage` / IndexedDB | `mycard-cloud:*`, `ent:<id>`, `ext:<id>` | concours (démo) : participations, votes, résultats, images |

Chaque nom d'utilisateur a sa bibliothèque propre **sur cet appareil**. Les anciennes sauvegardes (clé `mycard-deck:<nom>`) sont converties au lancement.

## Concours hebdomadaire, booster du jour et bibliothèque universelle
Accessibles par les onglets du bas : **Concours** et **Boutique**.

**Concours.** Chaque semaine (du lundi au dimanche), un joueur inscrit une de ses cartes et vote pour celle d'un autre (un seul vote par semaine, pas pour sa propre carte).
À la fin de la semaine, la carte la plus votée est désignée n°1 et attend la **validation du modérateur**. Si elle est validée, le modérateur choisit sa rareté
et elle **rejoint la bibliothèque universelle**.

**Bibliothèque universelle.** Les cartes créées par l'auteur du projet, à débloquer dans les boosters. Elles sont décrites dans **`universal-cards.js`** (même format qu'une carte de la bibliothèque, plus `rarity`).
Les cartes `exemple-…` sont des exemples à remplacer. Une carte débloquée est copiée dans la bibliothèque du joueur (non modifiable) ; un doublon est signalé.

**Créer les cartes de la bibliothèque universelle.**
1. Crée la carte dans l'application comme n'importe quelle carte (bouton « + », personnalisation en 6 étapes : image, texte, attaques, effet…).
2. Dans les **Paramètres → Modérateur**, saisis ton **identifiant** et ton **code** (voir ci-dessous) puis « Se connecter ».
3. Ouvre ta carte depuis la bibliothèque : sous « Personnaliser » apparaissent un sélecteur de **rareté** et le bouton **« Ajouter à la bibliothèque universelle »**.
4. Appuie dessus : la carte entre **immédiatement** dans les boosters (re-appuyer avec une autre rareté la met à jour, sans doublon). Rien à copier.
5. Pour que **tous les joueurs** la reçoivent (sans serveur, l'ajout direct n'est visible que sur cet appareil), clique sur « Copier pour le fichier » et colle la ligne **juste avant la ligne `];`** de `universal-cards.js` (chaque carte est sur sa ligne, terminée par une virgule).

**Touch ID / Face ID.** Une fois connecté (identifiant + code), « Activer Touch ID / Face ID sur cet appareil » enregistre une clé WebAuthn de l'appareil (Touch ID du Mac, Face ID de l'iPhone, Windows Hello, empreinte Android). Ensuite, « Se connecter avec Touch ID / Face ID » suffit, sans retaper le code. L'application vérifie la signature avec la clé publique gardée sur l'appareil et exige la vérification biométrique. Il faut une adresse **https** (ou `localhost`) : le fichier ouvert directement (`file://`) ou une page intégrée dans un cadre peut ne pas le proposer. Chaque appareil s'active séparément ; l'identifiant + code restent la méthode de secours.

**Identifiant et code modérateur.** Seule leur empreinte (PBKDF2-SHA256, 210 000 itérations, sel aléatoire : constantes `MOD_SALT` / `MOD_HASH` dans `app/src/lib/cloud.js`) est dans le code, jamais le code lui-même ; 5 essais ratés bloquent le formulaire 60 s.
Pour en changer : calcule la nouvelle empreinte de `identifiant + "\n" + code` avec la même fonction (`modHash`) et remplace les deux constantes. C'est une protection **légère, côté navigateur** : sans serveur, elle empêche un joueur de tomber dessus par hasard, pas un attaquant déterminé (il peut modifier le code de la page chez lui — ce qui n'affecte que son propre appareil).

L'image est incluse dans l'extrait (en `data:` URL). Si elle alourdit trop le fichier (l'application prévient au-delà de 300 Ko), héberge-la et remplace la valeur de `img` par son adresse.

**Boutique et Card Coins.** L'onglet **Boutique** contient les **boosters gratuits du jour** (3 par jour, 9 avec MyCard+), des **boosters à acheter avec des Card Coins** et les **offres de Card Coins** (achetables avec de l'argent réel).

| Booster | Prix (Card Coins) | Contenu |
|---|---|---|
| Normal | 100 | chances normales (de Commune à Légendaire, ≤ 1 légendaire) |
| Peu commun | 180 | aucune carte en dessous de Peu commun, jamais de légendaire |
| Rare | 450 | aucune carte en dessous de Rare, jamais de légendaire |
| Épique | 1 500 | aucune carte en dessous d'Épique, jamais de légendaire |

Les tuiles ne montrent que le nom et le prix : le détail de chaque booster, la règle « pas de booster légendaire » et les façons de gagner des Card Coins sont expliqués dans le menu **« i »**.

**Offres de Card Coins** (modèle des gemmes de Brawl Stars : plus le paquet est gros, plus le bonus est grand ; étiquettes « Populaire » et « Meilleure offre ») :

| Paquet | Card Coins | dont offerts | Prix |
|---|---|---|---|
| 1 | 100 | – | 0,99 € |
| 2 | 330 | +10 % | 2,99 € |
| 3 | 600 | +20 % | 4,99 € |
| 4 | 1 300 | +30 % | 9,99 € |
| 5 | 2 800 | +40 % | 19,99 € |
| 6 | 7 500 | +50 % | 49,99 € |

Quand le solde ne suffit pas pour un booster, une fenêtre propose directement l'offre la plus petite qui couvre le manque (et la suivante) ; après paiement, l'achat du booster se poursuit. Tout achat demande une confirmation. Les offres, prix et bonus sont dans `COIN_PACKS` (`app/src/lib/shop.js`).
**Le paiement est simulé** : `payments.buy` (objet à remplacer) ne débite personne en mode démo. Pour de vrais paiements il faudra le serveur (Stripe, App Store, Google Play) qui vérifie le paiement et crédite le solde ; le solde actuel est sur l'appareil (modifiable par le joueur). Attention aussi aux règles des boutiques d'applications et à la loi sur les boosters aléatoires payants (certains pays les encadrent ou les interdisent) : les chances sont affichées dans le « i ».

On commence avec 300 Card Coins. On en gagne avec les **doublons** (Commune 5 · Peu commune 12 · Rare 30 · Épique 80 · Légendaire 200) et **50 Card Coins** à la première inscription de la semaine au concours (`SHOP`, `DUP_COINS`, `CONTEST_COINS`, `START_COINS`). Les « Outils démo » permettent d'ajouter 500 Card Coins.

**Boosters du jour.** 3 boosters gratuits par jour, 9 avec MyCard+ (le compteur repart à zéro à minuit, heure locale), de **5 cartes avec au plus 1 légendaire**.
Chaque carte est tirée selon sa rareté ; dès qu'une légendaire sort, les cartes suivantes du booster ne peuvent plus l'être. Une carte n'apparaît pas deux fois dans le même booster tant que sa rareté a assez de cartes.

| Rareté | Chance par carte |
|---|---|
| Commune | 60 % |
| Peu commune | 25 % |
| Rare | 10 % |
| Épique | 4 % |
| Légendaire | 1 % (≈ 4,9 % d'avoir une légendaire dans un booster) |

Les pourcentages se règlent dans `app/src/lib/cards.js` (`RARITIES`). Une rareté qui n'a aucune carte est retirée du tirage et ses chances sont redistribuées ; le tableau « Tes chances » affiche les chances réelles.

*Les chances* : le petit bouton **i** (sur l'écran du booster et pendant l'invocation) ouvre une fenêtre qui explique le tableau (rareté, nombre de cartes, chance par carte, chance par booster)
et la couleur du pack.

*L'ouverture* : le bouton « Invoquer le booster » fait apparaître le pack dans un portail de lumière (façon invocation). Le pack ressemble à un vrai booster : emballage métallisé scellé aux deux bouts
(soudures dentelées), plis, grain, relief, et un reflet qui suit le doigt. On **tape pour l'ouvrir** : le haut se déchire de l'une des **6 façons** tirées au hasard, jamais deux fois de suite
(bande arrachée, bande qui tombe, lamelles qui se soulèvent une à une, éclats, volets qui s'ouvrent, coupure en diagonale). Ensuite **chaque appui sort une carte, de la moins rare à la plus rare**,
de l'une des **4 façons** tirées au hasard (sortie du pack, retournement, chute avec impact, rotation), avec un éclat de la couleur de sa rareté (secousse d'écran pour les épiques et les légendaires).
Un récapitulatif des 5 cartes termine l'ouverture ; « Tout révéler » permet de le sauter.

**La couleur de l'invocation ne change pas les chances : elle les révèle.** Le booster est tiré avant l'animation ; sa couleur dit ce qu'il contient : gris (que des communes), vert, bleu, violet, puis or dès qu'il contient une légendaire.
La meilleure carte compte le plus, les autres font glisser la couleur un peu plus loin. Les cartes sont ajoutées à la bibliothèque dès le tirage, même si on ferme l'animation avant la fin.

**Mode démo (état actuel).** Il n'y a pas de serveur : participations, votes, résultats et validations sont stockés dans le navigateur (`mycard-cloud:*`), donc **rien n'est partagé entre joueurs ni entre appareils**.
Tout passe par un seul objet `cloud` dans `app/src/lib/cloud.js` : pour un vrai concours en ligne, il suffit de le remplacer par un client serveur (mêmes méthodes). Côté serveur, il faudra aussi faire le tirage du booster,
désigner le n°1 de la semaine et gérer le rôle de modérateur (aujourd'hui une connexion identifiant + code vérifiée dans le navigateur). Des « Outils démo » permettent d'ajouter des participants fictifs,
de simuler la fin de la semaine et de réactiver le booster.

## Icônes
Les icônes (onglets du bas, studio, boutique) sont **dessinées en SVG** dans `app/src/components/icons.jsx`, sans emoji.

## Profil (paramètres)
Onglet **Profil** : **photo de profil** (recadrée en carré 256 × 256, gardée sur l'appareil, affichée aussi dans l'onglet), pseudo et compte Google,
langue, **thème**, connexion **modérateur**, confidentialité et crédits.

## MyCard+ (abonnement)
4,99 € par mois (réglable dans `MEMBER`, `app/src/lib/shop.js`) :
- **9 boosters gratuits par jour** au lieu de 3 ;
- **tous les thèmes** débloqués (un thème non acheté revient au noir à la fin de l'abonnement) ;
- **−15 % sur les Card Coins** (prix barré affiché dans la boutique).
- l'effet **Or** en personnalisation (les cartes universelles en or restent visibles pour tous) ;
- le **nom en or brillant** (bibliothèque et Profil).

Dans la boutique, la carte MyCard+ est en **verre transparent** (« liquid glass ») ; au retour de la scène de déblocage, l'or la
recouvre en diagonale. Puis, en **descendant dans la boutique**, chaque avantage s'active quand il arrive à l'écran : le booster du jour
passe de 3 à 9, le cadenas des thèmes saute, les prix des Card Coins se barrent et le prix réduit apparaît avec « −15 % ».

Avant l'abonnement, la fenêtre MyCard+ montre un **aperçu visuel** des avantages (3 boosters contre 9, les 7 thèmes, le prix barré des Card Coins,
une de tes cartes en Or, ton nom en or). Après le paiement, une **scène de déblocage** dans l'esprit des passes de combat : le titre MYCARD+ s'écrase en argent,
une vague d'or le traverse (éclair, secousse, confettis), tampon « DÉBLOQUÉ ! », puis les récompenses tombent une à une en tuiles
et le bouton « C'EST PARTI ! » apparaît (`app/src/components/MemberFx.jsx`).
La **résiliation** n'est pas dans la boutique : Profil → Abonnement → « Gérer l'abonnement » (replié), avec confirmation.

Mode démo : `payments.subscribe` ne débite personne et l'abonnement (30 jours) est gardé sur l'appareil (`mycard-member:<pseudo>`).
Dans les applis iOS et Android, il devra passer par les abonnements de l'App Store et de Google Play, vérifiés par le serveur.

## Thèmes
| Thème | Prix | Style |
|---|---|---|
| **Nuit** (par défaut) | gratuit | bleu-noir uni et verre givré, une seule teinte bleue pour les actions (design system) |
| Noir, Blanc | gratuits | classiques, couleur unie (sans dégradé ni fond animé), façon iOS |
| Bleu, Rouge | 250 Card Coins | dégradé et fond animé |
| Violet, Vert | 350 Card Coins | dégradé et fond animé |
| Arc-en-ciel | 600 Card Coins | dégradé multicolore et fond animé |

Les thèmes payants s'achètent dans la **Boutique → Thèmes** (si le solde manque, les offres de Card Coins sont proposées, puis le thème
s'achète et s'applique). Ils sont gardés **par joueur** (`mycard-themes:<pseudo>`). Dans le Profil, un thème verrouillé affiche un cadenas
et son prix, et renvoie vers la boutique. Prix réglables dans `THEME_SHOP` (`app/src/lib/shop.js`), couleurs dans `app/src/styles/app.css` (thème Nuit : `app/src/styles/ds.css`).

Tous les thèmes partagent les formes du design system (`design-system/`, appliqué par `app/src/styles/ds.css`) : Inter pour le texte,
Barlow Condensed pour les grands titres, boutons en pilule, listes groupées arrondies, feuilles et alertes façon iOS, barre d'onglets en verre.
Chaque thème ne change que les couleurs. Un joueur qui avait l'ancien Noir par défaut passe une fois en Nuit ; il peut revenir au Noir dans le Profil.

## Langues
Interface en **français, anglais, espagnol, allemand et arabe** (RTL pris en charge). Après le pseudo, un écran propose de choisir la langue une seule fois ; elle reste modifiable ensuite via le bouton 🌐 (bibliothèque et fiche de carte). Le texte imprimé *sur* la carte (HP, Ability, weakness/resistance/retreat…) reste volontairement en anglais, comme une vraie carte à collectionner.

Limites connues : les chiffres de dimension du PNG peuvent s'afficher dans un ordre inhabituel en arabe (effet bidi standard, pas un bug) ; l'accord du pluriel arabe du compteur de cartes est simplifié (pas de forme duelle).

## Apparence des cartes
La carte a sa propre mise en page (format 3:5), une seule **forme** (coins coupés) et une seule **police des titres** (Unbounded).
La forme « arche » et les polices Cinzel et Fraunces ont été retirées.

Le **cadre** (Nuit, Ivoire, Corail, Jade) se choisit **carte par carte**, dans l'étape « Carte » de la personnalisation.
La forme est portée par une enveloppe intérieure (`.cin`) et reprise par chaque calque d'effet, jamais par l'élément incliné en 3D :
Safari ne découpe pas toujours les calques animés d'un élément 3D.

Les cartes de la bibliothèque universelle prennent automatiquement le **cadre de leur rareté** (Commune → Légendaire).
Vocabulaire de la carte : Vitalité, Pouvoir, Attaque · Force, Charge (losanges aux couleurs des éléments), Série, Édition, Point faible,
Note du créateur, numéro « № ». Les 19 **éléments** ont leurs propres noms (Sève, Braise, Marée, Foudre, Songe, Givre, Ardeur, Venin, Argile,
Zéphyr, Essaim, Granit, Brume, Mythe, Ombre, Alliage, Lueur, Brut, Cristal). Les cartes enregistrées avec les anciens textes du modèle
sont mises à jour au chargement (`modernize`). L'écran (CSS) et l'export image / GIF (canvas) suivent la même géométrie : une modification de
mise en page se fait aux deux endroits (`render` et `drawCard`).

## Effets
Holo classique · Cadre étoilé · Prisme · Nébuleuse · Mosaïque · Aurore boréale · Opale · Paillettes · Ondes · Métallique (acier brossé) · Or.

Tous les effets sont écrits pour MyCard. Le **holo classique** et le **cadre étoilé** sont des calques pré-dessinés simplement déplacés (le plus fluide).
Les neuf autres sont des « calques de lumière » en CSS (`.fxa` : trois calques sous les textes, `.fxg` : le reflet au-dessus), pilotés par
quatre variables posées à chaque image : `--px` / `--py` (position de la lumière), `--pd` (distance au centre), `--po` (intensité du geste).
Les cartes enregistrées avec les anciens effets (holo régulier, cosmos, etc.) passent automatiquement au nouvel effet le plus proche (`FX_OLD`).

## Performance
- Appuyer **5 fois vite** sur « Bonjour, … » dans la bibliothèque affiche un encart : fréquence d'écran détectée, cadence visée, images réellement affichées par seconde, palier.
- Le régulateur mesure la fréquence réelle de l'écran (120 / 100 / 90 / 60 Hz, ou 30 si le navigateur bride lui-même) et vise d'abord cette fréquence.
  S'il n'y arrive pas, il descend par étapes **120 → 100 → 90 → 60 images/s en gardant l'effet complet**, et seulement ensuite simplifie l'effet :
  palier 1 couches secondaires retirées · 2 effet une image sur deux · 3 une image sur trois. Il remonte tout seul quand il a de la marge.
  L'inclinaison de la carte reste toujours à la cadence de l'écran.
- Économie d'énergie : après 1 minute sans toucher la carte (ni gyroscope), l'animation de repos passe à 30 images/s.
- Le holo classique n'utilise plus de filtre CSS recalculé à chaque image : luminosité, contraste et saturation sont appliqués une fois au dessin des calques.
- Limites : iPhone/Safari plafonne en général à 60 Hz, et le mode économie d'énergie du téléphone ou une page affichée dans une app (iframe) peut brider à 30 Hz.

## À faire / limites connues
- **Connexion Google / Apple** : demande des identifiants OAuth, un serveur de vérification et une page hébergée
  sur ton propre domaine. Rattacher alors les cartes à l'identifiant du compte plutôt qu'au pseudo.
- Convertir les 9 effets « calques de lumière » en calques déplacés (comme le holo classique) pour viser 120 Hz sur les téléphones lents.
- L'export PNG et le GIF animé, pour les effets autres que « classique » et « reverse à étoiles », sont une approximation.
- Le GIF animé n'a pas été chronométré sur un vrai téléphone (seulement en navigateur de bureau, sans accélération graphique).
- Les polices (Barlow, Barlow Condensed) viennent de `fonts.googleapis.com`.
- Pas de tests automatisés dans ce dépôt.

## Licence
Tous droits réservés — voir [LICENSE](LICENSE) et [NOTICE.md](NOTICE.md). Les versions antérieures, dans l'historique git, contenaient du code sous GPL v3 (voir NOTICE.md).
