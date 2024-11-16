#include "arete.hh"

Arete::Arete(Noeud noeud0, Noeud noeud1, unsigned char couleur)
    : noeud0(noeud0), noeud1(noeud1), couleur(couleur)
{}

bool Arete::capturer(int id_joueur)
{
    if (couleur != 0)
        return false;

    if (id_joueur < 1 || id_joueur > 2)
        return false;

    proprietaire = id_joueur;
    return true;
}