#! /usr/bin/env python3

from sys import stdin, stderr
from tomllib import load as toml_chargement
from typing import List


NBR_MIN_NOEUDS = 3
NBR_MAX_NOEUDS = 150
Y_MIN = -100
Y_MAX = 100
X_MIN = -100
X_MAX = 100
GAIN_MIN = -100
GAIN_MAX = 100
NBR_COULEUR_MIN = 1
NBR_COULEUR_MAX = 10


def lire_noeuds(noeuds):
    i = 0
    couleurs = set()
    coordonnees = []
    for ligne in noeuds.split("\n"):
        noeud = ligne.split(" ")
        if len(noeud) == 1 and len(noeud[0]) == 0:
            continue
        if len(noeud) != 4:
            raise ValueError(f"Le noeud n°{i} n'a pas 4 paramètres.")
        for e in noeud:
            if e[0] in ("+", "-"):
                e = e[1:]
            if not e.isdigit():
                raise ValueError(f"La valeur {e} du noeud n°{i} n'est pas un entier.")
        couleur, x, y, gain = int(noeud[0]), int(noeud[1]), int(noeud[2]), int(noeud[3])

        # Couleur
        if couleur < 0:
            raise ValueError(f"La couleur du noeud n°{i} doit être positif.")
        if couleur >= NBR_COULEUR_MAX:
            raise ValueError(f"La couleur du noeud n°{i} doit être strictement inférieure à {NBR_COULEUR_MAX}.")
        couleurs.add(couleur)

        # X, Y
        if x > X_MAX or x < X_MIN:
            raise ValueError(f"La coordonnée x du noeud n°{i} doit être dans l'interval [{X_MIN}, {X_MAX}].")
        if y > Y_MAX or y < Y_MIN:
            raise ValueError(f"La coordonnée y du noeud n°{i} doit être dans l'interval [{Y_MIN}, {Y_MAX}].")
        coordonnees.append((x, y))

        # Gain
        if gain > GAIN_MAX or gain < GAIN_MIN:
            raise ValueError(f"Le gain du noeud n°{i} doit être dans l'interval [{GAIN_MIN}, {GAIN_MAX}].")
        
        i += 1
    
    # Nombre de noeuds
    if i > NBR_MAX_NOEUDS or i < NBR_MIN_NOEUDS:
        raise ValueError(f"Le nombre de noeuds doivent être dans l'interval [{NBR_MIN_NOEUDS, NBR_MAX_NOEUDS}].")
    
    # Continguiété des couleurs
    for i in range(len(couleurs)):
        if i not in couleurs:
            raise ValueError(f"Les couleurs doivent être contiguës")
    
    # Coordonnees non superposé
    for i in range(len(coordonnees)):
        for j in range(i + 1, len(coordonnees)):
            if coordonnees[i] == coordonnees[j]:
                raise ValueError(f"Les noeuds {i} et {j} ont les mêmes coordonnées.")
    return coordonnees 


def lire_aretes(aretes, nbr_noeuds):
    i = 0
    couleurs = set()
    for ligne in aretes.split("\n"):
        arete = ligne.split(" ")
        if len(arete) == 1 and len(arete[0]) == 0:
            continue
        if len(arete) != 3:
            raise ValueError(f"L'arete n°{i} n'a pas 3 paramètres.")
        for e in arete:
            if e[0] in ("+", "-"):
                e = e[1:]
            if not e.isdigit():
                raise ValueError(f"La valeur {e} de l'arête n°{i} n'est pas un entier.")
        couleur, id1, id2 = int(arete[0]), int(arete[1]), int(arete[2])

        # Couleur
        if couleur < 0:
            raise ValueError(f"La couleur de l'arête n°{i} doit être positif.")
        if couleur >= NBR_COULEUR_MAX:
            raise ValueError(f"La couleur de l'arête n°{i} doit être strictement inférieure à {NBR_COULEUR_MAX}.")
        couleurs.add(couleur)

        # IDs
        if id1 < 0 or id2 < 0 or id1 >= nbr_noeuds or id2 >= nbr_noeuds:
            raise ValueError(f"Un des noeuds de l'arête n°{i} n'existe pas.")
        if id1 == id2:
            raise ValueError(f"L'arête n°{i} relie deux fois le même noeud.")
        
        i += 1

    # Continguiété des couleurs
    for i in range(len(couleurs)):
        if i not in couleurs:
            raise ValueError(f"Les couleurs doivent être contiguës")


def valide_carte(carte):
    if "Carte" not in carte:
        raise ValueError(f"\"[Carte]\" n'est pas trouvé.")
    cles = {"Noeuds", "Aretes"}
    for cle in carte["Carte"]:
        if cle not in cles:
            raise ValueError(f"La table {cle} n'est pas reconnue.")
    coords = lire_noeuds(carte["Carte"]["Noeuds"])
    lire_aretes(carte["Carte"]["Aretes"], len(coords))
    # TODO verifier que les arêtes ne se superposent pas


if __name__ == "__main__":
    try:
        stdin_binary = stdin.buffer
        toml = toml_chargement(stdin_binary)
        valide_carte(toml)
    except Exception as e:
        print(f"Erreur : {e}", file=stderr)
        exit(1)