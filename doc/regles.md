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
Le jeu se joue sur un graphe planaire non orienté.
Chaque nœud u a une couleur.
Chaque arête x = (u, v) a également une couleur R(x) (qui peut être différente de R(u) et R(v)).
Les deux joueurs prennent tour à tour possession d’une arête du graphe. (Colorons une arête en rouge lorsqu’elle est possédée par le joueur 1 et un bleu lorsqu’elle est possédée par le joueur 2.)
Un nœud ne peut pas avoir plus de deux arêtes adjacentes non-neutres.

Lorsqu’un joueur prend possession d’une arête (u, v), le joueur adverse est contraint de prendre une arête de la couleur R(u) ou de la couleur R(v), c'est-à-dire, de la couleur décrite par l’un des nœuds de la dernière arête sélectionnée.

Si un joueur ne peut pas sélectionner une arête, alors : 
- Si son score est supérieur (ou égal 🇫🇷) au score de son adversaire, alors la partie s’arrête.
- Sinon, son tour est sauté.

Les joueurs augmentent leurs scores en formant des cycles. Le joueur fermant le cycle gagne la somme de tous les nœuds du cycle. Les nœuds internes ne sont pas comptabilisés.

Lorsqu’un cycle est fermé, il est contracté et les évènements suivant arrivent : 
- Le gain du nœud devient la somme des gains des nœuds du cycle et des nœuds internes.
- La couleur du noeud est la couleur de la dernière arrête posée.
 
La victoire est donnée au joueur ayant le plus gros score. En cas d’égalité, elle est donnée au dernier joueur ayant posé une arête.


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