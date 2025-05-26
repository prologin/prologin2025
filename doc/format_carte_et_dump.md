# Format carte et dump
Le format de la carte et du dump est du TOML.

- La ligne ``i`` des noeud et des arêtes correspond à l'id ``i-1``.
- ``Couleur`` est un entier positif commençant à 0.
- ``X`` et ``Y`` sont des entiers relatifs.
- ``Gain`` est un entier relatif.

## Carte
```toml
[Carte]
Noeuds="""
Couleur X Y Gain
...
"""
Aretes="""
Couleur ID_1 ID_2
...
"""
```
## Dump
- ``Joueur`` est le joueur qui a joué durant ce tour (1 ou 2).
- ``Représentant`` est l'id du noeud représentant de l'amas. Si le noeud n'en fait pas parti, c'est lui-même.
- ``Propriétaire`` est 1 ou 2 (ou 0 si le l'arête n'appartient à personne et -1 si elle n'existe plus).
- ``Historique_contraction`` peut être vide.
- ``Caillou`` est un entier entre 0 et 3 inclus.
- ``Couleur_1`` et ``Couleur_2`` peuvent être égaux. Ces couleurs sont les couleurs à jouer pour le tour suivant.
- ``Bord`` est à ``1`` si l'arête est au bord d'un amas, sinon ``0``.
- ``Arete_prise`` peut être égal à ``-1`` si aucune arête n'a été prise.
```toml
[Tour_1]
[Tour_1.Carte]
Noeuds="""
Couleur X Y Gain Représentant
...
"""
Aretes="""
Couleur ID_1 ID_2 Propriétaire Bord
...
"""
Debug="""
X Y Caillou / ID_Arete Caillou
...
"""
[Tour_1.Metadonnees]
Joueur=int
Score_J1=int
Score_J2=int
Arete_prise=int
Couleur_1=int
Couleur_2=int
Historique_contraction={representant=Representant, noeuds=[ID_1, ID_2, ...]}
[Tour_2]
...
```
