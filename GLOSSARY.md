# Voxice

Outil desktop de création de modèles 3D à partir de dessins pixel-art sur plusieurs vues orthographiques, pensé pour les indie game devs.

## Language

### Vues et faces

**Vue orthographique**:
Représentation à plat d'une face de l'objet (avant, arrière, gauche, droite, haut, bas), dessinée pixel par pixel dans un plan.
_Avoid_: écran 2D, vue caméra

**Face avant / Face arrière**:
Les deux **vues orthographiques** opposées, dessinables indépendamment dès le départ.
_Avoid_: recto, verso

**Face latérale**:
Vue orthographique gauche, droite, haut ou bas de l'objet.
_Avoid_: côté (trop vague : couvre aussi avant/arrière)

**Face générée**:
**Face latérale** dérivée automatiquement par le système à partir des faces déjà dessinées, avant toute édition manuelle de cette face.
_Avoid_: projection (réservé au mécanisme de calcul éventuel)

**Profil d'extrémité**:
Tranche extrême d'un volume sur l'axe regardé — côté avant ou côté arrière — dont l'occupation et les **tuiles-formes** servent de point de départ à la transition générée vers le profil opposé. C'est une couche du volume lui-même, pas un dessin conservé à côté.
_Avoid_: silhouette (réservé à la projection d'occupation), brouillon

**Forme creuse**:
Forme dont l'intérieur est vide et visible depuis au moins une **vue orthographique** — cas de test fondateur : une caisse fermée de face, creuse vue de dessus.
_Avoid_: boîte ouverte (description, pas le concept)

**Cellule visée**:
Première cellule occupée dont le solide couvre le point cliqué dans une **vue orthographique**, le long du regard depuis le plan de cette vue — la seule qu'un geste peut peindre, remplacer ou retirer pour ce pixel.
_Avoid_: pixel occupé (trop vague : ne dit ni le point ni la première), cellule cliquée

**Révélation**:
Apparition dans une **vue orthographique** d'une cellule jusque-là cachée derrière la **cellule visée** retirée, inchangée de forme et de couleurs.
_Avoid_: trou (absence, pas apparition), conflit

### Profondeur et génération

**Profondeur**:
Nombre de tranches entières — de 1 à la dimension du volume sur l'axe concerné — comptées depuis le plan d'une **vue orthographique** dans la direction perpendiculaire à cette vue, qui donne son épaisseur à un pixel posé depuis cette vue. Une colonne occupée de façon non contiguë n'a pas de profondeur unique.
_Avoid_: hauteur (réservé à l'axe vertical de la vue), épaisseur Z

**Extrusion**:
Génération du modèle 3D en prolongeant chaque pixel selon sa **profondeur**.
_Avoid_: voxelisation

**Tuile-forme**:
Forme interne d'une cellule de 1×1 pixel — cube plein, prisme triangulaire demi-cellule, demi-cellule rectangulaire ou demi-cercle — pivotable par pas de 90° et posée depuis une **vue orthographique**, qui définit le solide de la cellule dans la direction du regard de cette vue.
_Avoid_: motif multi-cellules, forme par vue

**Modèle hybride**:
Workflow de départ : dessiner la **face avant** et la **face arrière**, laisser le système générer les **faces latérales**, puis pouvoir modifier ces **faces générées**.
_Avoid_: voxel libre (workflow où toutes les vues sont éditables dès le départ, sans génération)

### Dimensions et couleurs

**Palette du projet**:
Ensemble des couleurs RVB opaques propres à un seul projet, sauvegardé avec lui, depuis lequel on choisit la couleur d'une surface.
_Avoid_: palette globale, palette par défaut (un preset livré avec le logiciel n'est pas encore une **palette du projet**)

### Exports

**Face exposée**:
Surface d'une **tuile-forme** qui n'est pas plaquée contre un solide voisin, donc tournée vers l'extérieur et livrée au modèle exporté.
_Avoid_: face visible (la visibilité dépend de la vue regardée)

**Texture « unwrapped »**:
Texture d'export où chaque **face exposée** reçoit une région propre, sans recouvrement avec les autres, portant sa couleur et la forme de sa **tuile-forme**.
_Avoid_: texture par vue, atlas de palette
