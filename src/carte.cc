#include "carte.hh"

#include <stdexcept>
#include <iostream>
#include <fstream>
#include <string>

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

Carte::Carte(std::ifstream& mapfile)
{
    //std::cout << "Carte()" << std::endl;
    std::string line {};
    std::getline(mapfile, line);
    std::getline(mapfile, line);

    std::getline(mapfile, line);

    // Add noeuds
    unsigned int id {};
    do
    {
        int index {};
        // Get couleur
        int endCouleur = get_slice_index(line, index);
        std::string couleur = line.substr(index, (endCouleur - index));

        index = endCouleur + 1;

        // Get X
        int endX = get_slice_index(line, index);
        std::string x = line.substr(index, (endX - index));

        index = endX + 1;

        // Get Y
        int endY = get_slice_index(line, index);
        std::string y = line.substr(index, (endY - index));

        index = endY + 1;

        // Get Gain
        int endGain = get_slice_index(line, index);
        std::string gain = line.substr(index, (endGain - index));

        std::pair<int, int> coord(std::stoi(x), std::stoi(y));

        Noeud noeud {id, static_cast<char>(std::stoi(gain)), coord, static_cast<unsigned char>(std::stoi(couleur))};
        noeuds.push_back(noeud);

        id++;
        std::getline(mapfile, line);
    } while (line.compare("\"\"\""));

    std::getline(mapfile, line);

    // Add aretes
    std::getline(mapfile, line);
    id = 0;
    do
    {
        int index {};
        // Get couleur
        int endCouleur = get_slice_index(line, index);
        std::string couleur = line.substr(index, (endCouleur - index));

        index = endCouleur + 1;

        // Get ID_1
        int endId1= get_slice_index(line, index);
        std::string id1 = line.substr(index, (endId1 - index));

        index = endId1 + 1;

        // Get ID_2
        int endId2 = get_slice_index(line, index);
        std::string id2 = line.substr(index, (endId2 - index));

        Arete arete {id, noeuds.at(std::stoi(id1)), noeuds.at(std::stoi(id2)), static_cast<unsigned char>(std::stoi(couleur))};
        aretes.push_back(arete);

        id++;
        std::getline(mapfile, line);
    } while (line.compare("\"\"\""));


}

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
    for (uint i = 0; i < aretes.size(); i++)
    {
        Arete& a = const_cast<Arete&>(aretes[i]);
        if (a.get_id() == id)
            return a;
    }
    throw std::out_of_range("get_arete: pas d'arête");
}

Noeud& Carte::get_noeud(unsigned int id) const
{
    for (uint i = 0; i < noeuds.size(); i++)
    {
        Noeud& n = const_cast<Noeud&>(noeuds[i]);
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

bool Carte::free_noeud(unsigned int id) const
{
    //std::cout << "free_noeud(" << id << ")" << std::endl;
    unsigned int nbr = 0;
    for (Arete a : aretes)
        {
            if (a.get_proprietaire() == JOUEUR_1 || a.get_proprietaire() == JOUEUR_2)
                nbr++;
        }
    return nbr < 2;
}

bool Carte::free_arete_exists(char couleur) const
{
    //std::cout << "free_arete_exists(" << (int)couleur << ")" << std::endl;
    for (Arete a : aretes)
    {
        if (a.get_couleur() == couleur &&
            free_noeud(a.get_noeuds().first.get_id()) &&
            free_noeud(a.get_noeuds().second.get_id()))
        {
            //std::cout << "exists" << std::endl;
            return true;
        }
    }
    return false;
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