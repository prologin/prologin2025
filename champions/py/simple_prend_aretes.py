from api import *


# Fonction appelée au début de la partie.
def partie_init():
    print("INIT")
    # TODO
    pass


# Fonction appelée à chaque tour.
def jouer_tour():
    print("TOUR")
    print ("Tour n =", tour_actuel())
    aretes = aretes_a_jouer(info_couleur_a_jouer())
    if len(aretes) == 0:
        print("Pas d'arretes")
        return
    erreur = capturer_arete(aretes[0].id_arete)
    print(erreur)
    

# Fonction appelée après chaque fusion.
def post_fusion(joueur, noeuds, arete_capturee):
    print("FUSION")
    # TODO
    pass


# Fonction appelée à la fin de la partie.
def partie_fin():
    print("FIN")
    # TODO
    pass
