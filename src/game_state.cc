// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2015 Association Prologin <association@prologin.org>

#include "game_state.hh"

#include "noeud.hh"
#include "arete.hh"

#include <iostream>
#include <fstream>
#include <string>

GameState::GameState(const rules::Players& players)
    : rules::GameState(players)
{
    // FIXME
}


int get_slice_index(const std::string& line, int index)
{
  while (index < line.length())
  {
    if (line[index] == ' ' || line[index] == '\0' || line[index] == '\n')
        return index;
    index++;
  }  
}

GameState::GameState(const rules::Players& players, std::string& tomlfile)
    : rules::GameState(players)
{
    std::ifstream mapfile {tomlfile};

    std::vector<Noeud> noeuds;
    std::vector<Arete> aretes;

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
    

    carte = Carte(noeuds, aretes);
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}
