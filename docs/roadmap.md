# Voxice — Roadmap MVP

> **État : normatif.** Assemblée dans le cadre du ticket « Assemblage : spec complète et roadmap MVP découpée » et validée par l'auteur le 22 décembre 2026, avec [`docs/spec.md`](spec.md) comme source normative.

## Principes

- **Jalons verticaux M0–M7**, chacun livrant un comportement utilisable de bout en bout (pas de jalons « couches techniques » sans surface utilisable) dans l'ordre des dépendances de la spec.
- **Tickets d'implémentation créés au démarrage de chaque jalon**, à partir des listes ci-dessous (label `ready-for-agent`, dépendances natives `blocked-by` câblées à la création, pointées vers l'issue de spec publiée au tracker et vers ce document) — jamais tous d'avance : une longue chaîne créée immédiatement serait périmée avant d'être abordée. La création suit le skill `to-tickets` au moment du jalon ; l'exécution suit le skill `implement-spec` si l'auteur le demande.
- **Seams de test** (spec §16) : cœur volume headless testé en comportement externe, plus une fine couche bout-en-bout dans l'app réelle. Chaque jalon se termine sur ses tests de seam vertes sur Windows **et** Linux — pas de « vert sur un OS, l'autre plus tard ».
- **Plancher stylet/accessibilité** (spec §13–§14) : livré par tranches dans chaque jalon concerné (clavier dès M2, signaux dès M2–M4), **recette bloquante complète en M7** — il n'est pas différé en bloc.
- **Cas fondateur** (caisse dessinée fermée de face/latéral, montrée creuse de dessus) : construit progressivement M2→M3, prouvé en bout-en-bout dès M3, revérifié **au clavier seul** en recette M7.
- **Aucune décision rouverte** : un désaccord avec la spec se règle par amendement de la spec (et, si elle contredit un ticket fermé de la carte, réouverture explicite de ce ticket), jamais par écart silencieux du code.

---

## M0 — Fondation de l'app

**Spec :** §9 (disposition pleine), §10.

**Tickets d'implémentation (ordre) :**

1. Squelette du dépôt : Electron + TypeScript, structure `main` / renderer / **cœur volume headless** (package sans DOM ni Electron, seam principal de la spec §16), harness de tests du cœur exécutable en Node sur Windows et Linux, lint/format.
2. Fenêtre C-C « Plein dessin » navigable : zone centrale Dessin 2D, rail d'outils, panneau droit, barre haute, dock bas — en mode **plein** d'abord (modes compact/minimal en ticket 3), composants **Fluid Functionalism** (`@fluid`) et **Uizze**, icônes Lucide du système ; aucun glyphe ni libellé fait main.
3. Comportements fenêtre étroite/basse de la spec §9 (compact, minimal, surcouches temporaires) et jetons de contraste du §14 pour les états de base.
4. Packaging **Electron Forge**, zips portables Windows/Linux de l'app squelette, métadonnées d'application, stockage des préférences (dont le zoom d'interface, spec §13) hors `.ice` ; procédure de vérification de licence de chaque dépendance ajoutée (Apache 2.0, spec §10) documentée dans le dépôt.
5. Mesure de référence : RAM et temps de démarrage de l'app squelette sur Windows et Linux (consignée ; ne rouvre pas le choix Electron sauf échec majeur mesuré).

**Dépendances :** aucune. **Bloque :** M1.

**Critères d'acceptation :** l'app se lance sur Windows et Linux depuis les zips produits ; les trois modes de fenêtre s'exercent sans recouvrement durable du canevas ; le harness du cœur exécute un test factice vert sur les deux OS ; RAM de référence consignée.

## M1 — Volume vérité et format `.ice`

**Spec :** §2, §3 (projections en lecture), §7, §11, annexes B et C.

**Tickets d'implémentation (ordre) :**

1. Cœur volume : stockage sparse des cellules, catalogue des tuiles-formes et géométrie des surfaces (annexe C, rotations comprises), dimensions W × H × D (1–256) et redimensionnement avec garde-fou de perte.
2. Projections des six vues en lecture (orientations « tourner la figurine ») et miniatures vivantes du dock, rendues Canvas 2D.
3. Palette du projet : modèle sans doublon ni plafond, picker RVB/hexadécimal, presets livrés (annexe B, copiés à la création), import de bande PNG 1×N/N×1.
4. Sérialiseur/parseur `.ice` (annexe C) : écriture canonique atomique, validation stricte et messages nommés, migrations `1.0` et politique de version (spec §11), dialogue Nouveau/Ouvrir avec création aux dimensions et preset choisis.
5. Transactions du volume et pile annulation/rétablissement globale (interface du cœur) ; premier pas branché : redimensionnement.
6. Autosave-brouillon 5 min, `Ctrl+S`, proposition de récupération, conflit de disque (annexe C.3), indicateur d'état en barre haute (spec §11) ; titre de fenêtre depuis le nom de projet.

**Dépendances :** M0. **Bloque :** M2, M3, M5, M6.

**Critères d'acceptation (seam cœur) :** création d'un volume 16×16×4, projection de la caisse creuse construite par le code (face = mur plein, dessus = cadre évidé) ; aller-retour `.ice` à identité pour toutes les tuiles/axes/rotations, surfaces cachées comprises ; rejet nommé des fichiers invalides du §11 sans altérer le projet ouvert ; migration d'un fichier `1.0` miniature et refus d'un majeur futur ; brouillon proposé après interruption puis effacé par `Ctrl+S`. *Spike de perf inclus :* sérialisation et projection d'un volume 256×256×256 dense — temps consignés, plafond de taille `.ice` documenté dans l'aide.

## M2 — Dessin 2D cœur

**Spec :** §3, §4, §5, §7 (UI), §9 (flash), §13 (clavier), §14 (signaux), annexe A.

**Tickets d'implémentation (ordre) :**

1. Moteur de gestes du cœur : cellule visée (point précis, traversée des tuiles partielles), création bornée 1..n, révélation, zone gelée, miroir géométrique — chaque geste = une transaction annulable.
2. Les huit outils + sélecteur de cible du geste + tampons/pivot, fantômes et surlignages d'aperçu, clic droit de suppression, pipette (bouton, `Alt`, clic central).
3. Consigne de profondeur unique (panneau droit : stepper, champ, curseur ; touches et tampon multi-chiffres de l'annexe A) et ses retours 2D (badge, candidate surlignée).
4. Navigation : zone centrale par miniature cliquable, onglets Dessin 2D (3D en M4), flash cross-vues dans vues/miniatures.
5. Clavier du flux cœur : curseur de cellule, `Espace` pour tracer, `Entrée`/`Échap`/`Maj` pour les formes, changements de vue, annonces lectrices de la première tranche (annexe A.4), noms accessibles français des commandes du rail et du panneau.

**Dépendances :** M1. **Bloque :** M3, M4, M6.

**Critères d'acceptation :** cas fondateur dessiné à la main (caisse fermée de face et de latéral) dans l'app ; triangle traversé depuis sa vue de pose **et** depuis une vue adjacente ; matrice cœur des §3–§5 verte (un pixel visé une fois, aucun prolongement sur occupé, geste sans effet sans pas d'annulation) ; tracé complet au clavier seul d'une forme par outil ; signaux de profondeur et de traversée lisibles en niveaux de gris.

## M3 — Génération des faces latérales

**Spec :** §6 (loft SDF, tuiles morpheées, couleurs, cas limites, régénération).

**Tickets d'implémentation (ordre) :**

1. Extracteurs de profils d'extrémité depuis les dalles du volume et calcul des distances signées continues des régions de profils (frontières de tuiles comprises), distance euclidienne exacte efficace sur 256×256 — *spike inclus : algorithme de transformée de distance séparable, temps sur le plafond consignés*.
2. Loft intermédiaire : interpolation des distances, seuillage au centre (égalité = vide), cas limites (un profil vide, D ≤ 2, deux profils vides), métrique 8×8 de choix des tuiles morpheées et couleurs du profil le plus proche (spec §6).
3. Bouton « Générer » : fantôme préalable (vue courante, miniatures ; 3D en M4), engagement en un pas d'annulation, boîte de confirmation de régénération nommant la perte ; états non-colorés du fantôme (§14).

**Dépendances :** M2. **Bloque :** M4 (fantôme 3D), M7 (recette).

**Critères d'acceptation (seam cœur + app) :** carré→cercle sur grille de référence avec sections décroissantes et dalles intactes ; personnage à motif dorsal (occupation identique, raccord de couleur à mi-profondeur) ; bras d'un seul profil effilé en pointe ; triangle/demi-cercle de profil transposé à travers la transition ; régénération remplissant une caisse creusée, annulable en un pas ; **cas fondateur bout-en-bout : générer la caisse puis la creuser depuis le dessus dans l'app, face avant restée pleine**.

## M4 — Vue 3D temps réel

**Spec :** §9 (3D), §12 (mesh et texture « unwrapped » en aperçu).

**Tickets d'implémentation (ordre) :**

1. Génération de mesh depuis le volume : surfaces exposées des tuiles (arc du demi-cercle en 8 segments), atlas « unwrapped » première passe (1 texel/face), fusion des faces pleines coplanaires même couleur avec interrupteur — *spike inclus : régénération du mesh après chaque geste sur 256×256×6 vues et volume dense, budget de temps consigné*.
2. Vue 3D Three.js dans la zone centrale : orbite souris/stylet/clavier, zoom, réinitialisation (`0`), rendu flat-shaded texturé.
3. Signaux 3D : flash cross-vues, tranches candidates turquoise (+ arêtes pleines, §14), fantôme de génération.

**Dépendances :** M2 (signaux), M3 (fantôme). **Bloque :** M5.

**Critères d'acceptation :** caisse creuse lue en 3D pivotée (cavité ouverte en haut, fond visible) ; triangle et demi-cercle géométriquement fidèles en orbite ; temps de régénération consignés sur les volumes du spike M1/M3 ; orbite complète au clavier seul.

## M5 — Exports vers les moteurs

**Spec :** §12, annexe D ; seams §16 (imports réels).

**Tickets d'implémentation (ordre) :**

1. Dialogue d'export unitaire (format, options de l'annexe/spec §12, nom proposé, confirmation d'écrasement, avertissement VOX).
2. `.glb` autonome via `GLTFExporter` (texture embarquée) et texture « unwrapped » définitive (résolution réglable, régions fusionnées avec l'optimisation).
3. Writer maison OBJ (`.obj`/`.mtl`/`.png`) et writer maison VOX (annexe D.2, refus > 255 couleurs de faces avant), matrices de l'annexe D.1.
4. PNG plat de la vue affichée (1×–16×, défaut 8×, sans anti-aliasing) et SVG par surface visible groupée par couleur.
5. Validation d'interopérabilité : fixtures asymétriques (marqueurs avant/arrière, haut/bas, gauche/droite distinguables) relues par parseurs et **importées réellement dans Godot, Unity, Blender et MagicaVoxel** ; toute matrice d'annexe D contredite est corrigée avant la sortie du jalon (principe « jamais miroir » inchangé).

**Dépendances :** M4 (texture), M1 (nom de projet). **Bloque :** M7.

**Critères d'acceptation :** les cinq livrables produits depuis la caisse creuse sont ouverts/importés dans les quatre outils cibles sans miroir ni permutation visible ; VOX = cubes pleins de la couleur de face avant avec perte annoncée ; PNG identique au rendu de la vue affichée ; SVG à formes de tuiles réelles.

## M6 — Import d'image

**Spec :** §8, §3 (règles de geste réutilisées), §7 (palette).

**Tickets d'implémentation (ordre) :**

1. Décodage navigateur (PNG/JPEG/WebP/GIF, première image), refus nommés (SVG, multi-fichiers, échec de décodage).
2. Dialogue d'aperçu : vue cible, échelle entière, seuil alpha (défaut 128), décalage centré et steppers, modes Remplacer/Fusionner, ligne d'information et avertissements de perte ; superposition turquoise recalculée en direct.
3. Application dans le cœur (règles du §8 : tranches 1..n, révélation, création sur vide, agrandissement ≤ 256 ou recadrage explicite), consigne globale en lecture seule, entrée en un pas d'annulation, couleurs ajoutées à la palette à l'engagement seulement.
4. Glisser-déposer zone centrale et miniatures, toujours via l'aperçu.

**Dépendances :** M2 (gestes, révélation), M1 (palette, redimensionnement). **Bloque :** M7.

**Critères d'acceptation (seam cœur + app) :** sprite 48×32 centré dans 64×64, palette enrichie sans doublon ni perte ; dépassement 128×128 dans 64×64 (agrandissement en un pas, ou recadrage) ; bords antialiasés tranchés par le seuil sans cellules fantômes ; Fusionner repeignant un mur existant sans changer sa forme ; Remplacer à profondeur 1 sur caisse générée révélant l'intérieur creusé ; annulation du dialogue sans trace, annulation de l'import restaurant dimensions et volume.

## M7 — Plancher complet, distribution et release MVP

**Spec :** §13, §14, §15, §16 (recette) ; annexes A, B (figeage), F.

**Tickets d'implémentation (ordre) :**

1. Stylet complet en Pointer Events : survol sans contact, contact de dessin, bouton latéral = suppression, extrémité gomme ; simulation `pen` pour le CI/la recette sans appareil.
2. Accessibilité complète du flux cœur : ordre de tabulation et focus (contraste, épaisseur double) vérifiés, tous les signaux du §14 en non-coloré, annonces du §14 complétées (succès/erreurs d'import, de sauvegarde et d'export, et de génération), zoom d'interface 80–200 % par pas de l'annexe A avec persistance des préférences.
3. Licence et textes : `LICENSE` Apache 2.0, `NOTICE` (dont notices tiers), README (nom réservé pour les forks, SmartScreen « Run anyway », « AS IS », support au meilleur effort via GitHub Issues, limite de taille `.ice` dense) ; les mêmes licence/notices embarquées dans les artefacts.
4. Vérifications pré-release (bloquantes, résultats consignés) : antériorité de marque « Voxice » (INPI/EUIPO/USPTO) ; limite de taille itch.io pour zip Electron ; domaine `voxice.com` (constat consigné, aucune acquisition requise au MVP).
5. Release : builds zip Windows/Linux tagués sur le commit source, checksums publiés sur **GitHub Releases** (canonique), page **itch.io** miroir en prix libre (« $0 or Donate ») avec les mêmes builds ; aucune télémétrie, aucun appel réseau au lancement — vérifié par inspection réseau.
6. **Recette bloquante** (spec §16, Windows et Linux) : cas fondateur complet **au clavier seul** (dessiner, générer, creuser de dessus, sauvegarder, rouvrir, exporter) ; pièges à focus ; contrastes états inclus ; niveaux de gris ; zoom 80/100/200 % ; mouvement réduit système ; lecteur d'écran (noms/états/annonces) ; essai de stylet réel lorsqu'un appareil est disponible, complété par la simulation, modèles essayés consignés avec la release.

**Dépendances :** M1–M6. **Bloque :** la release.

**Critères d'acceptation = la recette bloquante du ticket 6**, plus : zips des deux OS téléchargés depuis GitHub Releases et itch.io, checksums vérifiés, licence présente dans le zip, aucun appel réseau au lancement.

---

## Hors roadmap

Les sujets de l'annexe F de la spec (depth maps, génération de profondeur avancée, FBX/DAE/STL/GIF/Minecraft JSON, sélection/copier-coller entre vues, tuiles personnalisées, réimport de texture, pression stylet, signature Windows, installateurs, mises à jour automatiques, macOS/web/mobile, plugins) sont **hors MVP** : ils n'ont pas de jalon ici et se rouvriront uniquement sur retour d'usage de la release M7, comme efforts frais.
