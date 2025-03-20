#include "carte.hh"

#include <stdexcept>
#include <iostream>
#include <fstream>
#include <string>

#include "contraction.hh"

int get_slice_index(const std::string& line, int index)
{
  while (index < line.length())
  {
    if (line[index] == ' ' || line[index] == '\0' || line[index] == '\n')
        return index;
    index++;
  }
  //TODO return what?
}

Carte::Carte(std::vector<Noeud>&& noeuds, std::vector<Arete>&& aretes)
    : noeuds(std::move(noeuds)), aretes(std::move(aretes))
{}

Carte::Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes)
    : noeuds(noeuds), aretes(aretes)
{
    //std::cout << "Carte(noeuds, aretes)" << std::endl;
}

std::vector<Arete> Carte::get_aretes() const
{
    return aretes;
}

std::vector<Noeud> Carte::get_noeuds() const
{
    return noeuds;
}

Arete& Carte::get_arete(unsigned int id) const
{
    for (uint i = 0; i < aretes.size(); i++) //TODO opti
    {
        Arete& a = const_cast<Arete&>(aretes[i]);
        if (a.get_id() == id)
            return a;
    }
    throw std::out_of_range("get_arete(id): pas d'arête");
}

Arete& Carte::get_arete(unsigned int a, unsigned int b) const
{
    for (uint i = 0; i < aretes.size(); i++) //TODO opti
    {
        Arete& ar = const_cast<Arete&>(aretes[i]);
        const std::pair<const Noeud&, const Noeud&> noeuds = ar.get_noeuds();
        if (noeuds.first.get_id() == a && noeuds.second.get_id() == b)
            return ar;
        if (noeuds.second.get_id() == a && noeuds.first.get_id() == b)
            return ar;
    }
    throw std::out_of_range("get_arete(a, b): pas d'arête");
}

Noeud& Carte::get_noeud(unsigned int id) const
{
    for (uint i = 0; i < noeuds.size(); i++) //TODO opti
    {
        Noeud& n = const_cast<Noeud&>(noeuds[i]);
        if (n.get_id() == id)
            return n;
    }
    throw std::out_of_range("get_noeud(id): pas de noeud");
}

bool Carte::arete_exists(unsigned int id) const
{
    return id < aretes.size();
}

bool Carte::noeud_exists(unsigned int id) const
{
    return id < noeuds.size();
}

bool Carte::free_noeud(unsigned int id) const
{
    unsigned int nbr = 0;
    for (Arete a : aretes)
        {
            if (a.get_proprietaire() == JOUEUR_1 || a.get_proprietaire() == JOUEUR_2)
                nbr++;
            if (nbr >= 2)
                return false;
        }
    return nbr < 2;
}


std::vector<int> Carte::free_aretes(char couleur) const
{
    std::vector<int> ars;
    for (Arete a : aretes)
    {
        if (a.get_couleur() == couleur &&
            free_noeud(a.get_noeuds().first.get_id()) &&
            free_noeud(a.get_noeuds().second.get_id()))
        {
            ars.push_back(a.get_id());
        }
    }
    return ars;
}

bool Carte::free_arete_exists(char couleur) const
{
    for (Arete a : aretes)
    {
        if (a.get_couleur() == couleur &&
            free_noeud(a.get_noeuds().first.get_id()) &&
            free_noeud(a.get_noeuds().second.get_id()))
        {
            return true;
        }
    }
    return false;
}

std::vector<int> Carte::free_aretes() const
{
    std::vector<int> ars;
    for (unsigned char c = 0 ; c < NBR_COULEUR_MAX ; c++)
    {
        std::vector<int> tmp = free_aretes(c);
        ars.insert(ars.end(), tmp.begin(), tmp.end()); // extend like
    }
    return ars;
}

bool Carte::free_arete_exists() const
{
    for (unsigned char c = 0 ; c < NBR_COULEUR_MAX ; c++)
    {
        if (free_arete_exists(c))
            return true;
    }
    return false;
}

std::vector<int> Carte::get_aretes_around_noeud(unsigned int id) const
{
    std::vector<int> ars;
    for (Arete a : aretes)
    {
        if (a.get_noeuds().first.get_id() == id ||
            a.get_noeuds().second.get_id() == id)
        {
            ars.push_back(a.get_id());
        }
    }
    return ars;
}

bool Carte::is_cycle(std::vector<int> cycle)
{
    for (unsigned int i = 0; i < cycle.size() - 1; i++)
    {
        // Cherche une arête formant un lien entre i et i + 1
        bool arete_exists = false;
        for (Arete& a: aretes)
        {
            if (a.get_noeuds().first.get_id() == cycle[i] &&
                a.get_noeuds().second.get_id() == cycle[i + 1])
            {
                arete_exists = true;
                break;
            }
            if (a.get_noeuds().first.get_id() == cycle[i + 1] &&
                a.get_noeuds().second.get_id() == cycle[i])
            {
                arete_exists = true;
                break;
            }
        }
        if (!arete_exists)
        {
            return false;
        }
    }

    // Vérifie si le premier et le dernier forment bien un cycle
    for (Arete& a: aretes)
    {
        if (a.get_noeuds().first.get_id() == cycle[0] &&
            a.get_noeuds().second.get_id() == cycle.back())
        {
            return true;
        }
        if (a.get_noeuds().first.get_id() == cycle.back() &&
            a.get_noeuds().second.get_id() == cycle[0])
        {
            return true;
        }
    }
    return false;
}

bool Carte::is_in_cycle(int n, std::vector<int> cycle)
{
    if (!is_cycle(cycle))
        return false;
    Noeud p = get_noeud(n);
    std::vector<Noeud> polygon;
    for (int noeud: cycle)
    {
        if (n == noeud)
            return true;
        polygon.push_back(get_noeud(noeud));
    }
    return is_noeud_in_polygon(p, polygon);
}