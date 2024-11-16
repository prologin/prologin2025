#include "carte.hh"

Carte(std::vector<Noeud> noeuds, std::vector<Arete> aretes)
    : noeuds(noeuds), aretes(aretes)
{}

std::vector<Noeud> Carte::get_noeuds()
{
    return noeuds;
}