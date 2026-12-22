# Voxice — Spec du MVP

> **État : normatif.** Assemblé dans le cadre du ticket « Assemblage : spec complète et roadmap MVP découpée » et validé par l'auteur le 22 décembre 2026, annexes A–F incluses. La roadmap compagnon est [`docs/roadmap.md`](roadmap.md) ; aucune issue d'implémentation n'est créée tant que le jalon concerné n'est pas démarré.

## Problem Statement

Créer un modèle 3D utilisable en jeu à partir de dessins pixel-art est aujourd'hui contraint par les outils existants : l'outil de référence étudié pendant la carte, Kenney Shape, a un développement terminé et un code source fermé, n'édite jamais les faces latérales, limite la grille à 64×64 et la profondeur à des niveaux discrets prédéfinis par pixel. L'auteur et les indie game devs ont besoin d'un outil desktop simple — « quelques clics » — qui dessine en pixel-art sur plusieurs vues orthographiques, génère les faces latérales depuis l'avant et l'arrière, laisse ensuite éditer **toutes** les vues, y compris rendre une caisse creuse depuis le dessus après l'avoir dessinée fermée de face, et exporte des modèles propres vers Godot, Unity et Blender.

## Solution

Voxice est un outil desktop Windows/Linux construit en clean-room. Sa vérité unique est un volume W × H × D de cellules à tuile-forme interne, projeté dans six vues orthographiques éditables ; il n'y a aucune paire de représentations à réconcilier. L'utilisateur dessine l'avant et l'arrière comme profils d'extrémité, clique « Générer » pour remplir les couches intermédiaires par un loft SDF discret, puis édite librement n'importe quelle vue : chaque geste ne touche que la cellule visée le long du regard, et les autres vues se recalculent. La profondeur est une consigne transitoire de pose, jamais un nombre stocké. Le projet se sauvegarde en `.ice` (JSON sparse versionné) et s'exporte en `.glb`, OBJ, VOX, PNG plat et SVG, avec une texture « unwrapped » par face exposée. La stack est Electron + TypeScript + Three.js ; la présentation de production compose Fluid Functionalism et des packs Uizze.

## Comment lire cette spec

- **Vocabulaire** : les termes canoniques sont ceux de [`GLOSSARY.md`](../GLOSSARY.md) (**vue orthographique**, **face avant/arrière**, **face latérale**, **face générée**, **profil d'extrémité**, **forme creuse**, **cellule visée**, **révélation**, **profondeur**, **extrusion**, **tuile-forme**, **palette du projet**, **face exposée**, **texture « unwrapped »**, modèle hybride). Cette spec les emploie sans les redéfinir et sans employer les synonymes écartés par le glossaire.
- **Source des décisions** : chaque section synthétise les tickets fermés de la carte, cités par nom en tête de section et dans l'annexe E (traçabilité). En cas de contradiction apparente entre un ticket ancien et un ticket postérieur qui l'amende, la version amendée fait foi (voir §0.1).
- **Recherches jointes** : `docs/research/kenney-shape-historique.md` (repère concurrent), `docs/research/generation-faces-laterales.md` (loft), `docs/research/stack-technique-options.md` (stack), `docs/research/modele-distribution-apache-itch-signature.md` (distribution). Le prototype jetable de l'éditeur C-C vit sur la branche `prototype/editeur-c-c` (jamais mergée ; seuls ses §9 et ses comportements validés passent en production).
- **Menace à écarter** : les simplifications du prototype (loft en intersection des profils, traversée de tuile testée depuis sa seule vue de pose, compression verticale des miniatures) ne sont **pas** des règles.

### 0.1 Amendements qui priment sur les textes antérieurs

1. « Modèle géométrique : représentation interne et cohérence des 6 vues » est amendé par « Outils de dessin : formes paramétriques, tuiles et pinceau » : une cellule occupée contient un seul solide à tuile-forme interne 1×1, pas obligatoirement un cube plein ; puis par « Génération des faces latérales depuis les faces avant et arrière » : l'avant et l'arrière dessinés avant génération sont des **profils d'extrémité** (dalles extrêmes du volume), pas des silhouettes projetées.
2. La notation « F en z = 0 » de la recherche sur la génération est amendée en notation seule par « Format de fichier projet .ice : contenu, version et compatibilité » : la dalle avant est **z = D−1** dans le repère du `.ice` ; la sémantique des profils d'extrémité est inchangée.
3. « Exports du MVP vers les moteurs de jeu » choisit la texture « unwrapped » contre la recommandation initiale de matériaux plats par couleur ; le choix (c) fait foi.
4. « Prototype : éditeur multi-vues et faces générées » étend « Édition des faces générées : propagation et conflits entre vues » : l'aperçu en vue courante est complété par un flash cross-vues bref qui rend visible le recalcul des autres vues ; aucune propagation ni aucun conflit stocké n'est ajouté.
5. « Plancher stylet, tablette et accessibilité du MVP » et « Modèle de distribution sous Apache 2.0 : gratuité, sources et binaires » ferment les frontières laissées ouvertes par les tickets antérieurs ; « Génération automatique de profondeur avancée : luminosité, palette, bruit » et « Compatibilité des depth maps : import et export en profondeur » sont clos **hors MVP** et ne créent aucun mécanisme.

## User Stories

1. En tant qu'auteur, je veux créer un projet aux dimensions W × H × D libres jusqu'à 256 par axe, afin de ne pas être plafonné au carré 64×64 de Kenney Shape.
2. En tant qu'auteur, je veux choisir un preset cubique (16³, 32³, 64³, 128³, 256³) modifiable axe par axe, afin de démarrer en un clic sans renoncer au sur-mesure.
3. En tant qu'auteur, je veux dessiner la face avant et la face arrière indépendamment, afin de donner un motif différent au dos de mon personnage.
4. En tant qu'indie game dev, je veux cliquer « Générer » et voir les couches intermédiaires se remplir par une transition progressive entre mes deux profils, afin d'obtenir des faces latérales sans les dessiner.
5. En tant qu'indie game dev, je veux que la génération soit un geste explicite jamais rejoué tout seul, afin que mes éditions latérales et mes cavités ne soient jamais écrasées par surprise.
6. En tant qu'auteur, je veux éditer immédiatement une face générée pixel par pixel, afin de corriger le raccord à la main.
7. En tant qu'auteur, je veux rendre ma caisse creuse depuis le dessus sans casser sa face avant, afin de représenter une **forme creuse** que le modèle de Kenney Shape ne permet pas.
8. En tant qu'auteur, je veux affiner l'épée vue de profil sans changer sa silhouette avant au-delà de la visibilité recalculée, afin de sculpter par les vues.
9. En tant qu'auteur, je veux que retirer une cellule révèle intacte la cellule cachée derrière, afin de creuser passage après passage sans rien reconstruire.
10. En tant qu'auteur, je veux que cliquer le côté vide d'une tuile triangulaire traverse et vise la cellule derrière, afin de peindre au point précis sous le curseur.
11. En tant que dessinateur, je veux huit outils seulement — crayon, ligne, remplissage, rectangle, ellipse, tampons, gomme, pipette — afin de rester dans la simplicité « quelques clics ».
12. En tant que dessinateur, je veux des formes paramétriques pleines ou à contour, engagées au relâchement, afin de ne pas gérer d'objets persistants redimensionnables.
13. En tant que dessinateur, je veux poser des tuiles-formes pivotables par pas de 90° (plein, triangle demi-cellule, demi-rectangle, demi-cercle), afin d'obtenir des bords affinés et arrondis dès le pixel-art.
14. En tant que dessinateur, je veux choisir la cible du geste — Cube + couleur, Couleur seule, Cube seul — afin de peindre sans créer, ou créer sans repeindre l'existant.
15. En tant que dessinateur, je veux une consigne de profondeur unique, en tranches entières depuis le plan de la vue courante, afin d'épaissir un dessin là où je dessine sans réglage par outil.
16. En tant que dessinateur, je veux que la profondeur ne se prolonge jamais sur un pixel occupé, afin de savoir exactement quelle cellule un geste touche.
17. En tant que dessinateur, je veux le miroir horizontal et vertical dans la vue courante, formes internes retournées comprises, afin de dessiner symétriquement en un geste.
18. En tant que dessinateur, je veux qu'un geste complet — miroir inclus — soit exactement un pas d'annulation, afin de revenir en arrière sans surprise depuis n'importe quelle vue.
19. En tant qu'artiste, je veux une palette du projet sans plafond de couleurs distinctes et sans doublon RVB, afin de travailler sans la limite 16/32 de Kenney Shape.
20. En tant qu'artiste, je veux importer une bande PNG 1×N ou N×1 dans ma palette du projet en ajout non destructif, afin de réutiliser une palette existante.
21. En tant qu'indie game dev, je veux importer un sprite PNG/JPEG/WebP/GIF vers la vue courante via un aperçu, en mode Remplacer ou Fusionner, afin de partir d'un dessin existant sans le détruire ni détruire ma palette.
22. En tant qu'indie game dev, je veux que l'import respecte l'échelle entière, le seuil alpha réglable et le décalage centré, afin que le pixel-art importé reste net et sans cellules fantômes.
23. En tant qu'auteur, je veux six miniatures vivantes et cliquables et une zone centrale qui alterne Dessin 2D et Vue 3D, afin de naviguer entre les vues sans perdre le contexte.
24. En tant qu'auteur, je veux un flash bref sur les cellules modifiées dans les autres vues, les miniatures et la 3D, afin de voir l'effet de mon geste sans changer de vue.
25. En tant qu'indie game dev, je veux pivoter l'aperçu 3D temps réel autour du modèle, afin de contrôler le volume avant export.
26. En tant qu'auteur, je veux sauvegarder en `.ice` et rouvrir le projet à l'identique — formes, couleurs des surfaces cachées comprises — afin que le fichier soit l'unique vérité du projet.
27. En tant qu'auteur, je veux un brouillon d'autosave toutes les 5 minutes après modification et `Ctrl+S` pour l'écriture officielle, afin de ne jamais perdre un crash.
28. En tant qu'indie game dev, je veux exporter un `.glb` autonome pour Godot, Unity et Blender, afin d'insérer mon modèle dans le moteur sans étape intermédiaire.
29. En tant qu'indie game dev, je veux exporter un trio OBJ lisible partout et un VOX pour MagicaVoxel avec sa perte annoncée avant écriture, afin de choisir le format selon ma chaîne.
30. En tant qu'indie game dev, je veux un PNG plat et un SVG vectoriel de la vue affichée, afin de réutiliser mes vues en 2D.
31. En tant qu'indie game dev, je veux que jamais un export ne soit mirroir, avec pivot centre-bas et échelle réglable dont le défaut vaut 1 unité par niveau, afin de déposer mon modèle au sol sans correction.
32. En tant qu'auteur au stylet, je veux un stylet entièrement équivalent à la souris en Pointer Events standard, afin de dessiner à la tablette sans configuration par marque.
33. En tant qu'auteur au clavier seul, je veux dessiner le flux cœur complet — curseur de cellule, `Espace` pour tracer, `Entrée` pour ancrer/valider, vues et 3D au clavier — afin de fabriquer le cas fondateur sans souris.
34. En tant qu'utilisateur malvoyant ou lecteur d'écran, je veux une information jamais portée par la couleur seule, des contrastes WCAG 2.2 AA sur le flux cœur et des annonces sobres, afin d'utiliser l'outil sans dépendre d'un signal visuel unique.
35. En tant qu'utilisateur, je veux un zoom d'interface 80–200 % honorant l'échelle système et mémorisé hors `.ice`, afin de lire l'interface à ma taille.
36. En tant qu'indie dev qui télécharge Voxice, je veux des zips portables Windows/Linux gratuits, sources Apache 2.0 publiées le jour de la release, afin de pouvoir vérifier, modifier et redistribuer.
37. En tant que fork, je veux publier sous un autre nom que « Voxice », la marque étant réservée par Apache 2.0 §6, afin de respecter la licence.
38. En tant qu'utilisateur hors-ligne, je veux aucune télémétrie ni appel réseau au lancement et des mises à jour manuelles, afin de garder le contrôle de mon poste.

## Décisions d'implémentation

### 1. Objet, public et principes

**Sources :** [Carte Wayfinder : outil 3D pixel-art multi-vues (successeur de Kenney Shape)](https://github.com/Marwichmisi/voxice/issues/1), [Recherche Kenney Shape : historique des versions, fonctionnalités réelles et limites](https://github.com/Marwichmisi/voxice/issues/2).

- Voxice est un outil desktop **Windows/Linux**, construit en **clean-room** : aucune reprise du code de Kenney Shape (source fermé confirmé, développement terminé le 15/10/2026).
- Public : l'auteur et les indie game devs ; simplicité « quelques clics » cardinale. Le différenciateur revendiqué est l'**édition des faces latérales** (jamais éditables chez Kenney Shape) sur un volume unique.
- Le modèle de départ est le **modèle hybride** : dessiner avant et arrière, générer les faces latérales, puis les éditer. Aucun mode « voxel libre » distinct n'existe au MVP ; toute vue est éditable dès qu'elle est affichée, qu'elle soit générée ou non.
- L'application est **hors-ligne par défaut** : ni télémétrie, ni appel réseau au lancement, ni mise à jour automatique au MVP (§15).
- Le cas de test fondateur traverse toute la spec : une caisse dessinée fermée de face et de latéral, montrée **creuse** depuis le dessus par édition de la vue de dessus — et, en recette finale, accomplie au clavier seul (§16).

### 2. Modèle géométrique : volume unique, tuiles-formes, surfaces

**Sources :** [Modèle géométrique : représentation interne et cohérence des 6 vues](https://github.com/Marwichmisi/voxice/issues/3) amendé par [Outils de dessin : formes paramétriques, tuiles et pinceau](https://github.com/Marwichmisi/voxice/issues/4) et [Génération des faces latérales depuis les faces avant et arrière](https://github.com/Marwichmisi/voxice/issues/7) ; repère précisé par [Format de fichier projet .ice : contenu, version et compatibilité](https://github.com/Marwichmisi/voxice/issues/13).

- **Vérité unique.** Le projet est un seul volume grille **W × H × D** de cellules. Chaque cellule est vide ou occupée par **un seul solide à tuile-forme interne de 1×1 cellule**, extrudé sur une unité dans la direction du regard de la vue de pose (axe d'extrusion non orienté X/Y/Z + rotation 0–3). Les six vues orthographiques sont des **projections** calculées du volume, jamais stockées séparément.
- **Aucun arrangement interdit** : cavités fermées, tunnels, surplombs, cellules au milieu de la profondeur ne touchant ni le plan avant ni le plan arrière, composantes détachées dans le même volume. Aucun placement plus fin que la cellule.
- **Catalogue fermé de tuiles-formes MVP** : cube plein ; prisme triangulaire demi-cellule à angle droit couvrant trois coins (4 orientations) ; demi-cellule rectangulaire (4 orientations) ; demi-cercle, diamètre égal à un côté complet de la cellule, arc vers le centre (4 orientations). Aucun cercle complet, quart de cellule ou losange au MVP. Seul l'outil Tampons crée ces formes internes ; les autres outils créent des cellules pleines. La géométrie exacte par rotation et l'ordre canonique des surfaces sont fixés en annexe C.
- **Couleur par surface géométrique du solide, mémoire des faces cachées.** Une cellule neuve reçoit la couleur du geste créateur sur toutes ses surfaces ; chaque surface évolue ensuite indépendamment quand elle est peinte depuis sa vue. Une surface cachée contre un voisin garde sa couleur et la montre lorsqu'elle est révélée. Le nombre de couleurs stockées d'une cellule est entièrement dérivé de sa tuile : 6 pour un cube plein ou un demi-rectangle, 5 pour un prisme triangulaire, 4 pour un demi-cercle (annexe C).
- **Profondeur stockée : aucune** (§5). **État de génération stocké : aucun** — ni drapeau « généré », ni provenance par cellule, ni profils conservés à côté du volume (§6).
- **Repère canonique du projet** (celui du `.ice`, §11) : `x` de 0 (gauche vu de face) à W−1 ; `y` de 0 (bas) à H−1 ; `z` de 0 (dalle arrière) à D−1 (dalle avant), croissant vers le spectateur de face. Origine (0,0,0) = coin arrière-bas-gauche vu de face. Droitier, aligné Three.js/glTF et sur l'orientation canonique d'export (§12).

### 3. Les six vues : orientations, cellule visée, révélation, annulation

**Sources :** [Modèle géométrique : représentation interne et cohérence des 6 vues](https://github.com/Marwichmisi/voxice/issues/3), [Édition des faces générées : propagation et conflits entre vues](https://github.com/Marwichmisi/voxice/issues/8), [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11) (§2, §5, §7), [Plancher stylet, tablette et accessibilité du MVP](https://github.com/Marwichmisi/voxice/issues/16) (§4, §6).

- **Orientation « tourner la figurine »** (proportions carrées dans la zone centrale) : avant — +X objet à droite, +Y en haut ; arrière — −X objet à droite, +Y en haut ; droite — avant de l'objet à gauche de l'écran ; gauche — avant à droite ; dessus — arrière en haut, avant en bas ; dessous — avant en haut, +X à droite. La lecture « à travers le verre » est écartée.
- **Cellule visée** : pour chaque pixel visé, le geste touche au plus une cellule — la première occupée le long du regard depuis le plan de la vue dont le solide couvre le **point précis** cliqué (pour une brosse épaisse, évalué au centre de chaque pixel de l'empreinte). Si le point tombe dans la partie non couverte d'une tuile partielle, cette cellule est traversée et le regard continue (repère de traversée turquoise + diagonale fléchée, §14). La pipette suit la même géométrie sur la surface visible.
- **Effet borné à la cellule visée** : peindre colore uniquement sa surface visible ; remplacer (tampon, Cube seul) remplace uniquement sa forme, axe selon le regard courant ; retirer (gomme, clic droit, bouton latéral du stylet) retire uniquement cette cellule — jamais la colonne ni les cellules derrière. La consigne de profondeur est **ignorée dès que le geste touche une cellule** : aucun prolongement sur occupé, ni en création ni en suppression ; épaissir se fait depuis une vue adjacente sur un pixel vide, creuser par passages répétés.
- **Création sur point sans cellule couvrante** : les tranches 1..n de la consigne depuis le plan de la vue sont candidates ; les tranches vides y sont créées (forme de l'outil, axe selon le regard, couleur courante sur toutes les faces), les tranches occupées traversées sont sautées intactes, rien au-delà de n. Conséquence assumée : avec une consigne de 1, cliquer à travers le côté vide d'un triangle en tranche 1 ne crée rien.
- **Révélation, aucune propagation, aucun conflit stocké.** Retirer la cellule visée révèle intacte la cellule derrière (forme et couleurs mémorisées). Aucun geste ne modifie d'autre cellule que celles directement visées (le miroir vise son propre pixel symétrique) : pas de régénération, pas de ré-extrusion, pas d'ajustement d'une autre vue. Les autres vues se recalculent en visibilité seule. « Face générée » ne désigne qu'une provenance : aucune règle d'édition spéciale ne s'y applique.
- **Gestes multi-pixels** : le remplissage gèle sa zone contiguë de pixels visuellement identiques avant le geste (les cellules révélées n'y entrent jamais) ; dans tout geste, un même pixel de la vue courante ne peut viser qu'une fois (zone gelée) — deux couches exigent deux gestes. Aperçu limité à la vue courante pendant le geste (fantômes de glisser, surlignage de zone, application continue du crayon et de la gomme), complété après coup par le flash cross-vues (§9).
- **Annulation globale sur le volume** : pile unique, pas une pile par vue. Un geste complet = un pas, annulable/rétablissable depuis n'importe quelle vue, restaurant exactement cellules créées, retirées, remplacées ou repeintes (forme et toutes les couleurs). Un geste sans aucun effet ne crée aucun pas. Le redimensionnement et l'import complet (agrandissement inclus) sont chacun un pas (§8, §10).

### 4. Outils de dessin, cible du geste, miroir

**Sources :** [Outils de dessin : formes paramétriques, tuiles et pinceau](https://github.com/Marwichmisi/voxice/issues/4), [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11).

- **Huit boutons MVP** : crayon (tracé pixel par pixel interpolé, épaisseur réglable de 1 à la plus petite dimension de la vue courante, défaut 1), ligne (même épaisseur), remplissage (zone contiguë 4-directionnelle de pixels visuellement identiques — vide ou même couleur de face visible que le pixel cliqué), rectangle et ellipse paramétriques (pleins par défaut, bascule contour 1 pixel, `Maj` = carré/cercle), tampons tuiles-formes 1×1 pivotables par 90° (bouton « Pivoter » et touche `R`), gomme dédiée de tracé libre à épaisseur réglable, pipette à usage unique (retour automatique à l'outil précédent) + `Alt`+clic et clic central sans changement d'outil.
- Les formes paramétriques sont redimensionnables **pendant le glisser uniquement** ; au relâchement, elles sont engagées dans le volume, sans objet persistant. Fantômes pendant les glissers (ligne, rectangle, ellipse, tuile sous curseur), zone surlignée au survol pour le remplissage, application continue pour crayon et gomme.
- **Sélecteur de cible du geste** (panneau droit, §9) : *Cube + couleur* (défaut : crée sur vide, peint la surface visible sur occupé), *Couleur seule* (ne crée ni ne remplace jamais, peint la surface visible), *Cube seul* (ne repeint pas un solide existant, sauf tout solide nouveau ou remplacé, qui prend la couleur courante sur toutes ses faces). Poser une tuile sur occupé remplace sa forme (exception Couleur seule). La gomme est indépendante du sélecteur ; le clic droit sur les autres outils refait le même geste géométrique en suppression. Aucun outil n'a de réglage numérique de profondeur propre.
- **Miroir horizontal/vertical** : deux bascules indépendantes, axe au centre de la vue courante, vue courante seulement, formes internes retournées comprises, inclus dans le pas d'annulation du geste. La pipette prélève la couleur de la surface visible sans changer ni outil, ni cible, ni tampon actif.
- Même trousse sur toute vue éditable ; aucun outil propre à une face. Chaque outil a un raccourci d'une touche, liste exacte de l'annexe A, **non remappables au MVP**. Exclus du MVP : sélection/déplacement/duplication/copier-coller entre vues, tuiles créées ou importées par l'utilisateur, polygone libre, Bézier, aérographe (annexe F).

### 5. Profondeur : consigne transitoire, jamais stockée

**Sources :** [Sémantique de la profondeur : niveaux, continuité, par-vue ou globale](https://github.com/Marwichmisi/voxice/issues/6), [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11) (§6).

- Vérité globale dans le volume ; la profondeur n'est qu'une **consigne ponctuelle au moment du geste**. Exécutée, elle se matérialise en cellules et le nombre n'est conservé nulle part ; aucune « profondeur dérivée » n'est déduite ni affichée après coup pour une colonne non contiguë.
- **Niveaux entiers uniquement** (1 niveau = 1 tranche de cellule le long de l'axe du regard), **aucun plafond propre** type 1–8 : la borne est la dimension du volume sur l'axe regardé, elle-même plafonnée en stockage à 256 (§8). Même sémantique sur les trois axes, ancrée au plan de la vue de pose ; pas d'alignement global avant/centre/arrière au MVP, pas d'état 0/« – ».
- Contrôle **commun unique** au panneau droit — jamais par outil : valeur globale unique en session (défaut 1), bornée 1..dimension de l'axe regardé ; stepper, champ numérique libre, curseur ; touches 1–9 directes avec tampon multi-chiffres au-delà, `+`/`−` par pas (annexe A). Retours pendant le geste : badge numérique près du curseur, cellule candidate surlignée en 2D, tranches vides 1..n en turquoise en 3D, tranches occupées traversées intactes. Conversion à l'export directe : 1 niveau = 1 unité avant facteur d'échelle global (§12).

### 6. Génération des faces latérales : profils d'extrémité et loft SDF

**Sources :** [Génération des faces latérales depuis les faces avant et arrière](https://github.com/Marwichmisi/voxice/issues/7) et sa recherche `docs/research/generation-faces-laterales.md`, [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11) (§8).

- Avant génération, dessiner l'avant (resp. l'arrière) pose des cellules dans la dalle extrême du volume (z = D−1 resp. z = 0 dans le repère du `.ice`) : ce sont des **profils d'extrémité**, aucune seconde vérité conservée à côté.
- **Bouton « Générer » explicite et indispensable** (barre haute) : aucun lien permanent profils→volume, aucune régénération automatique. Survol/focus du bouton = fantôme orange hachuré « Aperçu de génération » dans la vue courante, les miniatures et la 3D ; le clic engage. Après génération, les faces latérales sont souveraines et éditables immédiatement ; aucun statut visuel permanent.
- **Loft SDF discret** : pour chaque couche intermédiaire, la distance signée au bord de chaque profil (frontières des tuiles-formes comprises) est interpolée linéairement entre les deux dalles extrêmes, jamais modifiées ; une cellule est générée si la distance interpolée est négative. Profils identiques → extrusion pleine automatique ; pixel présent d'un seul côté → effilement en pointe ; forme déplacée entre profils → les deux copies rétrécissent et peuvent se déconnecter à mi-profondeur (limite assumée). On ne glisse jamais une forme d'un profil à l'autre.
- **Tuiles morpheées** : la frontière interne dessinée par les tampons fait partie de la géométrie du profil et se morphe couche par couche ; chaque cellule générée reçoit, parmi le catalogue de l'annexe C, la tuile approchant le mieux la section morpheée dans sa cellule. Métrique normative de ce choix : la SDF morpheée de la couche est échantillonnée sur une grille 8×8 de points centres dans la cellule ; la tuile retenue (forme puis rotation 0–3, axe = axe du regard avant/arrière) est celle dont le profil échantillonné aux mêmes points diffère le moins de l'échantillon morpheé (distance de Hamming) ; départage à égalité par l'ordre du catalogue (plein, triangle, demi-rectangle, demi-cercle) puis rotation croissante. Une cellule est générée si la SDF morpheée au centre de la cellule est strictement négative (égalité = vide).
- **Couleurs sans mélange** : couleur du profil source le plus proche le long de la colonne (moitié avant/arrière pour la face tournée vers ce profil ; si ce profil est vide en ce pixel, couleur de l'autre profil). Aucune couleur inventée hors de la **palette du projet**.
- **Cas limites** : exactement un profil vide → « Générer » extrude en pleine profondeur le profil dessiné (seul cas d'extrusion pleine, explicite) ; D ≤ 2 ou deux profils vides → bouton désactivé ; un trou d'un seul profil se referme progressivement en entonnoir.
- **Régénération** : un second clic recalcule uniquement les couches intermédiaires depuis les dalles extrêmes actuelles — destructif pour les éditions latérales et cavités touchant ces couches — donc confirmé par une boîte nommant exactement la perte, et effectué en un seul pas d'annulation. Les dalles extrêmes ne sont jamais touchées.

### 7. Limites du canevas et palette du projet

**Sources :** [Limites du canevas : taille de grille et palette de couleurs](https://github.com/Marwichmisi/voxice/issues/5).

- **Dimensions** : W, H, D indépendants, entiers **1–256 par axe**, plafond dur MVP. À la création : saisie libre axe par axe + presets cubiques 16³/32³/64³/128³/256³ modifiables avant validation. **Redimensionnement après création** dans les plafonds : coordonnées conservées, extension = vide du côté des indices maxima, réduction = recadrage ; confirmation **seulement si des cellules occupées seront détruites** ; un pas d'annulation.
- **Couleurs** : **aucun plafond** de couleurs distinctes au MVP ; **RVB opaque uniquement**, aucune alpha (l'absence de cellule est la seule façon de faire un trou). Picker RVB/hexadécimal libre.
- **Palette du projet** : propre à chaque projet, sauvegardée avec lui (§11), alimentée automatiquement dès qu'une couleur est créée au picker, importée ou copiée depuis un preset. Aucun renommage (échantillon + code hexadécimal). **Invariant : jamais deux entrées RVB identiques** ; produire un RVB présent réutilise l'entrée. Les surfaces stockent une valeur de couleur (indexée au fichier, annexe C), pas une référence éditable : modifier une entrée ne repeint jamais les surfaces existantes. Suppression manuelle/nettoyage limités aux entrées **sans aucune surface stockée** — les faces cachées comptent comme utilisées. À la création, le preset choisi **copie** ses entrées dans la palette du projet, qui devient indépendante ; contenu exact des presets livrés : annexe B.
- **Import de palette PNG** : bande 1×N (gauche→droite) ou N×1 (haut→bas), doublons fusionnés, **ajout non destructif** ; alpha 0 ignoré, alpha > 0 importé opaque (écart assumé avec le seuil d'import d'image du §8). Une image grille est refusée au MVP.

### 8. Import d'image existante

**Sources :** [Import d'image existante : convertir un sprite en vue éditable](https://github.com/Marwichmisi/voxice/issues/12).

- **Formats** : PNG, JPEG, WebP, GIF (première image seulement) ; SVG refusé. Décodage navigateur : RVB + alpha par pixel retenu.
- **Entrées** : bouton « Importer une image » (barre haute) ou glisser-déposer sur la zone centrale (vue courante) ou sur une miniature (cible = cette vue) — **toujours** via le dialogue d'aperçu, jamais d'engagement direct ; plusieurs fichiers refusés avec message. Vue cible modifiable dans l'aperçu (toute vue éditable), image posée telle qu'affichée, sans miroir automatique. Miroirs, couleur courante et cible d'outil ignorés par l'import : le dialogue fait foi. Pas d'aperçu 3D dans le dialogue au MVP.
- **Modes** : *Remplacer* (défaut) — dans l'empreinte à l'échelle choisie, tranches 1..n de la consigne : cube plein de la couleur importée sur toutes les faces (créé ou forme+couleurs remplacées si occupé), pixel transparent/sous-seuil retirant les tranches 1..n et révélant l'au-delà intact ; avertissement de perte avant engagement sur contenu occupé. Hors empreinte et au-delà de n, rien ne change. *Fusionner* — pixel opaque sur cellule couvrant le centre : seule sa face visible est repeinte ; sur vide couvrant : tranches vides 1..n créées en cubes pleins, occupées sautées intactes ; transparent/sous-seuil : aucun effet.
- **Taille et position** : aucun rééchantillonnage non entier, **aucun downscale** au MVP ; échelle entière ×1, ×2, ×3… (nearest strict). Décalage entier du coin haut-gauche, défaut centré ⌊(canevas − image)/2⌋ par axe, steppers + champs + bouton « Centrer », import désactivé si l'empreinte ne recouvre plus le canevas. Dépassement du canevas : agrandissement du volume sur les axes concernés (≤ 256, désactivé au-delà), ou recadrage par décalage négatif, ou annulation — jamais de crop silencieux.
- **Transparence** : seuil réglable dans l'aperçu, **défaut 128/255** ; alpha ≥ seuil → opaque (alpha ignoré), alpha < seuil → absent.
- **Palette et cellules** : aucune quantification, aucun plafond ; chaque RVB distinct retenu entre dans la palette du projet à l'engagement uniquement, dédupliqué, ajout jamais destructif. Cellules créées = cubes pleins, couleur importée sur toutes les faces.
- **Profondeur, génération, annulation** : la consigne globale existante est réutilisée, affichée en lecture seule dans le dialogue — un seul réglage de profondeur dans l'UI. Aucune génération automatique ; un import à profondeur > 1 avant génération verra ses couches intermédiaires recomputées par « Générer » (le fantôme le montre). L'import complet, agrandissement inclus, vaut **un pas d'annulation** restaurant dimensions et volume ; les couleurs ajoutées à la palette survivent à l'annulation, devenues inutilisées et supprimables. Annuler ou `Échap` dans le dialogue : aucune trace, aucun pas, aucune couleur ajoutée.
- **Aperçu** : superposition au rendu de la vue cible (échelle, seuil, décalage, mode, vue), tranches créées en turquoise, recalculé en direct ; ligne d'information : dimensions finales, cellules créées/effacées/repeintes, couleurs ajoutées, avertissement de perte en Remplacer. Mapping exact des axes de décalage par vue : dérivé de l'orientation « tourner la figurine » du §3, figé par les tests du jalon d'import (roadmap M6).

### 9. Interface C-C « Plein dessin », 3D et présentation de production

**Sources :** [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11), [Limites du canevas : taille de grille et palette de couleurs](https://github.com/Marwichmisi/voxice/issues/5), [Plancher stylet, tablette et accessibilité du MVP](https://github.com/Marwichmisi/voxice/issues/16) (§5, §7).

- **Direction C-C « Plein dessin »** : une seule zone centrale éditable quasi plein écran alternant **Dessin 2D / Vue 3D** par onglets de barre haute ; rail d'outils gauche translucide portant les huit outils et la couleur courante ; panneau vertical translucide droit portant la consigne de profondeur et le sélecteur de cible ; barre haute portant miroir H/V, annulation, onglets Dessin 2D/Vue 3D et bouton « Générer » ; dock bas **court** portant les six miniatures vivantes cliquables et la **palette du projet** en rangées. Aucune vue n'est éditée depuis sa miniature au MVP ; activer une miniature transfère le focus à la zone centrale.
- **Vue 3D** : remplace la zone centrale (jamais de panneau permanent), pivot par glisser/orbite clavier, mesh issu du volume avec aperçu de la texture « unwrapped » (§12). Les cellules modifiées y prennent le même flash cross-vues ; tranches candidates en turquoise, fantôme de génération en orange.
- **Flash cross-vues** : toute cellule créée, retirée ou révélée est surlignée ~1 s dans les autres vues, les miniatures et la 3D, sans changer de vue (§14 pour sa forme non-colorée).
- **Fenêtre étroite ou basse** (détail renvoyé à la spec par le prototype, trancher ici) : la règle normative est qu'**aucun panneau ne recouvre durablement le canevas ni ne tronque une commande du flux cœur**. Concrètement, sur la largeur utile (après zoom d'interface) : ≥ 1100 px = disposition pleine ; 760–1099 px = mode compact (rail d'outils en icônes seules, panneau droit réduit, dock inchangé en hauteur) ; < 760 px ou hauteur < 560 px = mode minimal (panneaux latéraux repliés par défaut, dépliables en surcouche temporaire fermée par `Échap` ou clic extérieur, barre haute défilante horizontalement avec toutes les commandes atteignables au clavier). À 200 % de zoom, les panneaux peuvent défiler mais les commandes du flux cœur ne sont ni tronquées ni recouvertes.
- **Présentation de production obligatoire** : les icônes glyphe et libellés faits main du prototype ne sont **pas** repris. L'app compose **Fluid Functionalism** (`@fluid` : springs tokenisés selon la taille du mouvement, surlignage de survol glissant par liste, libellés en graisse fantôme sans reflow, icônes Lucide du système) et des packs **Uizze** (direction visuelle image-first, image cible avant code). Le fait-main reste acceptable pour les prototypes jetables seulement. Les valeurs précises des jetons sont vérifiées contre les seuils de contraste du §14.

### 10. Stack technique et packaging

**Sources :** [Stack technique desktop Windows/Linux](https://github.com/Marwichmisi/voxice/issues/10) et `docs/research/stack-technique-options.md` ; distribution au §15.

- **Electron + TypeScript partout + Three.js**, figés : Chromium épinglé identique Windows/Linux (une seule implémentation WebGL à valider), DOM/Canvas 2D pour l'éditeur multi-vues, processus main Node pour dialogues et fichiers, **aucun backend natif au MVP**, fenêtre unique (un renderer). Aucun spike wrapper reporté : ce choix ne se rouvre que sur échec majeur mesuré au prototype/à la roadmap.
- Rendu 3D Three.js (aperçu orbitable temps réel) ; export `.glb` par `GLTFExporter` (`binary: true`, vérifié) ; **writers maison** pour le trio OBJ (le `OBJExporter` de Three ne produit pas de MTL) et pour VOX (chunks `SIZE/XYZI/RGBA`).
- **Packaging** : Electron Forge, **archives portables zip Windows/Linux en priorité** au MVP (installateurs : post-MVP, annexe F). Taille assumée (runtime Electron ~124 Mo Linux / ~159 Mo Windows avant application) ; maintenance assumée à la cadence de 3 majeures supportées toutes les 8 semaines, entretenue par les agents IA — aucune version figée LTS. La RAM Electron est une préférence forte **non éliminatoire** (mesures vérifiées dans la recherche : directions vraies, magnitudes dépendant de la méthode ; les allégations ~7× sont contredites).
- Tauri (échecs WebGL Linux silencieux documentés), Godot (paradigme jeu sans LTS), Rust natif, Avalonia/Silk.NET, Qt et Unity sont écartés pour les raisons consignées dans la résolution du ticket de stack ; ils ne se rouvrent pas dans cette spec.
- Projet sous **Apache 2.0** (§15) ; composants tiers MIT/permissifs à vérifier à chaque ajout de dépendance (roadmap M0/M7).

### 11. Format de projet `.ice` : contenu, version, enregistrement

**Sources :** [Exports du MVP vers les moteurs de jeu](https://github.com/Marwichmisi/voxice/issues/9) (le `.ice` est le format de projet natif, pas un livrable moteur), [Stack technique desktop Windows/Linux](https://github.com/Marwichmisi/voxice/issues/10) (encodage), [Format de fichier projet .ice : contenu, version et compatibilité](https://github.com/Marwichmisi/voxice/issues/13) (contenu et politique). Syntaxe exacte : annexe C.

- **Encodage** : **JSON UTF-8 sparse versionné, seul au MVP** (cellules occupées uniquement, champ de version dès le MVP), extension `.ice`, aucune dépendance de conteneur. Taille pathologique d'un volume dense 256³ complet : limitation assumée et documentée à l'utilisateur dans la roadmap de release.
- **Contenu = la vérité du projet, et rien d'autre** : `formatVersion` (`majeur.mineur`, départ `1.0`) ; métadonnées non sémantiques (nom de projet optionnel ; version d'application émettrice ; `createdAt` fixée à la création et préservée copies/migrations comprises ; `updatedAt` ISO 8601 UTC à chaque écriture) ; dimensions explicites W × H × D (1–256) ; **palette du projet** dans son ordre d'affichage, entrées inutilisées **incluses** ; **cellules occupées sparse** — absence d'entrée = cellule vide. Aucune vue stockée, aucun mesh, aucune texture, aucune pile d'annulation, aucun état de session (outil, couleur, consigne, miroir, vue, caméra). Aucun état de génération (§6).
- **Cellule** : position `(x, y, z)` dans le repère du §2 ; tuile `(forme du catalogue, axe d'extrusion non orienté, rotation 0–3)` — pour le cube plein, axe et rotation sans objet (ignorés à la lecture, omis à l'écriture) ; **couleurs par surface géométrique** (annexe C pour l'ordre canonique par forme/axe/rotation), toutes stockées y compris cachées, chacune par **index dans la palette stockée**. Invariant à l'écriture : jamais deux entrées RVB identiques dans la palette.
- **Version** : le **majeur** ne bouge que pour une rupture (sens de champ changé/supprimé, champ requis nouveau, nouvelle tuile-forme, sémantique coordonnées/surfaces/palette changée) ; le **mineur** pour un ajout ignorable sans perte. Lecture : même majeur toujours lisible (mineur ancien migré en mémoire ; mineur plus récent ouvert, champs inconnus ignorés) ; majeur plus récent = refus clair « créé par une version plus récente », jamais d'ouverture partielle ; version absente/malformée = rejet (aucun fichier antérieur à `1.0`). Migrations par étapes adjacentes en mémoire, sans réécriture du fichier d'origine ; l'enregistrement écrit toujours la version courante complète et avertit si un mineur plus récent perd ses ajouts inconnus.
- **Validation stricte à l'ouverture** : rejet du fichier entier — projet en cours intact, message nommant le problème (modèle de message : annexe C) — pour JSON invalide, champs requis absents/mal typés, dimensions hors 1–256, coordonnées hors volume ou **dupliquées**, forme/axe/rotation hors catalogue, nombre de couleurs de surfaces ≠ celui dérivé de la tuile, index de palette hors limites, dates présentes mais illisibles, RVB mal formé. Deux normalisations sans perte tolérées : cellules en n'importe quel ordre ; entrées de palette exactement doublées fusionnées (première gardée, index remappés). Jamais de clamp, jamais de cellule abandonnée, jamais de couleur inventée. Volume sans cellule valide ; palette vide valide seulement sans cellule.
- **Écriture atomique et canonique** : sérialisation vers un temporaire du même dossier puis remplacement (une panne laisse l'ancien `.ice` intact ; pas de fichier de secours permanent) ; fichier déterministe (version courante, cellules triées par coordonnées, palette dans l'ordre du projet, métadonnées rafraîchies, aucune entrée de palette supprimée au passage).
- **Autosave-brouillon** : toutes les **5 minutes après la dernière modification**, seulement si quelque chose a changé depuis la dernière écriture ; écrit atomiquement dans un brouillon de récupération **distinct** du fichier officiel (espace de l'application pour un projet jamais nommé ; nommage fixé en annexe C pour un projet associé) ; le brouillon n'écrase jamais le fichier officiel. **Ctrl+S** : écriture officielle immédiate (renseigne le compteur d'autosave à zéro et **efface le brouillon** ; « Enregistrer sous » si jamais nommé). Brouillon effacé aussi en abandon explicite d'un projet non enregistré ; conservé sinon et **proposé** (jamais appliqué en silence) à la réouverture s'il est plus récent que le fichier officiel. Le brouillon est un `.ice` au même format, aux mêmes version et validation. Un indicateur d'état discret en barre haute nomme l'état courant (« Enregistré », « Modifications non enregistrées », « Brouillon écrit à ⟨heure⟩ »), texte et icône ensemble (§14) ; l'écriture d'autosave n'est pas annoncée au lecteur d'écran (seuls les succès/erreurs d'enregistrement officiel le sont, §14).

### 12. Exports du MVP

**Sources :** [Exports du MVP vers les moteurs de jeu](https://github.com/Marwichmisi/voxice/issues/9), [Format de fichier projet .ice : contenu, version et compatibilité](https://github.com/Marwichmisi/voxice/issues/13) (repère et définition VOX renvoyée à la spec), matrices exactes en annexe D.

- **Livrables MVP** : 3D — **glTF (`.glb` autonome)**, **OBJ** (trio `.obj/.mtl/.png`, même nom de base, même dossier), **VOX** ; natif — `.ice` (§11, pas un livrable moteur) ; 2D — **PNG plat** et **SVG** de la vue affichée (fond transparent). Confirmation d'écrasement si les fichiers existent. Dialogue d'export unitaire : format, options propres (échelle, multiplicateur de texture, optimisation, multiplicateur PNG), nom proposé = nom du projet (« export » si non nommé), avertissement de perte pour VOX.
- **Couleur : texture « unwrapped »**, jamais réimportée dans le projet au MVP. Chaque **face exposée** reçoit une région propre sans recouvrement dans un atlas ; l'UV d'une face partielle épouse la sous-partie de sa région correspondant à la forme de la tuile. Résolution réglable en multiplicateur de texels par face, **défaut 1 texel/face** ; filtrage « nearest » recommandé et documenté côté moteur. Le `.ice` reste l'unique vérité des couleurs de surfaces.
- **VOX (perte documentée)** : toute cellule occupée devient un **cube plein** quelle que soit sa tuile ; couleur du voxel = couleur stockée de sa **face avant** au sens de l'annexe D (surface visible depuis l'avant canonique, toujours définie grâce à la mémoire des faces cachées) ; les autres couleurs par surface sont perdues ; le dialogue annonce la perte avant d'écrire.
- **Échelle, pivot, orientation** : 1 niveau = 1 unité × facteur multiplicateur réglable, **défaut 1** ; pivot **centre-bas** (centre horizontal/profondeur, base à y=0) ; orientation canonique **+X droite (vue de face avant), +Y haut, +Z vers le spectateur de la face avant**, chaque exporteur convertissant vers sa cible avec le principe **jamais miroir** — matrices exactes par format et algorithme VOX figés en annexe D, validés par des imports de test réels (Godot, Unity, Blender, MagicaVoxel) au jalon M5.
- **Optimisation** : fusion des faces pleines coplanaires adjacentes de même couleur en rectangles, **activée par défaut** avec interrupteur ; région d'atlas fusionnée aussi (UV continus) ; les tuiles partielles ne fusionnent jamais ; triangulation déterministe.
- **PNG plat** : rendu de la vue affichée par échantillonnage, multiplicateur par cellule réglable **1×–16×, défaut 8×**, aucun anti-aliasing ; chaque sous-pixel prend la première cellule couvrant le point (règle de la cellule visée) — l'image montre ce que l'éditeur montre.
- **SVG** : vue affichée, un chemin par surface visible, forme réelle de la tuile, groupés par couleur, fond transparent.
- **Exclus du MVP** (annexe F) : FBX (relecture de l'EULA du SDK gratuit exigée avant toute réouverture), DAE, STL, GIF turntable, JSON Minecraft, depth maps à l'import comme à l'export, modes « matériaux plats »/« atlas de palette », réimport de la texture modifiée.

### 13. Stylet, clavier et plancher d'accessibilité

**Sources :** [Plancher stylet, tablette et accessibilité du MVP](https://github.com/Marwichmisi/voxice/issues/16) (les précisions renvoyées « à la spec » sont tranchées en annexe A et au §14).

- **Plancher bloquant pour la release MVP, borné au flux cœur** : dessiner dans les six vues, changer d'outil/couleur/tuile/profondeur/cible/miroir, générer, annuler/rétablir, sauvegarder, importer, exporter. Cible **WCAG 2.2 AA** sur l'interface, les dialogues propres à l'application, les contrastes et le focus — sans certification complète ni exploration libre du volume au lecteur d'écran au MVP. Le canevas a un équivalent clavier complet et des états annoncés ; la recette bloquante du §16 est un **critère de release**, pas un souhait.
- **Stylet = souris, Pointer Events standard.** Aucun SDK ni configuration par marque requis : survol sans contact (fantômes, cellule visée, aperçus affichés puis effacés à la sortie), tous les gestes de dessin et d'orientation 3D, **pression/inclinaison/rotation ignorées** comme paramètres. Bouton latéral pendant le contact = clic droit (suppression contextuelle, pas pipette) ; extrémité gomme signalée = gomme dédiée pendant le contact, sans changer l'outil mémorisé. Pointeur tactile unique fourni comme souris par le système : dessin possible ; multipoint/pincement hors plancher. Aucune garantie par marque : seules les comportements `pen` exposés par le système/pilote sont promis.
- **Clavier complet** (annexe A) : ordre de tabulation logique sans piège à focus, toutes les commandes atteintes. Zone Dessin 2D focalisée : flèches = curseur clavier à la cellule, `Ctrl`+flèche = 8 cellules ; pour crayon/gomme, `Espace` maintenu pendant les déplacements trace/efface (chaque cellule une fois, esprit zone gelée), relâcher = un pas ; pour ligne/rectangle/ellipse, `Entrée` ancre, flèches ajustent l'aperçu, `Entrée` valide, `Échap` annule, `Maj` force carré/cercle ; remplissage et tampon s'appliquent par `Entrée` sur la cellule du curseur. Aucun équivalent clavier dédié au clic droit/central n'est exigé : gomme et pipette dédiées couvrent ces fonctions. Miniatures = vrais boutons (activation → focus zone centrale) ; `Ctrl`+`Page préc./suiv.` change de vue. Vue 3D focalisée : flèches orbitent, `+`/`−` zooment, `0` réinitialise. Raccourcis globaux inactifs pendant la saisie dans un champ texte, hors validation/annulation natives.
- **Zoom d'interface** : échelle système honorée ; réglage **80–200 %** (pas discrets de l'annexe A), mémorisé dans les préférences de l'application, **jamais dans le `.ice`** ; zoom du canevas indépendant ; aucun réglage séparé de la seule taille du texte au MVP.

### 14. Signaux visuels non-colorés, contrastes, lecteur d'écran

**Sources :** [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11) (§5–§8 pour les signaux couleur), [Plancher stylet, tablette et accessibilité du MVP](https://github.com/Marwichmisi/voxice/issues/16) (§4–§6).

- **Information jamais portée par la couleur seule** : profondeur = bordure discontinue + badge numérique en 2D, arêtes pleines contrastées en plus du remplissage turquoise en 3D ; fantôme « Générer » = hachures + contour épais + mention « Aperçu de génération », en plus de l'orange ; cellule visée au pointeur = double contour clair/foncé ; traversée d'une tuile partielle = diagonale fléchée indiquant le regard qui passe derrière ; flash cross-vues = contour de cellule qui s'estompe ; curseur clavier = cadre noir/blanc à coins marqués, distinct du survol et superposable à lui ; les miniatures peuvent réduire le motif à un contour quand la taille ne permet pas les hachures ; les états sélectionnés ne reposent pas davantage sur la couleur seule.
- **Contrastes et focus** : texte **4,5:1**, graphiques essentiels **3:1**, états inclus, contre leurs fonds adjacents ; focus visible épais et double, jamais seulement coloré ; le réglage système « Mouvement réduit » désactive clignotements/pulsations au profit du contour statique pendant la même durée ; erreurs toujours textuelles, jamais seulement rouges ni seulement signalées par la couleur.
- **Lecteur d'écran dans la limite du plancher** : nom accessible en français pour toutes les commandes, boutons icônes compris ; annonces sobres des changements discrets (vue courante, outil, profondeur, cible, miroir, pivot de tuile, couleur choisie, aperçu et résultat de génération, succès/erreur d'import, de sauvegarde et d'export). Le curseur clavier annonce la vue courante, sa position dans la vue (format de l'annexe A), l'occupation, la couleur hexadécimale de la surface visible si occupée, et la traversée le cas échéant.

### 15. Distribution sous Apache 2.0

**Sources :** [Stack technique desktop Windows/Linux](https://github.com/Marwichmisi/voxice/issues/10) (licence décidée), [Modèle de distribution sous Apache 2.0 : gratuité, sources et binaires](https://github.com/Marwichmisi/voxice/issues/17) et `docs/research/modele-distribution-apache-itch-signature.md`.

- **Gratuit assumé au MVP** : release gratuite par défaut, **prix libre optionnel itch.io** (« $0 or Donate », aucune fonctionnalité verrouillée) ; aucun prix fixe (Apache 2.0 laisse redistribuer toute copie) ; aucun support payant au MVP.
- **Sources Apache 2.0 publiées le jour de la release MVP** sur le dépôt public actuel `Marwichmisi/voxice`, public dès le développement (transparence clean-room, pas une obligation de la licence) ; `LICENSE` et `NOTICE` dans le dépôt **et** copie de la licence + notices tiers dans les artefacts distribués (§4 Apache, conformité, pas option).
- **Nom public « Voxice » conservé** ; marque réservée (Apache §6 : aucun droit sur le nom) — tout fork publié porte un autre nom ; le README l'énonce. Aucune collision web exacte trouvée, mais **aucun registre de marques INPI/EUIPO/USPTO interrogé** : recherche d'antériorité = vérification pré-release obligatoire (roadmap M7), décision révisée si conflit.
- **Canaux** : GitHub Releases canonique (artefacts tagués sur le commit source, checksums publiés), itch.io en miroir vitrine aux mêmes builds ; **zips portables Windows et Linux uniquement** au MVP ; limite de taille itch.io pour un zip Electron ~150 Mo à confirmer à la création de la page (vérification roadmap M7).
- **Signature Windows différée post-MVP** : SmartScreen documenté dans le README et la page itch.io (« Run anyway ») ; **aucune mise à jour automatique** au MVP (ni Squirrel ni electron-updater ne couvrent le zip portable), téléchargements manuels ; **aucune télémétrie, aucun appel réseau au lancement**.
- **Support** GitHub Issues au meilleur effort, sans engagement de délai ni de correction ; œuvre fournie **« AS IS »** (Apache §7) ; copyright publié sous le nom légal déjà affiché sur le compte GitHub du dépôt, dans `LICENSE`/`NOTICE` uniquement.

### 16. Décisions de test et recette

**Sources :** seams validés avec l'auteur pour l'assemblage ; critères hérités des tickets fermés (cas fondateur, recette bloquante de « Plancher stylet, tablette et accessibilité du MVP », tests d'import réels de « Exports du MVP vers les moteurs de jeu »).

- **Ce qu'est un bon test ici** : tester le **comportement externe**, jamais un détail d'implémentation — les opérations du cœur volume et les fichiers produits (`.ice`, exports) sont l'observable ; les fonctions internes ne sont testées qu'à travers elles. Il n'y a aucun code existant ni test antérieur dans le dépôt (greenfield) : la prior art est le prototype jetable manipulé à la main, dont les cas de test vérifiés (caisse creuse, triangle traversé, fantôme « Générer », consigne > 9) deviennent les premiers tests automatisés.
- **Seam principal — cœur volume headless** : le domaine (volume, gestes, génération, import, projections et sérialisation/exports « purs ») est testable sans DOM ni Electron, en TypeScript/Node, Windows et Linux. C'est le seam unique de l'architecture : l'UI, la 3D et les writers ne font qu'y lire/écrire. Les matrices de cas (alignement des tuiles par axe/rotation, loft carré→cercle, colonne non contiguë, révélation, zone gelée, migrations `.ice`, matrices d'exports de l'annexe D) se jouent là.
- **Fine couche bout-en-bout** : le cas fondateur complet (dessiner la caisse, générer, la creuser de dessus, sauvegarder, rouvrir, exporter) conduit dans l'app réelle ; clavier seul ; simulation d'un pointeur `pen` ; fichiers exportés relus (parseurs) et **importés réellement** dans Godot, Unity, Blender et MagicaVoxel sur modèle asymétrique (avant/arrière, haut/bas, gauche/droite distinguables) pour prouver « jamais miroir ».
- **Recette bloquante de release MVP** (Windows **et** Linux) : cas fondateur au clavier seul ; absence de piège à focus et focus visible effectif ; contrastes texte/graphiques essentiels, états inclus ; lisibilité de tous les signaux essentiels en niveaux de gris ; zoom d'interface 80 %, 100 % et 200 % sans perte des commandes du flux cœur ; respect du réglage système « Mouvement réduit » sur le flash cross-vues ; noms, états et annonces du §14 vérifiés au lecteur d'écran ; essai réel de stylet (survol sans contact, contact de dessin, bouton latéral en suppression, extrémité gomme) sur chaque système lorsqu'un appareil est disponible — la simulation `pen` complète cet essai sans le remplacer ; appareils effectivement essayés consignés avec la release.

## Annexe A — Raccourcis exacts, pas du zoom, annonces du curseur

*Annexe normative proposée à la validation de l'auteur (Q4 de l'assemblage) : elle fixe les listes renvoyées « à la spec » par « Outils de dessin : formes paramétriques, tuiles et pinceau », « Prototype : éditeur multi-vues et faces générées » et « Plancher stylet, tablette et accessibilité du MVP ». Aucun raccourci n'est remappable au MVP. Les raccourcis globaux sont inactifs pendant la saisie dans un champ texte, hors validation/annulation natives.*

### A.1 Outils (zone Dessin 2D focalisée)

| Touche | Outil |
|---|---|
| `C` | Crayon |
| `L` | Ligne |
| `V` | Remplissage |
| `Q` | Rectangle |
| `O` | Ellipse |
| `M` | Tampons |
| `X` | Gomme |
| `P` | Pipette (bouton dédié à usage unique ; `Alt`+clic et clic central prélèvent sans changer d'outil) |

### A.2 Canevas et gestes

| Touche | Effet |
|---|---|
| Flèches | Déplacer le curseur clavier d'1 cellule |
| `Ctrl`+flèches | Déplacer le curseur de 8 cellules |
| `Espace` maintenu (+ flèches) | Tracer/effacer (crayon/gomme), chaque cellule une fois ; relâcher termine le geste |
| `Entrée` | Ancrer/valider ligne, rectangle, ellipse ; appliquer remplissage/tampon sur la cellule du curseur |
| `Échap` | Annuler l'aperçu en cours (ou le tampon multi-chiffres de profondeur) |
| `Maj` maintenu | Carré/cercle forcés (rectangle/ellipse), souris et clavier |
| `R` | Pivoter la tuile du tampon de 90° (outil Tampons actif uniquement) |
| `Maj`+`H` / `Maj`+`V` | Basculer miroir horizontal / vertical de la vue courante |
| `1`–`9`, puis chiffres successifs | Consigne de profondeur : les chiffres tapés composent un tampon (badge affiché pendant la frappe), validé par `Entrée`, par `+`/`−`, ou automatiquement après 700 ms sans frappe ; valeur bornée à la dimension de l'axe, `Échap` annule le tampon |
| `+` / `−` | Consigne de profondeur ±1 (zone 2D) ; zoom ∓ (Vue 3D focalisée) |

### A.3 Application et vues

| Raccourci | Effet |
|---|---|
| `Ctrl`+`Z` / `Ctrl`+`Maj`+`Z` / `Ctrl`+`Y` | Annuler / rétablir |
| `Ctrl`+`S` | Enregistrer (officiel) |
| `Ctrl`+`Maj`+`S` | Enregistrer sous |
| `Ctrl`+`O` / `Ctrl`+`N` | Ouvrir… / Nouveau projet… |
| `Ctrl`+`Page ↓` / `Ctrl`+`Page ↑` | Vue orthographique suivante / précédente (ordre du dock) |
| Flèches (Vue 3D focalisée) | Orbiter |
| `+` / `−` (Vue 3D focalisée) | Zoomer |
| `0` (Vue 3D focalisée) | Réinitialiser la vue 3D |

### A.4 Zoom d'interface et annonces

- Pas discrets : **80, 90, 100, 110, 125, 150, 175, 200 %** ; `Ctrl`+`=` / `Ctrl`+`-` / `Ctrl`+`0` = pas supérieur / inférieur / 100 % (hors champ texte) ; premier lancement = pas le plus proche de l'échelle d'affichage du système, borné 80–200 ; ensuite préférence mémorisée hors `.ice`.
- Annonce du curseur clavier (lecteur d'écran), coordonnées d'écran 1-based depuis le coin haut-gauche de la vue courante : « \<Vue\> : colonne \<n\>, ligne \<m\>, vide » ou « \<Vue\> : colonne \<n\>, ligne \<m\>, occupée, surface visible #RRGGBB », suivi de « , regard traversant une tuile partielle » lorsque le regard passe par le côté non couvert d'une tuile-forme partielle.

## Annexe B — Presets de palette livrés

*Annexe normative proposée à la validation de l'auteur. À la création, le preset choisi **copie** ses entrées dans la palette du projet (qui devient indépendante, §7) ; l'entrée « Vide » crée une palette sans couleur initiale (le picker l'alimentera).*

- **« Prêt à dessiner »** (défaut, 18 couleurs — celles du prototype C-C validé, dans l'ordre) : `#C0392B`, `#E67E22`, `#F1C40F`, `#27AE60`, `#16A085`, `#2980B9`, `#8E44AD`, `#ECF0F1`, `#95A5A6`, `#A05A2C`, `#7D4520`, `#2C3E50`, `#E84393`, `#FD79A8`, `#00B894`, `#6C5CE7`, `#DFE6E9`, `#636E72`.
- **« Nuances de gris »** (8 couleurs) : `#000000`, `#262626`, `#4D4D4D`, `#808080`, `#B3B3B3`, `#D9D9D9`, `#F2F2F2`, `#FFFFFF`.
- **« Vide »** : aucune entrée.

## Annexe C — Syntaxe `.ice`, ordre canonique des surfaces, brouillon et conflits

*Annexe normative proposée à la validation de l'auteur : elle fixe la syntaxe JSON exacte, le nommage du brouillon et les messages de validation renvoyés « à la spec » par « Format de fichier projet .ice : contenu, version et compatibilité » (contenu sémantique et politique de version : §11).*

### C.1 Schéma

```json
{
  "formatVersion": "1.0",
  "metadata": {
    "name": "caisse",
    "appVersion": "0.1.0",
    "createdAt": "2026-12-22T10:15:00.000Z",
    "updatedAt": "2026-12-22T11:02:31.000Z"
  },
  "dimensions": { "w": 16, "h": 16, "d": 4 },
  "palette": ["#A05A2C", "#C0392B"],
  "cells": [
    { "x": 0, "y": 0, "z": 3, "shape": "full", "surfaces": [0, 0, 0, 0, 0, 0] },
    { "x": 1, "y": 0, "z": 3, "shape": "triangle", "axis": "z", "rotation": 0, "surfaces": [1, 1, 0, 1, 0] }
  ]
}
```

- `formatVersion` : chaîne `majeur.mineur` (entier majeur ≥ 1 sans zéro initial, point, entier mineur ≥ 0) ; **requis**.
- `metadata` : objet **optionnel à la lecture** ; s'il est présent, chaque champ présent est validé. `name` : chaîne (absente ou blanche = nom non défini ; omis à l'écriture dans ce cas ; sert au titre de fenêtre et au nom proposé à l'export : nom interne, sinon nom de fichier, sinon « export »). `appVersion` : chaîne écrite à chaque enregistrement (absente tolérée à la lecture). `createdAt` / `updatedAt` : chaînes ISO 8601 UTC ; présentes mais illisibles = rejet ; `createdAt` absente à l'ouverture → fixée à l'heure du premier enregistrement par l'application.
- `dimensions` : objet **requis**, `w`/`h`/`d` entiers 1–256.
- `palette` : tableau **requis** de chaînes `#RRGGBB` (hexadécimal, six chiffres) ; à l'écriture, majuscules ; à la lecture, casse indifférente. Doublons exacts à la lecture : première occurrence gardée, index remappés. Palette vide valide seulement sans cellule.
- `cells` : tableau **requis** (peut être vide) ; entrée = cellule occupée, absence = vide. `x`/`y`/`z` entiers dans le volume, **coordonnées uniques**. `shape` : `"full"` | `"triangle"` | `"half-rectangle"` | `"half-circle"`. Pour toute forme autre que `"full"` : `axis` (`"x"` | `"y"` | `"z"`) et `rotation` (entier 0–3) **requis** ; pour `"full"`, `axis`/`rotation` sont **omis à l'écriture et ignorés à la lecture**. `surfaces` : tableau d'entiers, index dans `palette`, **longueur exactement dérivée de la tuile** (§C.2).
- Champs inconnus (racine, `metadata`, cellule) : ignorés à la lecture (compatibilité mineur futur du §11), jamais écrits.
- **Écriture canonique** : clés dans l'ordre de l'exemple, indentation 2 espaces, fins de ligne LF, nouvelle ligne finale ; cellules triées par `x`, puis `y`, puis `z` croissants ; aucune palette dédoublonnée ni nettoyée au passage.
- **Messages de validation** : format « Fichier `.ice` invalide : \<problème nommé\> » avec, selon le cas, la coordonnée et le champ fautifs — par ex. « Fichier `.ice` invalide : dimensions hors limites (w=300) », « … : cellule (3, 4, 1) en double », « … : cellule (3, 4, 1), 4 couleurs de surfaces pour un prisme triangulaire qui en exige 5 », « … : index de palette 42 hors limites (palette : 18 entrées) », « … : createdAt illisible », « … : version de format absente ou malformée ». Le projet en cours reste intact et inchangé.

### C.2 Ordre canonique des surfaces

Chaque solide est l'extrusion sur 1 unité, le long de son axe `w`, du profil 2D décrit en coordonnées locales `(u, v)` ∈ [0,1]². Le repère local de chaque axe est :

| Axe d'extrusion `w` | `u` | `v` |
|---|---|---|
| `Z` | +X | +Y |
| `Y` | +X | −Z |
| `X` | −Z | +Y |

Profils de base à la rotation 0, en `(u, v)` : **cube plein** = carré [0,1]² ; **triangle** = sommets (0,0), (1,0), (0,1) ; **demi-rectangle** = u∈[0,1], v∈[0, 0,5] ; **demi-cercle** = demi-disque de centre (0,5 ; 0) et de rayon 0,5, côté v ≥ 0 (diamètre sur le bord bas u∈[0,1], v=0 ; arc vers le centre de la cellule). La **rotation r** (0–3) tourne le profil de r × 90° dans le sens antihoraire du plan `(u, v)`, vu depuis l'extrémité positive de `w` ; elle tourne la géométrie et les identités de surfaces ensemble.

Ordre des `surfaces` d'une cellule :

1. indice 0 : face de profil à l'extrémité **négative** de `w` (normale −w) ;
2. indice 1 : face de profil à l'extrémité **positive** de `w` (normale +w) ;
3. indices suivants : faces latérales du périmètre, parcouru en **sens antihoraire en `(u, v)`** en commençant par le segment issu du segment de départ de base après rotation. Segments de base dans l'ordre : plein — bord bas (v=0), bord droit (u=1), bord haut (v=1), bord gauche (u=0) ; demi-rectangle — bas (v=0), droite (u=1), haut (v=0,5), gauche (u=0) ; triangle — jambe basse (v=0, u de 0 à 1), hypoténuse ((1,0)→(0,1)), jambe gauche (u=0, v de 0 à 1) ; demi-cercle — diamètre (v=0), face courbe de l'arc.

Pour `"full"` (axe/rotation sans objet), l'ordre est celui de l'axe `Z` rotation 0 : `[−Z, +Z, −Y, +X, +Y, −X]`. Nombre de surfaces dérivé : plein 6, demi-rectangle 6, triangle 5, demi-cercle 4. La face courbe du demi-cercle est un segment d'arc : à l'export, elle est approchée par **8 segments** égaux sur le demi-cercle (angles de 22,5°), la face de profil correspondante étant un polygone à 8 segments (§12).

### C.3 Brouillon, nommage, conflit avec le disque

- Projet associé à un fichier officiel `⟨nom⟩.ice` : brouillon dans le **même dossier**, nommé `⟨nom⟩.ice.draft` (même format `.ice`). Projet jamais nommé : brouillon dans `⟨userData⟩/voxice/drafts/⟨uuid aléatoire⟩.ice`, créé à la première écriture d'autosave.
- Si le fichier officiel a été modifié sur le disque depuis l'ouverture ou la dernière écriture propre (comparaison par empreinte de contenu), l'enregistrement officiel (`Ctrl+S`, Enregistrer sous) propose **Écraser / Recharger / Annuler** — jamais d'écrasement silencieux. « Recharger » sur un projet avec modifications non enregistrées demande confirmation de perte ; le brouillon associé est conservé tant que cette confirmation n'a pas eu lieu.

## Annexe D — Matrices d'axes par format et algorithme VOX de la face avant

*Annexe normative proposée à la validation de l'auteur : elle fixe les matrices renvoyées « à la spec » par « Exports du MVP vers les moteurs de jeu » et « Format de fichier projet .ice : contenu, version et compatibilité ». Le principe « jamais miroir » et le pivot centre-bas sont des décisions fermées ; les matrices ci-dessous sont les valeurs à valider par les imports réels du jalon M5, qui les corrigent avant release si un importeur les contredit.*

### D.1 Repère canonique d'export

Un point physique de cellule `(x+dx, y+dy, z+dz)` (dx, dy, dz ∈ [0,1] dans la cellule, selon la géométrie de la tuile de l'annexe C) devient, avant facteur d'échelle `s` : `Xc = x+dx − W/2`, `Yc = y+dy`, `Zc = z+dz − D/2`. L'origine exportée est donc le centre de la face inférieure du volume (pivot centre-bas, base à Y=0) ; +X = droite vue de face avant, +Y = haut, +Z = vers le spectateur de face avant. Toutes les coordonnées ci-dessous sont ensuite multipliées par `s` (défaut 1).

| Format | Coordonnées écrites | Notes |
|---|---|---|
| `.glb` (glTF) | `(Xc, Yc, Zc)` — glTF est droitier, +Y haut, +Z vers l'avant : identité | Texture embarquée, `.glb` autonome |
| OBJ | `(Xc, Yc, Zc)` tels quels dans `.obj` ; trio `.obj`/`.mtl`/`.png` | À valider par l'import asymétrique M5 (aucun importeur ne doit exiger d'échelle négative) |
| VOX | voir D.2 | Perception Z-haut d'origine MagicaVoxel |

### D.2 VOX

Le format VOX indexe ses voxels `(vx, vy, vz)` dans un repère X-droite, Y-avant, Z-haut ; son chargeur de référence projette `( vx, vy, vz ) → ( vx, vz, −vy )` vers un repère Y-haut droitier. Pour que le modèle relu en VOX ait la même orientation canonique que le `.glb` (avant distinguable, aucun miroir) :

- chunk `SIZE` = `(W, D, H)` ;
- voxel de la cellule `(x, y, z)` → `(vx, vy, vz) = (x, D−1−z, y)` ;
- couleur du voxel = couleur de la **face avant** de la cellule selon D.3 ;
- chunk `RGBA` : palette de 256 entrées au plus — l'entrée 0 est inutilisée (0,0,0,0), les entrées suivantes suivent l'ordre de première rencontre des couleurs en parcourant les cellules occupées par `x`, puis `y`, puis `z` croissants ; entrée inutilisée au-delà = (0,0,0,255). **Si les faces avant exigent plus de 255 couleurs distinctes, l'export VOX est refusé** avec un message nommant le nombre de couleurs et suggérant `.glb`/OBJ — aucune quantification silencieuse au MVP ;
- toute cellule occupée devient un cube plein (perte annoncée §12), quelles que soient tuile et couleurs des autres surfaces.

### D.3 « Face avant » d'une cellule pour VOX

Algorithme : sur le maillage fermé de la cellule unique (géométrie de l'annexe C, arc segmenté en 8), lancer le rayon d'axe central `(x+0,5, y+0,5, +∞) → −Z` ; la couleur VOX est celle de la surface touchée au premier point d'impact ; en cas d'impact exactement sur une arête ou un sommet partagé, départager par la plus grande composante de la normale de la surface dans la direction +Z, puis par le plus petit indice de surface (annexe C). Conséquences par axe d'extrusion : axe `Z` → face de profil positive (indice 1), sauf impact sur l'hypoténuse/le bord d'un triangle ou d'un demi-cercle centré, tranché par le départage ci-dessus ; axe `Y` → surface latérale du segment de profil le plus avant (−v) rencontrée par la droite `u = 0,5` ; axe `X` → surface latérale du segment le plus avant (−u) rencontrée par la droite `v = 0,5`. La surface ainsi désignée est toujours définie (mémoire des faces cachées, §2).

## Annexe E — Traçabilité : ticket source → sections de cette spec

| Ticket source (fermé) | Sections |
|---|---|
| [Recherche Kenney Shape : historique des versions, fonctionnalités réelles et limites](https://github.com/Marwichmisi/voxice/issues/2) | §1, contexte ; `docs/research/kenney-shape-historique.md` |
| [Modèle géométrique : représentation interne et cohérence des 6 vues](https://github.com/Marwichmisi/voxice/issues/3) | §2, §3 (amendé : §0.1) |
| [Outils de dessin : formes paramétriques, tuiles et pinceau](https://github.com/Marwichmisi/voxice/issues/4) | §2, §4, annexe A |
| [Limites du canevas : taille de grille et palette de couleurs](https://github.com/Marwichmisi/voxice/issues/5) | §7, annexe B |
| [Sémantique de la profondeur : niveaux, continuité, par-vue ou globale](https://github.com/Marwichmisi/voxice/issues/6) | §5 |
| [Génération des faces latérales depuis les faces avant et arrière](https://github.com/Marwichmisi/voxice/issues/7) | §2, §6 ; `docs/research/generation-faces-laterales.md` |
| [Édition des faces générées : propagation et conflits entre vues](https://github.com/Marwichmisi/voxice/issues/8) | §3 |
| [Exports du MVP vers les moteurs de jeu](https://github.com/Marwichmisi/voxice/issues/9) | §11 (natif), §12, annexe D |
| [Stack technique desktop Windows/Linux](https://github.com/Marwichmisi/voxice/issues/10) | §10, §11 (encodage), §15 (licence) ; `docs/research/stack-technique-options.md` |
| [Prototype : éditeur multi-vues et faces générées](https://github.com/Marwichmisi/voxice/issues/11) | §3, §4, §5, §6, §9, §12 (PNG), §14 (signaux) ; branche `prototype/editeur-c-c` |
| [Import d'image existante : convertir un sprite en vue éditable](https://github.com/Marwichmisi/voxice/issues/12) | §8 |
| [Format de fichier projet .ice : contenu, version et compatibilité](https://github.com/Marwichmisi/voxice/issues/13) | §2 (repère), §11, annexes C, D |
| [Génération automatique de profondeur avancée : luminosité, palette, bruit](https://github.com/Marwichmisi/voxice/issues/14) | Annexe F (hors MVP) |
| [Compatibilité des depth maps : import et export en profondeur](https://github.com/Marwichmisi/voxice/issues/15) | Annexe F (hors MVP) |
| [Plancher stylet, tablette et accessibilité du MVP](https://github.com/Marwichmisi/voxice/issues/16) | §3, §9, §13, §14, §16, annexe A |
| [Modèle de distribution sous Apache 2.0 : gratuité, sources et binaires](https://github.com/Marwichmisi/voxice/issues/17) | §15 ; `docs/research/modele-distribution-apache-itch-signature.md` |

## Annexe F — Hors MVP explicite

*Travail sciemment écarté de cette spec ; il ne gradue pas dans le MVP et se rouvre uniquement sur retour d'usage du MVP, comme effort frais.*

- **Génération automatique de profondeur avancée** (luminosité, palette, bruit, variantes par face, depuis image ou vue dessinée) : exclue sous toutes ses formes ([Génération automatique de profondeur avancée : luminosité, palette, bruit](https://github.com/Marwichmisi/voxice/issues/14)).
- **Depth maps** : ni import d'image de profondeur appariée explicite, ni export compagnon en niveaux de gris, aucune convention figée pour plus tard ([Compatibilité des depth maps : import et export en profondeur](https://github.com/Marwichmisi/voxice/issues/15)).
- **Exports** : FBX/DAE/STL, GIF turntable, JSON Minecraft ; modes « matériaux plats par couleur » et « atlas de palette » ; réimport de la texture « unwrapped » modifiée dans le projet — seule la texture « unwrapped » non réimportée est au MVP (§12).
- **Édition** : outils de sélection, déplacement, duplication, copier-coller entre vues ; tuiles-formes créées ou importées par l'utilisateur ; polygone libre, Bézier, aérographe.
- **Import** : downscale et rééchantillonnage non entier ; frames animées au-delà de la première image ; import SVG.
- **Stylet/accessibilité avancés** : pression, inclinaison, rotation comme paramètres ; gestes stylet personnalisés ; tactile multipoint et pincement ; exploration complète du volume au lecteur d'écran ; réglage interne du mouvement réduit ; thèmes à contraste élevé ; couleurs de signaux personnalisables ; raccourcis remappables ; réglage distinct du texte ou de la police.
- **Distribution/packaging** : installateurs (NSIS, AppImage, deb, rpm, MSIX…), signature Windows, mises à jour automatiques, prix fixe et support payant — post-MVP sur retour d'usage (§15).
- **Plateformes** : macOS, web, mobile ; plugins Godot/Blender (exports oui, plugins non).
- **Fork/reprise de Kenney Shape** : exclu — clean-room uniquement (§1).

## Further Notes — Audit de clôture de l'assemblage

- **Aucune décision de produit ouverte ne subsiste** avant de coder le MVP : les points renvoyés « à la spec » par les tickets fermés sont tranchés en annexes A–D ci-dessus (à valider) ; les autres points sont des vérifications factuelles de roadmap (§16, M7), pas des décisions : antériorité de marque « Voxice » (INPI/EUIPO/USPTO), limite de taille itch.io pour un zip Electron, imports réels Godot/Unity/Blender/MagicaVoxel, essai réel de stylet.
- **Tensions résolues dans cette synthèse** : amendements du §0.1 ; texture « unwrapped » contre matériaux plats (§12) ; seuil alpha d'import (128) contre bande de palette (alpha > 0 opaque) — écart assumé et motivé (§7, §8) ; mémoire des faces cachées contre nettoyage de palette (§2, §7) ; aperçu limité à la vue courante contre flash cross-vues (§3, §9) ; plafond VOX de 255 couleurs, absent des tickets, tranché en annexe D.2 par refus explicite plutôt que quantification silencieuse.
- La roadmap découpée en jalons M0–M7, avec dépendances et critères d'acceptation, est le document compagnon `docs/roadmap.md` ; aucune issue d'implémentation n'est créée tant que le jalon concerné n'est pas démarré (décision d'assemblage Q3).
