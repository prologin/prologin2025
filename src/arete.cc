#include "arete.hh"

Arete::Arete(unsigned int id, std::shared_ptr<Noeud> noeud0, std::shared_ptr<Noeud> noeud1, unsigned char couleur)
    : id(id), noeud0(noeud0), noeud1(noeud1), couleur(couleur)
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