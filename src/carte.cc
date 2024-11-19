#include "carte.hh"

Carte::Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes)
    : noeuds(noeuds), aretes(aretes)
{}

std::vector<Noeud> Carte::get_noeuds()
{
    return noeuds;
}