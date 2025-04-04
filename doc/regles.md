# Règles
## Vocabulaire

- Gain : valeur (positive ou négative) d’un nœud étant ajouté au score.
- Score : score d’un joueur (utilisé par stechec).
- Nœud : sommet (graphe) dans le sens géométrique. (Ancien nœud géométrique.)
- Amas : sommet (graphe) dans le sens du jeu. Un amas est constitué d'un ou plusieurs nœud(s).
- Arête : arc (graphe) qui relie géométriquement 2 nœuds géométriques.
  - Elles peuvent appartenir à personne, appartenir à un joueur ou être inexistante (si elles font parti d'un nœud jeu (amas)).
- Cycle : cycle (graphe) qui constitue le bord d’un nouvel amas. Ce cycle est constitués d'amas.
- Polygone : cycle (graphe) reliant des nœuds géométriques. Les polygones utilisent les nœuds (géométriques).
- Contraction : opération transformant plusieurs amas en un seul amas. Cet amas est constitué de plusieurs nœuds géométriques.

Ne pas utiliser “point” qui peut être ambigüe avec “score”, “nœud” et “gain” (se référer à 2024).

## Conventions

Ces conventions ont pour objectif de définir des règles pour se comprendre.

### Dessin

Arêtes :
 - Arête disponible : ligne noire ou de couleur
 - Arête prise : arête disponible entourée ou doublée
 - Arête inexistante : ligne ondulée (ou barrée)
 - Représentation de la couleur, 2 possibilités :
   - Dessiner l'arête de couleur.
   - Écrire l'information comme défini dans « Données ».
 - Données ``ID(couleur)`` :
   - ID : nombre
   - couleur : lettre ou forme (si l'arête est en noir)

Noeud :
 - Données :
   - ID : lettre au centre
   - gain : nombre en bas à gauche
   - représentant de l'amas : en bas à droite (s'il y en a un différent de lui-même (et pas obligatoire))


Amas : Patatoïde entourant tous les noeuds et toutes les arêtes.

## Théorie
TODO le r

## Précisions
### Fusions
Une fusion est une tâche complèxe puisqu'elle utilise en entrée des arêtes et des nœuds jeu et fait ses calculs via des nœuds géométriques.

#### Étapes
On fait une fusion si on a un cycle d'arêtes prises :

- On part d'un nœud géométrique d'une arête prise.
- Ensuite on forme le polygone avec un algorithme qui effectue différentes étapes dans cet ordre de priorité :
  - Si le polygone est fermé, on a terminé l'algorithme.
  - Si depuis le nœud géométrique surlequel on est peut aller sur une autre arête prise, alors on y va.
  - Sinon (on est dans un nœud jeu), on cherche le plus court chemin entre le nœud géométrique actuel et le nœud géométrique de la prochaine arête.
  - Si on arrive si bas dans l'algo, c'est qu'il y a un bogue.

### Amas (nœud jeu)
(Les amas forment une vraie difficulé.)

#### Arête d'un amas
Une arête fait parti d'un amas si :

- Ses 2 bouts sont des nœuds géométriques qui font parti de l'amas ;
- Elle est inexistante.

On remarque donc qu'il peut avoir des arêtes ayant ses 2 bouts dans un amas sans être inexistante (donc elle appartient à personne), ainsi elle est imprenable.