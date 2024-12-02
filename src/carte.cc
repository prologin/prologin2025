#include "carte.hh"

#include <stdexcept>

Carte::Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes)
    : noeuds(noeuds), aretes(aretes)
{}

std::vector<Arete> Carte::get_aretes() const
{
    return aretes;
}

std::vector<Noeud> Carte::get_noeuds() const
{
    return noeuds;
}

const Arete& Carte::get_arete(unsigned int id) const
{
    for (const Arete& a : aretes)
    {
        if (a.get_id() == id)
            return a;
    }
    throw std::out_of_range("get_arete: pas d'arête");
}

const Noeud& Carte::get_noeud(unsigned int id) const
{
    for (const Noeud& n : noeuds)
    {
        if (n.get_id() == id)
            return n;
    }
    throw std::out_of_range("get_noeud: pas de noeud");
}

bool Carte::arete_exists(unsigned int id) const
{
    return id < aretes.size();
}

bool Carte::noeud_exists(unsigned int id) const
{
    return id < noeuds.size();
}