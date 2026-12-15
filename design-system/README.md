# MyCard — Design System « Nuit bleutée, verre givré »

Design system iOS de MyCard, découpé selon les **Apple Human Interface Guidelines** (fondations,
barres, contenu, contrôles, modalités, statut) + quelques extensions propres à MyCard.
Aucun outil de build : ouvrez simplement les fichiers dans un navigateur.

| Fichier | Rôle |
|---|---|
| `styles.css` | **Source unique** : tokens (`:root`) puis classes de composants |
| `index.html` | Guide vivant : fondations + tous les composants, **Dev Mode** (inspecteur) et **Copier comme prompt** |
| `concept.html` | Deux écrans concept (Collection en grille + Détail de carte) construits uniquement avec les composants |
| `icons.html` | Sprite d'icônes SVG (source unique, copié en haut de `index.html` et `concept.html`) |
| `theme.js` | Sélecteur Nuit / Jour partagé (choix mémorisé dans le navigateur) |

## Principe

- Fond **bleu-noir uni** (`--bg #070B1A`), les illustrations de cartes apportent la couleur.
- **Verre givré** : base bleu nuit translucide + flou + liseré clair (`--mat-*`, `--glass-edge`).
- **Une seule teinte d'action** : `--tint #2B63F0` pour les remplissages, `--tint-ink #7DB0FF` pour le texte d'action sur fond sombre.
- **Inter** pour la lecture, **Barlow Condensed** uniquement pour le grand titre et le titre 1.
- Coins continus (14 / 22), boutons en pilule, cibles tactiles ≥ 44 pt, zones sûres respectées.
- Icônes au trait 1,6 arrondi, dessin original. Jamais d'emoji ni de SF Symbols.

## Contrastes vérifiés (calcul WCAG 2.x)

| Paire | Ratio |
|---|---|
| `--label` sur `--bg` | 17,6:1 |
| `--label-2` (62 %) sur `--bg` / `--bg-3` | 7,0:1 / 6,2:1 |
| `--label-3` (45 %) sur `--bg` | 4,2:1 (texte court, placeholders) |
| blanc sur `--tint` | 5,07:1 |
| blanc sur `--destructive` | 4,57:1 |
| `--tint-ink` sur `--bg` / `--bg-3` / verre | 8,9:1 / 7,2:1 / 7,4:1 |
| `--destructive-ink` sur `--bg` | 6,95:1 |
| `--on-gold` sur `--gold` | 9,9:1 |
| texte des pastilles de rareté (pire cas) | Nuit 5,6:1 · Jour 5,1:1 |
| Jour : `--label` / `--label-2` / `--tint-ink` | 17,2:1 / 5,1:1 / 5,7:1 |

## Ajouter un token

1. Déclarez-le dans `:root` de `styles.css` (et dans `:root[data-ds="jour"]` s'il change en Jour).
2. Si c'est une couleur de remplissage, ajoutez sa couleur de texte `--on-…` et vérifiez le contraste (≥ 4,5:1 pour du texte).
3. Ajoutez son nom dans `varGroups` (script de `index.html`) pour qu'il apparaisse dans les prompts, et dans un `data-sw` de la section Couleurs pour sa pastille.

## Ajouter un composant

1. Écrivez ses classes dans `styles.css`, en n'utilisant **que des tokens**.
2. Ajoutez une `<section id="cle">` dans `index.html` avec ses variantes et états, chaque exemple portant `data-insp="cle"`.
3. Ajoutez l'entrée `SPECS.cle` (nom, fichier, description, props, tokens, mesures) : le bouton « Copier comme prompt » et l'inspecteur apparaissent automatiquement.
4. Ajoutez le lien dans la barre latérale, dans la bonne catégorie HIG.

## Ajouter une icône

Ajoutez un `<symbol id="i-…" viewBox="0 0 24 24">` dans `icons.html` (traits seulement, pas de remplissage),
puis recopiez le bloc entre `<!--SPRITE:START…-->` et `<!--SPRITE:END-->` dans `index.html` et `concept.html`.

## Changer de thème

Tout ce qui est visuel est un token : un nouveau thème = de nouvelles valeurs dans les blocs `:root`
de `styles.css`. Les composants, le guide et le concept suivent automatiquement.

## Implémenter dans l'appli

Dans `index.html`, choisissez le langage (React est proposé en premier, l'appli MyCard étant en React),
puis « Installer le design system » pour un prompt complet, ou « Copier comme prompt » sur un composant.
Il est appliqué à l'appli par `app/src/styles/ds.css` (thème Nuit par défaut + formes iOS pour tous les thèmes).

### Règles vérifiées dans l'appli (audit complet)

- **Typographie** : Inter partout dans l'interface. Barlow Condensed seulement pour les grands titres d'écran,
  le logo et les scènes plein écran (ouverture du booster, déblocage MyCard+). Barlow et Unbounded restent
  réservées au dessin des cartes.
- **Une seule couleur d'action** : tous les achats (boosters, thèmes, Card Coins) utilisent le bleu `--ds-tint`.
  Le vert `--ds-ok` (plus foncé en thème Blanc) sert seulement à dire « offert / validé ». Les erreurs utilisent `--ds-destr-ink`.
- **Champs** : fond `--ds-fill3`, gris iOS en thème Blanc pour rester visibles sur les feuilles blanches.
- **Alertes** : boutons côte à côte, ou empilés (action en haut) quand les libellés sont longs.
- **Messages brefs** : bulle arrondie centrée ; dans le studio, ils s'affichent en haut pour ne pas cacher les boutons.
- **Écran du booster** : il reste sombre dans tous les thèmes (texte et bouton secondaire en clair).
