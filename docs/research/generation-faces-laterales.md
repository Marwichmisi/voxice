# Génération des faces latérales depuis les faces avant et arrière — comparaison des familles de solutions et recommandation MVP pour Voxice

Recherche effectuée le 22 décembre 2026. Sources primaires uniquement pour les affirmations factuelles externes : articles et abstracts éditeurs (DOI), documentations officielles d'outils CAD et voxel, devlogs officiels Kenney, manuel officiel Blender, site de l'auteur d'une bibliothèque SDF de référence. Chaque affirmation externe est suivie de l'URL complète de sa source. Les raisonnements géométriques propres à Voxice sont étiquetés « Démonstration » ou « Analyse Voxice » et ne prétendent pas être des citations.

Contexte Voxice déjà verrouillé, relu avant rédaction : vérité unique = volume grille W×H×D (chaque axe entier 1–256), les six vues sont des projections éditables du volume et ne sont jamais stockées séparément (`GLOSSARY.md` à la racine du workspace, et résolution du ticket « Modèle géométrique : représentation interne et cohérence des 6 vues », https://github.com/Marwichmisi/voxice/issues/3) ; une cellule occupée contient un seul solide à tuile-forme interne 1×1 (plein, triangle demi-cellule, demi-rectangle, demi-cercle) extrudé sur une unité dans la direction du regard de la vue de pose, une couleur par face avec mémoire des faces cachées (ticket « Outils de dessin : formes paramétriques, tuiles et pinceau », https://github.com/Marwichmisi/voxice/issues/4) ; aucun nombre de profondeur n'est stocké par pixel ni par vue, la profondeur est une consigne transitoire de pose en tranches entières comptées depuis le plan de la vue de pose, même sémantique sur les trois axes (ticket « Sémantique de la profondeur : niveaux, continuité, par-vue ou globale », https://github.com/Marwichmisi/voxice/issues/6). Workflow visé (« modèle hybride » dans `GLOSSARY.md`) : dessiner face avant et face arrière, laisser le système générer les faces latérales, puis pouvoir éditer ces faces générées. Cas de test fondateurs : caisse fermée de face mais creuse vue de dessus ; épée affinée de profil ; personnage avec motif différent au dos.

Proposition rejetée par l'auteur, point de départ de cette recherche : « un pixel dessiné de face extrude par défaut une colonne pleine jusqu'au plan opposé (union des silhouettes avant/arrière) ». Si l'avant est un carré et l'arrière un cercle/triangle de même diamètre, l'union pleine donne un cube/pavé droit et perd la forme voulue ; les bords les plus larges dominent toujours ; éditer une face latérale ne change rien car chaque geste réalonge.

---

## 1. Visual hull / space carving : intersection des silhouettes extrudées

### 1.1 Définitions sourcées

- Le concept de *visual hull* pour la compréhension d'images à partir de silhouettes est introduit par Laurentini, « The visual hull concept for silhouette-based image understanding », IEEE Transactions on Pattern Analysis and Machine Intelligence, 1994 (https://doi.org/10.1109/34.273735).
- Kutulakos et Seitz définissent le *space carving* comme un algorithme prouvablement correct calculant le *photo hull*, membre spécial de la classe d'équivalence de toutes les formes 3D reproduisant les photographies d'entrée, qui « subsumes all other members of this class » — autrement dit le plus grand solide compatible avec toutes les vues (https://link.springer.com/article/10.1023/A:1008191222954).
- Dans le formalisme des champs de distance signée (SDF), l'union de deux primitives est le minimum de leurs distances et l'intersection est leur maximum (https://iquilezles.org/articles/distfunctions/). C'est la traduction exacte, en continu, de « intersection des volumes extrudés » pour le visual hull.

### 1.2 Avant et arrière sur le même axe de regard sont redondants comme silhouettes

**Démonstration.** Soit un solide S dans une grille (x, y, z), z étant l'axe avant↔arrière. La silhouette avant est l'ensemble des (x, y) tels qu'il existe un z avec (x, y, z) ∈ S. La silhouette arrière est le même ensemble, lu depuis l'autre bout : un rayon (x, y, *) rencontre S ou non, indépendamment du sens de lecture. Les deux silhouettes d'occupation sont donc **toujours égales comme ensembles** (à l'orientation miroir de l'écran arrière près). Ce qui diffère entre avant et arrière, ce n'est pas la silhouette d'occupation, c'est le motif visible en premier plan le long de chaque rayon (couleur de la première cellule rencontrée) et la géométrie des surfaces terminales.

Conséquence immédiate pour Voxice : deux vues avant/arrière ne sont jamais deux silhouettes indépendantes au sens du visual hull. Elles sont soit (i) deux motifs visibles d'un même solide (même occupation projetée, couleurs différentes), soit (ii) deux profils d'extrémité (sections aux plans z = 0 et z = D−1). Toute la confusion de la proposition rejetée vient de mélanger ces deux lectures.

### 1.3 Un solide réel peut-il avoir une silhouette avant carrée et une silhouette arrière circulaire ?

**Non, si « silhouette » signifie projection d'occupation.** Par la démonstration ci-dessus, si un rayon traverse le carré à un coin, ce rayon est occupé vu de face **et** vu de dos. La silhouette arrière d'un solide dont la silhouette avant est un carré plein est nécessairement ce même carré. Un dos visiblement circulaire (coins vides en projection) est géométriquement impossible pour tout solide dont le devant est un carré plein.

**Oui, si « face arrière » signifie profil d'extrémité au plan arrière.** Un solide dont la section au plan avant est un carré et la section au plan arrière est un disque inscrit existe : c'est un raccord carré→rond, dont toutes les sections intermédiaires sont contenues dans le carré. Sa projection avant est le carré, sa projection arrière est aussi le carré (les coins du carré avant dépassent derrière le disque), mais la première surface rencontrée depuis l'arrière est le disque au centre, entouré des surfaces de transition dans les coins. L'utilisateur qui dessine un « dos circulaire » dessine donc, sans le dire, un profil d'extrémité, pas une silhouette.

C'est ce choix sémantique — inévitable, car aucune règle ne peut satisfaire les deux lectures à la fois — qui doit être explicite dans Voxice : **la génération traite l'avant et l'arrière dessinés comme des profils d'extrémité (les dalles des plans z = 0 et z = D−1), pas comme des silhouettes à reproduire en projection.**

### 1.4 Que donne l'intersection (visual hull à deux vues opposées) ?

Intersection des deux cylindres extrudés : pour le cas carré ∩ disque inscrit, on obtient un **cylindre de section disque sur toute la profondeur**. La forme avant carrée disparaît entièrement (aucune couche n'est carrée), la forme arrière est respectée comme silhouette mais pas comme profil : le « dos » n'est plus une extrémité différente, c'est la même section partout. Le visual hull n'a de sens qu'avec des vues dans des directions différentes apportant chacune une contrainte nouvelle (côté, dessus) ; avec deux vues du même axe, la seconde est redondante en occupation (démonstration 1.2) et l'intersection ne fait qu'écraser les deux profils sur leur recouvrement. À écarter pour la génération avant/arrière de Voxice.

---

## 2. Loft / interpolation entre profils d'extrémité

### 2.1 Ce que font les CAD : transition douce entre profils ordonnés, avec correspondance

- Onshape décrit le loft comme une fonctionnalité qui « creates a solid or a surface with a smooth transition between its profiles », exigeant au moins deux profils sélectionnés en ordre séquentiel (https://cad.onshape.com/help/Content/PartStudio/loft.htm).
- Le même document donne exactement notre cas d'école : « Consider a loft between a rectangle and a circle. One profile has four vertices, while the other has none. Onshape must assume how the two profiles are connected. This assumption can lead to undesirable twisting of the loft. » La parade documentée est de découper le cercle en quatre segments pour égaliser le nombre de sommets (https://cad.onshape.com/help/Content/PartStudio/loft.htm). Autrement dit, en CAD le loft repose sur une **correspondance de sommets entre profils**, et rectangle→cercle est déjà un cas pathologique reconnu par l'éditeur lui-même.
- Le même document précise : « Loft profiles cannot contain multiple contours. Ensure all loft profiles are single contours » et « Nested loops in profiles are currently not supported » (https://cad.onshape.com/help/Content/PartStudio/loft.htm). Un personnage voxel (plusieurs composantes : tête, bras écartés, anneau d'une caisse) est hors du domaine d'un loft CAD classique.
- Blender, côté mesh, documente « Bridge Edge Loops » : création de faces entre deux boucles d'arêtes ou plus, avec options d'interpolation **Linear**, **Blend Path** (spline de Bézier) et **Blend Surface**, un nombre de **cuts** créant des boucles intermédiaires, et même un exemple de pontage de boucles de nombres de sommets différents (https://docs.blender.org/manual/en/latest/modeling/meshes/editing/edge/bridge_edge_loops.html). Là encore, l'opérateur suppose des boucles ordonnées et une correspondance de sommets (option « Twist » qui décale le sommet cible de chaque sommet source).

**Analyse Voxice.** Pour une grille discrète de pixels sans sommets de profil, la correspondance CAD n'existe pas. Il faut une règle qui (a) accepte des profils multi-composantes et à trous, (b) ne demande aucune correspondance manuelle à l'utilisateur (« quelques clics »), (c) produise des tranches entières de cellules. Trois adaptations discrètes sont comparées en 2.3.

### 2.2 Interpolation de champs de distance signée : la métamorphose sans correspondance

- La littérature sur la métamorphose par champ de distance construit les objets intermédiaires par interpolation du champ de distance entre objets de départ et d'arrivée, et revendique de pouvoir morphir entre objets de topologie différente « where no correspondence between the geometric primitives of the models needs to be established » — la correspondance y est définie par des points d'ancrage choisis par l'animateur, pas par les primitives (https://doi.org/10.1145/274363.274366).
- Dans le formalisme SDF usuel, chaque primitive exacte mesure « the distance to the closest surface » en norme euclidienne (https://iquilezles.org/articles/distfunctions/), et extruder une SDF 2D donne une SDF 3D exacte du prisme correspondant (https://iquilezles.org/articles/distfunctions/). C'est précisément la structure « profil 2D → prisme » de Voxice.
- Le mélange de matériaux dans les SDF existe aussi : le *smooth-minimum* peut retourner un facteur de mélange permettant de transitionner entre matériaux de deux formes (https://iquilezles.org/articles/smin/). Voxice ne doit pas en faire usage pour les couleurs (voir 6.4) : ce n'est cité ici que comme preuve que le mélange continu est une option connue des champs de distance, et un choix à écarter délibérément.

**Analyse Voxice.** La version simplifiée sans ancrage ni warp — interpolation linéaire des deux distances signées en coordonnées pixel alignées — est l'adaptation naturelle au cas Voxice : avant et arrière sont dessinés sur la même grille (x, y), la correspondance d'identité est le défaut raisonnable, et les profils multi-composantes sont traités sans effort supplémentaire.

### 2.3 Les trois adaptations discrètes comparées

Notations : `F(x,y)`, `B(x,y)` occupation des profils d'extrémité (1/0), `D` profondeur, `z ∈ [0, D−1]`, `t = z/(D−1)`.

**(a) Seuil pixel par pixel (interpolation binaire seuillée à mi-profondeur).**
`occ(x,y,z) = F(x,y)` si `z < D/2`, sinon `B(x,y)`. Équivalent à interpoler linéairement les valeurs 0/1 et seuiller à 0,5.
- Carré→cercle : prisme carré sur la moitié avant, colonne circulaire sur la moitié arrière, **rupture nette à mi-plan** ; les coins du carré sont tranchés d'un coup, sans transition.
- Bras dessiné devant seulement : dalle pleine sur toute la moitié avant (tranche nette à mi-profondeur, comme un mur).
- Complexité : O(W·H·D), aucune mémoire auxiliaire. C'est la règle la plus simple possible.
- Rendu pixel-art : « marches » d'un seul pas, au milieu, très visible de côté comme une cassure.

**(b) Interpolation de distances signées (SDF discrète).**
Pour chaque profil, `dF(p)` = distance signée du centre de cellule p au bord du profil (négative dedans, positive dehors, en unités de cellule, bord à +0,5 entre centres). Tranche intermédiaire : `d_t(p) = (1−t)·dF(p) + t·dB(p)`, occupée si `d_t(p) < 0`.
- Carré→cercle : les coins du carré s'arrondissent progressivement couche après couche ; sections intermédiaires = carrés aux coins de plus en plus rognés, tendant vers le disque. Aucune rupture.
- Bras devant seulement, absent derrière : pour une cellule du bras, `dF < 0`, `dB > 0` ; elle reste occupée tant que `(1−t)·|dF| > t·dB`, soit jusqu'à `t* = |dF| / (|dF| + dB)`. Le bras **s'effile et se termine en pointe dans la profondeur**, au lieu d'être coupé net. La longueur du prolongement dépend de la distance au bord du profil arrière : un pixel juste à l'extérieur du dos disparaît tôt, un pixel profondément « dans » le devant persiste longtemps. Comportement de loft fidèle.
- Silhouettes identiques (`F = B`) : `d_t = dF` partout, colonnes pleines — extrusion complète, cas Kenney retrouvé comme cas particulier.
- Complexité : deux transformées de distance O(W·H) chacune (passes locales de type chamfer/BFS ou distance euclidienne exacte — voir réserve en section 8), puis O(W·H·D) évaluations d'une combinaison linéaire. Pour le plafond Voxice 256×256×256 ≈ 16,7 millions de cellules, le coût est celui d'une seule passe arithmétique sur le volume, sans stockage supplémentaire permanent (les deux distances sont transitoires pendant le geste de génération, ce qui respecte « aucun nombre de profondeur stocké » : ce sont des distances 2D de profil au moment du calcul, pas des profondeurs par pixel conservées).
- Rendu pixel-art : la frontière bouge d'au plus une cellule par couche quand `D` est grand ; pour `D` petit (typiquement ≤ 8), chaque couche est simplement une section différente — c'est la nature voxel du résultat, pas un artefact. Vue de côté : escalier régulier approximant un chanfrein, cohérent avec l'esthétique pixel-art et avec le fait que les diagonales sont déjà des escaliers de cellules dans le modèle verrouillé.

**(c) Dalles d'extrémité seules, intervalle non rempli.**
`occ(x,y,0) = F`, `occ(x,y,D−1) = B`, intérieur vide. Variante « remplissage d'intervalle » symétrique : colonne pleine seulement si `F = B = 1`.
- Carré→cercle : deux plaques flottantes disjointes (carré épais d'1, disque épais d'1), aucun solide entre elles. Inutilisable comme forme par défaut ; ce n'est qu'un point de départ possible pour un travail manuel couche par couche, contraire à l'objectif « quelques clics ».

**Verdict intermédiaire (analyse Voxice).** (b) est la seule des trois qui donne une transition, traite les composantes multiples et les pixels présents d'un seul côté de façon continue, et dégénère proprement en extrusion pleine quand `F = B`. (a) est un repli de simplicité extrême si (b) s'avérait trop coûteuse à implémenter, au prix de la cassure à mi-plan. (c) est à écarter comme génération automatique.

---

## 3. Double carte de profondeur (modèle Kenney Shape) : ce qui est documenté, ce qui ne l'est pas

Source locale de référence déjà versée au dossier : `docs/research/kenney-shape-historique.md`, fondée sur les devlogs officiels et la documentation Kenney. Les URL primaires ci-dessous ont été re-vérifiées le 22 décembre 2026.

### 3.1 Documenté (sources officielles)

- On dessine par pixel une forme et une couleur ; les formes se pivotent (molette ou `SPACE`), `CTRL` ne change que la forme, `SHIFT` que la couleur (https://kenney.nl/knowledge-base/tools/kenney-shape-documentation).
- La profondeur se règle par pixel en niveaux discrets 1 à 8 (touches `1` à `8`, molette/`SPACE`), clic droit pour réinitialiser (https://kenney.nl/knowledge-base/tools/kenney-shape-documentation). La page officielle résume le modèle : « Create 2D pixel art using a variety of shapes, adjust the depth of individual pixels, and transform your designs into extruded 3D models » (https://kenney.itch.io/kenney-shape).
- Un multiplicateur de profondeur et un alignement de profondeur avant/centre/arrière existent (devlog 1.2.0 pour le multiplicateur et 1.4.0 pour l'alignement : « Added option to align depth (front/center/back) ») (https://kenney.itch.io/kenney-shape/devlog/308828/kenshape-140-now-available).
- La génération automatique de profondeur existe en trois bases dès la 1.3.0 : luminosité, index de couleur dans la palette, bruit (https://kenney.itch.io/kenney-shape/devlog/266988/kenshape-130-now-available).
- L'édition du dos est ajoutée en 1.5.0 : « Added editing the front- and back side », avec 10 nouvelles formes (https://kenney.itch.io/kenney-shape/devlog/375479/kenney-shape-150-now-available).
- La page officielle actuelle conserve en Limitations : « Extruding pixels means models look the same from both sides » (https://kenney.itch.io/kenney-shape) — en contradiction directe avec le changelog 1.5.0 ci-dessus, contradiction déjà signalée dans `docs/research/kenney-shape-historique.md`.
- La documentation officielle actuelle (https://kenney.nl/knowledge-base/tools/kenney-shape-documentation) **ne mentionne ni l'édition du dos, ni la façon dont avant et arrière se combinent**.

### 3.2 Non documenté (explicitement inconnu)

Aucune source primaire consultée ne documente :

1. la règle de combinaison des profondeurs avant et arrière par pixel (union des deux colonnes ? intersection ? deux surfaces indépendantes avec un vide entre elles ?) ;
2. quels attributs sont indépendants par face (couleur seule ? forme aussi ? profondeur propre au dos comptée depuis le plan arrière ?) ;
3. ce qui se passe quand un pixel existe d'un seul côté, ou quand les deux profondeurs se recouvrent ;
4. l'existence d'une édition directe des faces latérales (gauche/droite/haut/bas) — le modèle documenté reste une extrusion dont les parois latérales sont générées (https://kenney.itch.io/kenney-shape).

**Hypothèse étiquetée comme telle** (non sourcée, à ne pas prendre pour un fait) : le modèle le plus plausible est celui de deux surfaces indépendantes, chaque pixel portant une profondeur depuis sa face, le solide étant l'union de la colonne avant et de la colonne arrière, avec vide central si la somme des profondeurs est inférieure à l'épaisseur totale. C'est exactement la famille « double école de profondeur » — mais elle est **incompatible avec les décisions verrouillées Voxice** : elle exige de stocker un nombre de profondeur par pixel et par vue, ce que le ticket de sémantique de la profondeur a exclu (https://github.com/Marwichmisi/voxice/issues/6), et elle recrée deux vérités à réconcilier que le modèle de volume unique a écartées (https://github.com/Marwichmisi/voxice/issues/3). Même si Kenney avait documenté sa règle, Voxice ne pourrait pas la copier telle quelle ; tout au plus peut-on en retenir l'idée transitoire « deux dalles ancrées aux plans extrêmes », qui correspond à la famille (c) ci-dessus comme point de départ, à remplir ensuite par génération.

---

## 4. Dessin technique : pourquoi avant + dessus + côté, et non avant + arrière

### 4.1 Ce que documentent les CAD modernes

- Onshape crée par défaut, à partir d'une pièce, « 4 standard views: top, front, right, and isometric », la projection dépendant du standard : premier angle pour l'ISO, troisième angle pour l'ANSI (https://cad.onshape.com/help/Content/Drawing/views.htm).
- Une vue projetée se crée en « projecting (folding) out an existing view » depuis une vue existante, dans les directions possibles autour de la vue parente (https://cad.onshape.com/help/Content/Drawing/projected_view.htm) — c'est le mécanisme du dépliage aligné des vues adjacentes.

### 4.2 Raisons géométriques (démonstration)

- **Chaque vue adjacente introduit un axe nouveau.** Avant : largeur (x) et hauteur (y). Dessus : x et profondeur (z). Côté : z et y. Trois vues adjacentes déterminent les trois dimensions et partagent chacune un axe avec sa voisine : c'est le transfert de dimensions (les lignes de rappel relient les vues alignées ; la construction classique du dessus et du côté utilise une ligne à 45° qui échange les coordonnées pour reporter la profondeur d'une vue à l'autre — construction géométrique élémentaire : une droite à 45° est la bissectrice qui échange x et y).
- **Avant + arrière répètent les mêmes deux axes** (x et y) et n'apprennent rien sur z, sinon l'épaisseur totale si les deux profils sont lus comme des extrémités. La vue arrière sert en dessin technique à montrer des détails cachés par l'avant (arêtes et surfaces du dos), pas à définir la profondeur.
- **Ce qu'on peut légitimement construire depuis 2 vues / 3 vues** (analyse Voxice, conséquence de 1.2) : deux vues adjacentes (avant + dessus, par exemple) suffisent à placer la plupart des surfaces planes alignées aux axes (c'est le principe des pièces prismatiques), mais ne déterminent pas un solide unique en général — le visual hull de deux vues est déjà ambigu, et les vuesorthographiques réelles du dessin technique lèvent l'ambiguïté par les arêtes cachées, les coupes et les cotations, c'est-à-dire par de l'information que Voxice ne dessine pas. Pour Voxice, la conséquence pratique est la même que celle du loft : **deux profils extrêmes ne déterminent pas un solide unique ; toute génération est une convention de remplissage, pas une reconstruction.** C'est un argument supplémentaire pour un bouton explicite plutôt qu'une génération automatique présentée comme « la » solution.

---

## 5. Outils existants comparables : règle de génération des côtés, cas avant ≠ arrière, faces latérales éditables

| Outil | Source primaire | Règle de génération des côtés | Avant ≠ arrière | Faces latérales éditables |
|---|---|---|---|---|
| **Kenney Shape** | Doc officielle (https://kenney.nl/knowledge-base/tools/kenney-shape-documentation), devlogs 1.3.0/1.5.0 ci-dessus | Extrusion par pixel selon une profondeur discrète 1–8 stockée par pixel ; génération automatique optionnelle (luminosité / index palette / bruit) | Édition du dos ajoutée en 1.5.0 (https://kenney.itch.io/kenney-shape/devlog/375479/kenney-shape-150-now-available) ; règle de combinaison **non documentée** (voir 3.2) | Non documenté ; modèle d'extrusion, parois générées (https://kenney.itch.io/kenney-shape) |
| **MagicaVoxel** | Site officiel (https://ephtracy.github.io/mv_main.html) | Éditeur voxel 3D direct ; import d'images/sprites documenté (« Drag and drop multiple image sprites … select Import Sprites », 0.99.7.2 ; « Can import jpeg images », 0.99.5) (https://ephtracy.github.io/mv_main.html) — **règle d'épaisseur de l'import non documentée dans la page officielle consultée** | Sans objet : pas de génération depuis deux silhouettes documentée | Oui, par construction : l'édition se fait directement dans le volume (pinceaux voxel, face brush qui extrude une surface par glisser) (https://ephtracy.github.io/mv_main.html) |
| **Goxel** | Site officiel (https://goxel.xyz/) et dépôt (https://github.com/guillaumechereau/goxel) | Éditeur voxel 3D direct : « restricting the volume along a 3D grid, just like pixels do in two dimensions, voxels make 3D editing as intuitive as drawing in 2D » (https://goxel.xyz/) ; aucune génération depuis silhouettes dans la page officielle ni le README consultés | Sans objet | Oui : édition directe du volume, par couches indépendamment éditables (« Layers … independantly editable 3d models ») (https://goxel.xyz/) |
| **Blender (Bridge Edge Loops)** | Manuel officiel (https://docs.blender.org/manual/en/latest/modeling/meshes/editing/edge/bridge_edge_loops.html) | Pontage entre boucles ordonnées, interpolations Linear / Blend Path / Blend Surface, nombre de cuts intermédiaires paramétrable | Profils de nombres de sommets différents acceptés (exemple documenté), avec « Twist » pour décaler la correspondance | Oui : outil de mesh dans un éditeur 3D complet, résultat ensuite éditable librement (https://docs.blender.org/manual/en/latest/modeling/meshes/editing/edge/bridge_edge_loops.html) |
| **Onshape (Loft CAD)** | Doc officielle (https://cad.onshape.com/help/Content/PartStudio/loft.htm) | Transition douce entre ≥ 2 profils séquentiels, correspondance de sommets supposée ; rectangle→cercle explicitement signalé comme cas à risque de torsion | Profils = contours uniques exigés ; multi-contours et boucles imbriquées non supportés (https://cad.onshape.com/help/Content/PartStudio/loft.htm) | Le loft est une fonction paramétrique régénérable dans l'arbre CAD ; les éditions ultérieures sont des fonctions ajoutées, pas des retouches du loft lui-même (https://cad.onshape.com/help/Content/PartStudio/loft.htm) |

**Enseignements pour Voxice.**

1. Aucun outil voxel grand public documenté ne génère les côtés depuis avant+arrière par une règle publiée, autre que l'extrusion à profondeur stockée de Kenney Shape. La génération avant/arrière de Voxice serait une nouveauté, pas une copie.
2. Les éditeurs voxel établis (MagicaVoxel, Goxel) éditent le volume directement et rendent les « faces » toujours éditables — ce qui valide le choix Voxice du volume comme vérité unique, et rend d'autant plus nécessaire de ne pas réintroduire de lien permanent profils→volume.
3. Le loft CAD (Onshape) montre que la transition entre profils est un **acte explicite** sur des profils déclarés, avec des limites assumées (contour unique, correspondance). Voxice peut garder l'acte explicite (bouton) sans garder les limites, grâce à l'interpolation de distances signées qui ne demande ni contour unique ni correspondance de sommets.

---

## 6. Comparaison des familles et réponse à l'exemple carré/cercle

| Famille | Règle | Carré (avant) ∩/→ cercle (arrière) | Pixel d'un seul côté | Complexité | Compatible avec les verrous Voxice |
|---|---|---|---|---|---|
| **A. Union extrudée (rejetée)** | Colonne pleine si `F ∪ B` | Pavé droit plein (le carré domine) — forme perdue | Colonne pleine jusqu'au plan opposé | O(W·H·D) | Oui géométriquement, non fonctionnellement : écrase les éditions latérales |
| **B. Visual hull (intersection)** | Colonne pleine si `F ∩ B` | Cylindre circulaire plein — le carré disparaît | Pixel supprimé (n'existe d'aucun côté en projection) | O(W·H·D) | Oui, mais détruit les deux profils extrêmes |
| **C. Dalles extrêmes seules** | `z=0 : F`, `z=D−1 : B`, intérieur vide | Deux plaques disjointes | Dalle d'épaisseur 1 du seul côté dessiné | O(W·H) | Oui, mais ne génère rien |
| **D. Seuil à mi-profondeur** | `F` devant, `B` derrière, coupure à `D/2` | Prisme carré puis colonne circulaire, cassure nette au milieu | Mur plein sur la moitié du côté dessiné | O(W·H·D) | Oui ; repli simple si (b) trop coûteuse |
| **E. Loft SDF discret** | `d_t = (1−t)dF + t·dB < 0` | Coins progressivement rognés, transition continue carré→cercle | Effilement jusqu'à `t* = |dF|/(|dF|+dB)`, disparition en pointe | O(W·H) distances + O(W·H·D) | Oui ; aucun nombre stocké (calcul transitoire au clic) |
| **F. Double heightfield type Kenney** | Profondeur stockée par pixel depuis chaque face, union des deux colonnes | Dépend des profondeurs choisies pixel par pixel — non généré automatiquement | Colonne depuis son seul côté, longueur = profondeur saisie | O(W·H·D) d'extrusion, mais saisie manuelle par pixel | **Non** : exige des profondeurs stockées, exclues par le ticket de sémantique (https://github.com/Marwichmisi/voxice/issues/6) |

Vérification numérique ponctuelle (calcul de l'auteur de cette recherche, grille 17×17×9, carré 13×13 contre disque inscrit) : la famille E produit des sections de 169, 169, 157, 149, 125, 121, 113, 113, 113 cellules — morphose progressive ; la famille D produit 169 cellules sur cinq couches puis bascule d'un coup à 113 ; les familles A et B sont constantes (169 et 113). Conforme aux descriptions ci-dessus.

### 6.1 Divergence avant/arrière

- **Profils identiques en occupation, motifs différents** (personnage, tatouage au dos) : E comme A donnent les colonnes pleines ; seuls les motifs avant/arrière des dalles extrêmes diffèrent, ce qui est exactement le cas d'usage.
- **Silhouette différente d'un seul côté** (bras devant, absent derrière) : E effile le bras et le termine dans la profondeur ; A le prolonge jusqu'au plan arrière (faux) ; B le supprime (faux) ; D le coupe net à mi-plan (acceptable mais brutal) ; C ne laisse qu'une plaque.
- **Profils disjoints en (x, y)** (forme déplacée entre avant et arrière) : E ne translate pas les formes — faute de correspondance (voir 2.2 : la métamorphose complète utilise des points d'ancrage, https://doi.org/10.1145/274363.274366) — les deux composantes rétrécissent et peuvent se déconnecter à mi-profondeur. C'est une limite assumée et honnête : sans ancrages, aucune règle ne peut deviner qu'une forme « doit glisser » plutôt que « doit fondre ». L'édition latérale ultérieure corrige.

### 6.2 Caisse creuse et épée affinée

- **Caisse creuse** : après génération E, le volume est d'abord plein. L'utilisateur édite ensuite la vue de dessus pour retirer le centre : le mur avant (dalle z=0 intacte) continue de cacher le vide de face, le dessus devient un cadre évidé. Possible **uniquement parce que la génération ne se rejoue pas toute seule** sur les éditions ultérieures.
- **Épée affinée** : avant/arrière de la lame quasi identiques ⇒ génération en colonne pleine d'épaisseur D ; l'utilisateur retire ensuite des cellules depuis la vue latérale (profils centraux conservés). Même condition : pas de régénération automatique.

### 6.3 Tuiles-formes

La distance signée se calcule sur l'occupation pixel, indépendamment de la tuile interne (plein, triangle, demi-rectangle, demi-cercle). Générer les couches intermédiaires en cellules **pleines** (cube plein) est le choix MVP recommandé : hériter la tuile d'un profil dans une couche morphée créerait des demi-solides saillants incohérents le long de la frontière mouvante, sans bénéfice visible depuis l'avant ni l'arrière (les dalles extrêmes, elles, conservent leurs tuiles posées par l'utilisateur). La frontière latérale générée est de toute façon un escalier de cellules ; la tuile pleine n'y ajoute aucune erreur supplémentaire sur les vues avant/arrière.

### 6.4 Couleurs intermédiaires

Trois options : mélange RVB continu (teintes nouvelles, hors palette — la technique existe en SDF avec facteur de mélange de matériaux, https://iquilezles.org/articles/smin/, mais elle contredit l'esprit pixel-art strict et la palette de projet sans doublons du verrouillage) ; moitié/moitié par couche (recommandé) ; couleur du profil le plus proche par cellule (variante de la précédente, retenue ci-dessous). Le raccord de couleur à mi-profondeur sur les faces latérales est la conséquence visible et assumée du choix sans mélange ; il se repeint à la main dans les vues latérales, ce qui est dans le workflow visé.

---

## 7. Recommandation MVP argumentée

### 7.1 Règle de génération retenue : loft SDF discret entre profils d'extrémité

1. **Entrées.** Les profils sont les couches extrêmes actuelles du volume : `F` = occupation de la couche z=0, `B` = occupation de la couche z=D−1 (conséquence directe de « les vues ne sont pas stockées », ticket modèle géométrique, https://github.com/Marwichmisi/voxice/issues/3 : il n'existe pas d'images avant/arrière séparées à relire). L'extraction se fait en coordonnées volume, donc sans ambiguïté de miroir de la vue arrière.
2. **Calcul transitoire.** Pour chaque profil, distance signée au bord en unités de cellule, centre de cellule à ±0,5 de la frontière (dedans négatif). Pour chaque couche intermédiaire z ∈ [1, D−2], `t = z/(D−1)`, `d_t = (1−t)·dF + t·dB` ; cellule générée si `d_t < 0` (égalité = vide, règle de départage fixe et documentée dans le code).
3. **Cas particuliers.**
   - `D = 1` : génération sans objet (les deux profils sont la même couche) — bouton désactivé avec explication.
   - `D = 2` : aucune couche intermédiaire — bouton désactivé.
   - Deux profils vides : bouton désactivé.
   - **Exactement un profil vide** : extrusion pleine de l'autre profil sur toutes les couches. Justification : c'est le comportement attendu du workflow « je n'ai dessiné que le devant » (extrusion simple, comme Kenney à une face, https://kenney.itch.io/kenney-shape) ; l'alternative SDF exigerait une distance arbitraire pour un ensemble vide (la limite mathématique ne laisse que la dalle extrême, inutilisable). Cas spécial explicite, pas un accident de la formule.
   - Profils identiques : la formule redonne l'extrusion pleine automatiquement, aucun cas spécial requis.
4. **Couleur et tuile des cellules générées.** Cellule pleine. Toutes ses faces reçoivent la couleur de la cellule source la plus proche en t (profil avant si t ≤ 0,5, arrière sinon) ; si le profil le plus proche est vide en ce pixel, couleur de l'autre profil (cas toujours résoluble : si `d_t < 0`, au moins un des deux profils est occupé en ce pixel, par convexité de la combinaison). Pour une source avant, on prend la couleur de sa face avant ; pour une source arrière, celle de sa face arrière — cohérent avec la règle verrouillée « un cube nouvellement créé reçoit la couleur du geste créateur sur toutes ses faces » (https://github.com/Marwichmisi/voxice/issues/3).
5. **Aucun stockage nouveau.** Distances et profils sont des valeurs transitoires du geste « Générer » ; rien n'est conservé dans le fichier projet au-delà du volume résultant. Conforme au verrou « aucun nombre de profondeur stocké » (https://github.com/Marwichmisi/voxice/issues/6).

### 7.2 Le bouton « Générer » explicite est nécessaire — et voici sa sémantique de cycle de vie

**Pourquoi explicite (trois arguments indépendants).**

1. Géométrique : avant/arrière en silhouettes sont incompatibles dès qu'ils diffèrent (section 1.3) ; en profils d'extrémité, le remplissage est une convention parmi d'autres (section 6). Une génération automatique prétendrait une unicité qui n'existe pas.
2. D'architecture : une régénération automatique exigerait de conserver les profils comme une seconde vérité à côté du volume — exactement ce que le ticket modèle géométrique a écarté (https://github.com/Marwichmisi/voxice/issues/3). Un geste unique et borné dans le temps respecte « volume vérité unique » : avant le clic, l'utilisateur pose des cellules aux plans extrêmes ; après le clic, il n'y a que le volume.
3. D'usage : c'est le grief de l'auteur contre la proposition rejetée — « éditer une face latérale ne change rien car chaque geste réalonge ». Le bouton transforme la génération en engagement ponctuel de l'utilisateur (« mes avant/arrière sont terminés, remplis l'intérieur »), après quoi les faces latérales deviennent souveraines.

**Cycle de vie proposé.**

- **Premier clic (« Générer l'intérieur »)** sur un volume ne contenant que les dalles extrêmes (cas nominal du workflow hybride) : remplit les couches intermédiaires selon 7.1. Aucune modification des dalles z=0 et z=D−1.
- **Éditions ultérieures** : libres et définitives. Dessiner sur l'avant pose ou retire des cellules du plan avant (sémantique de pose du ticket profondeur, https://github.com/Marwichmisi/voxice/issues/6) sans aucun remplissage automatique ; éditer une face latérale modifie le volume sans déclencher de régénération. Conséquence assumée et à documenter dans l'UI : supprimer un pixel du plan avant après génération peut laisser visible, par transparence de la projection, une cellule intermédiaire alignée derrière — l'utilisateur régénère ou retire aussi en latéral. C'est le prix de « pas de seconde vérité », et il est préférable à l'inverse (l'outil qui défait les gestes de l'utilisateur).
- **Second clic (régénération)** : permis, mais **destructif pour les couches intermédiaires** : il recalcule z ∈ [1, D−2] depuis les dalles extrêmes actuelles et remplace ce qui s'y trouve, y compris les éditions latérales qui touchent ces couches (caisse creusée = remplie à nouveau). Garde-fous MVP : boîte de confirmation nommant exactement cette conséquence (« les couches intermédiaires seront recalculées ; les modifications latérales et les cavités creusées depuis la génération seront perdues ; les plans avant et arrière sont conservés »), et génération en **un seul pas d'annulation** (règle « un geste = un pas d'annulation » du ticket outils, https://github.com/Marwichmisi/voxice/issues/4), de sorte que l'erreur est réversible en un Ctrl+Z. Pas de mode « régénération additive seule » au MVP : il ne saurait pas retirer les cellules devenues obsolètes quand un profil rétrécit, et il remplirait quand même les cavités creusées — ambiguïté sans bénéfice.
- **Ce que la génération ne fait jamais** : toucher aux dalles extrêmes, modifier une couleur ou une tuile existante, enregistrer un lien permanent entre profils et volume, se déclencher hors du clic explicite.

### 7.3 Cas limites résumés

| Cas | Comportement MVP |
|---|---|
| Avant = arrière en occupation, motifs différents | Colonnes pleines ; motif avant au plan avant, motif arrière au plan arrière ; raccord de couleur à mi-profondeur sur les faces latérales, repeignable |
| Pixel présent devant seulement (bras) | Effilement SDF, termine dans la profondeur à `t*` (formule 2.3b) |
| Forme déplacée entre avant et arrière | Pas de translation devinée ; rétrécissement/éventuelle déconnexion à mi-profondeur ; correction manuelle latérale |
| Trou dans un profil seulement (caisse vue de dessus plus tard) | Le trou se referme progressivement dans la profondeur (entonnoir) ; la cavité finale se creuse ensuite à la main vue de dessus |
| Touile-forme sur les dalles extrêmes | Conservée sur les dalles ; cellules générées pleines |
| Un seul profil dessiné | Extrusion pleine de l'autre côté (cas spécial 7.1.3) |
| D ≤ 2, ou profils tous deux vides | Bouton désactivé, motif affiché |

---

## 8. Limites de la recherche et points non documentés

1. **Kenney Shape — règle avant/arrière inconnue.** Aucune source officielle ne décrit la combinaison des profondeurs avant/arrière ni l'indépendance des attributs par face ; la page officielle contredit même le changelog 1.5.0 sur ce point (https://kenney.itch.io/kenney-shape). Trancher exigerait un essai du binaire gratuit actuel (développement clos en 2026, cf. `docs/research/kenney-shape-historique.md`) — hors périmètre de cette recherche documentaire, et sans incidence sur la recommandation puisque le modèle à profondeurs stockées est exclu par les verrous Voxice.
2. **MagicaVoxel — épaisseur d'import de sprite non documentée.** La page officielle documente l'import (« Import Sprites ») mais pas la règle de profondeur associée (https://ephtracy.github.io/mv_main.html).
3. **SolidWorks — aide en JavaScript seul.** Les pages d'aide loft/dessin de SOLIDWORKS (https://help.solidworks.com/2024/english/SolidWorks/sldworks/c_lofted_boss_base.htm) n'ont pas pu être exploitées en texte dans cet environnement (coquille vide côté client) ; aucun fait n'est donc attribué à SolidWorks dans ce rapport. Onshape et Blender, dont les documentations sont textuelles, couvrent les mêmes mécanismes.
4. **Textes intégraux payants.** Laurentini (https://doi.org/10.1109/34.273735), Kutulakos & Seitz (https://link.springer.com/article/10.1023/A:1008191222954) et Cohen-Or et al. (https://doi.org/10.1145/274363.274366) sont cités par leurs abstracts éditeurs/Crossref, suffisants pour les définitions utilisées ; aucune affirmation ne repose sur du texte intégral non consulté.
5. **Transformée de distance.** Le rapport recommande des distances signées discrètes sans imposer d'algorithme nommé : un calcul exact par passes locales (chamfer) ou une distance euclidienne exacte donnent des morphoses visuellement équivalentes à cette échelle ; le choix d'implémentation est une décision de code, pas de modèle. Les complexités annoncées sont des comptages de l'auteur, pas des résultats cités.
6. **Recherche web dégradée.** L'outil de recherche intégré a échoué (HTTP 402) et plusieurs moteurs ont refusé l'accès automatisé pendant cette session ; les sources ont été atteintes par accès direct aux URL des éditeurs et documentations, vérifiées une à une. Une couverture exhaustive des petits outils « sprite → voxel » (type Qubicle, VoxEdit, convertisseurs en ligne) n'a pas été tentée parce que leurs pages officielles consultées ne publient pas d'algorithme de génération — critère de sélection explicite de cette recherche : seuls les outils **documentant** leur règle sont comparés en section 5.
7. **Orientation écran de la vue arrière.** La correspondance exacte entre image arrière dessinée et coordonnées volume (miroir horizontal) est une convention d'UI traitée par le ticket prototype ; la recommandation 7.1 l'évite prudemment en extrayant les profils depuis les couches du volume, mais l'implémentation devra la respecter au premier pixel posé.

---

## 9. Liste des sources primaires consultées

- Laurentini, A. (1994). The visual hull concept for silhouette-based image understanding. DOI : https://doi.org/10.1109/34.273735
- Kutulakos, K. N. & Seitz, S. M. (2000). A Theory of Shape by Space Carving. International Journal of Computer Vision : https://link.springer.com/article/10.1023/A:1008191222954 (DOI : https://doi.org/10.1023/A:1008191222954)
- Cohen-Or, D., Solomovic, A. & Levin, D. (1998). Three-dimensional distance field metamorphosis. ACM Transactions on Graphics. DOI : https://doi.org/10.1145/274363.274366
- Inigo Quilez. Distance functions (SDF, union/intersection, extrusion 2D→3D) : https://iquilezles.org/articles/distfunctions/
- Inigo Quilez. Smooth-minimum (mélange de matériaux en SDF) : https://iquilezles.org/articles/smin/
- Onshape. Loft (profils, cas rectangle→cercle, contour unique) : https://cad.onshape.com/help/Content/PartStudio/loft.htm
- Onshape. Drawing views (vues standard, premier/troisième angle) : https://cad.onshape.com/help/Content/Drawing/views.htm
- Onshape. Projected view : https://cad.onshape.com/help/Content/Drawing/projected_view.htm
- Blender. Bridge Edge Loops (manuel officiel) : https://docs.blender.org/manual/en/latest/modeling/meshes/editing/edge/bridge_edge_loops.html
- Kenney Shape. Documentation officielle : https://kenney.nl/knowledge-base/tools/kenney-shape-documentation
- Kenney Shape. Page officielle itch.io : https://kenney.itch.io/kenney-shape
- Kenney Shape. Devlog 1.3.0 (génération automatique de profondeur) : https://kenney.itch.io/kenney-shape/devlog/266988/kenshape-130-now-available
- Kenney Shape. Devlog 1.4.0 (alignement de profondeur) : https://kenney.itch.io/kenney-shape/devlog/308828/kenshape-140-now-available
- Kenney Shape. Devlog 1.5.0 (édition avant/arrière) : https://kenney.itch.io/kenney-shape/devlog/375479/kenney-shape-150-now-available
- MagicaVoxel. Site officiel, page principale (import de sprites, changelog) : https://ephtracy.github.io/mv_main.html
- Goxel. Site officiel : https://goxel.xyz/ ; dépôt source : https://github.com/guillaumechereau/goxel
- SOLIDWORKS. Aide loft (consultée, contenu JS non exploitable — voir limites) : https://help.solidworks.com/2024/english/SolidWorks/sldworks/c_lofted_boss_base.htm
- Recherche Kenney Shape préexistante du workspace (sources et contradictions vérifiées) : `docs/research/kenney-shape-historique.md`
- Décisions Voxice verrouillées : `GLOSSARY.md` ; https://github.com/Marwichmisi/voxice/issues/3 ; https://github.com/Marwichmisi/voxice/issues/4 ; https://github.com/Marwichmisi/voxice/issues/6
