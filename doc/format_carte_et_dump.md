# Format carte et dump
Le format de la carte et du dump est du TOML.

- La ligne ``i`` des noeud et des arêtes correspond à l'id ``i-1``.
- ``Couleur`` est un entier positif commençant à 0.
- ``X`` et ``Y`` sont des entiers relatifs.
- ``Gain`` est un entier relatif.

## Carte
```toml
[Carte]
Noeuds = """
Couleur X Y Gain
...
"""
Aretes = """
Couleur ID_1 ID_2
...
"""
```
## Dump
- ``Joueur`` est le joueur qui a joué durant ce tour (1 ou 2).
- ``Propriétaire`` est 1 ou 2 (ou 0 si le l'arête n'appartient à personne).
- ``Historique_contraction`` peut être vide.
- ``Caillou`` est un entier entre 0 et 3 inclus.
- ``Couleur_1`` et ``Couleur_2`` peuvent être égaux.
- ``Validité`` représente si une arrête est toujours une arête. Sinon elle fait parti d'un super-noeud. Si l'arête est valide ``1``, ``0`` sinon.
- ``Cluster`` est à ``1`` si l'arête est dans un cluster sinon ``0``.
```toml
[Tour 1]
[[Carte]]
Noeuds="""
Couleur X Y Gain Représentant
...
"""
Aretes="""
Couleur ID_1 ID_2 Propriétaire Validité Cluster
...
"""
[[Metadonnees]]
Joueur=int
Score_J1=int
Score_J2=int
Arete_prise=int
Couleur_1=int
Couleur_2=int
Debug="""
X Y Caillou / ID_Arete Caillou
...
"""
Historique_contraction={representant=Representant, noeuds=[ID_1, ID_2, ...]}
[Tour 2]
...
```