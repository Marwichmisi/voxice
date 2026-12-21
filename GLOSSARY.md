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

**Forme creuse**:
Forme dont l'intérieur est vide et visible depuis au moins une **vue orthographique** — cas de test fondateur : une caisse fermée de face, creuse vue de dessus.
_Avoid_: boîte ouverte (description, pas le concept)

### Profondeur et génération

**Profondeur**:
Valeur, exprimée en niveaux, qui donne son épaisseur à chaque pixel dans la direction perpendiculaire à sa **vue orthographique**.
_Avoid_: hauteur (réservé à l'axe vertical de la vue), épaisseur Z

**Extrusion**:
Génération du modèle 3D en prolongeant chaque pixel selon sa **profondeur**.
_Avoid_: voxelisation

**Modèle hybride**:
Workflow de départ : dessiner la **face avant** et la **face arrière**, laisser le système générer les **faces latérales**, puis pouvoir modifier ces **faces générées**.
_Avoid_: voxel libre (workflow où toutes les vues sont éditables dès le départ, sans génération)
