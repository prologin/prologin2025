# Règles
## Vocabulaire

- Gain : valeur (positive ou négative) d’un nœud étant ajouté au score.
- Score : score d’un joueur (utilisé par stechec).
- Nœud : sommet (graphe).
  - Nœud jeu : nœud utilisé dans les règles du jeu.
  - Nœud géométrique : nœud qui apparait sur la carte. Un nœud jeu est constitué d'un ou plusieurs nœuds géométriques.
- Arête : arc (graphe) qui relie géométriquement 2 noeuds géométriques.
  - Elles peuvent appartenir à personne, appartenir à un joueur ou être inexistante (si elles font parti d'un noeud jeu (amas)).
- Cycle : cycle (graphe) qui constitue le bord d’un amas. Ce cycle utilise les nœuds jeu.
- Amas : ensemble de nœuds géométriques et d'arêtes faisant parti d'un même nœud jeu.
- Polygone : cycle (graphe) reliant des nœuds géométriques. Les polygones utilisent les nœuds géométriques.
- Contraction : opération transformant plusieurs nœuds (jeu) en un seul nœud (jeu). Ce seul nœud (jeu) est constitué de plusieurs nœuds géométriques.

Ne pas utiliser “point” qui peut être ambigüe avec “score”, “nœud” et “gain” (se référer à 2024).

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

- Ses 2 bouts sont des noeuds géométriques qui font parti de l'amas ;
- Elle est inexistante.

On remarque donc qu'il peut avoir des arêtes ayant ses 2 bouts dans un amas sans être inexistante (donc elle appartient à personne), ainsi elle est imprenable.