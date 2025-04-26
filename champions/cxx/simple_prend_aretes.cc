#include "api.hh"

#include <iostream>

/// Fonction appelée au début de la partie.
void partie_init()
{
    std::cout << "INIT" << std::endl;
    // TODO
}

/// Fonction appelée à chaque tour.
void jouer_tour()
{
    std::cout << "TOUR" << std::endl;
    position p = {tour_actuel(), 0};
    debug_position(p, CAILLOU_JAUNE);
    std::vector<arete> aretes = aretes_a_jouer(info_couleur_a_jouer());
    if (aretes.size() == 0)
    {
        std::cout << "Pas d'arete" << std::endl;
        return;
    }
    erreur r = capturer_arete(aretes[0].id_arete);
    std::cout << "erreur = " << r << std::endl;
    afficher_erreur(r);
    // TODO
}

/// Fonction appelée après chaque fusion.
void post_fusion(int joueur, std::vector<int> noeuds, int arete_capturee)
{
    std::cout << "FUSION" << std::endl;
    // TODO
}

/// Fonction appelée à la fin de la partie.
void partie_fin()
{
    std::cout << "FIN" << std::endl;
    // TODO
}
