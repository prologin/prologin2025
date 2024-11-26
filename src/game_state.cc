// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2015 Association Prologin <association@prologin.org>

#include "game_state.hh"

#include "noeud.hh"
#include "arete.hh"

#include <iostream>
#include <fstream>
#include <string>
#include <algorithm>

bool BothAreSpaces(char lhs, char rhs)
{
    return (lhs == rhs) && (isspace(lhs));
}

void sanitize_string(std::string& line)
{
    // Remove leading spaces
    size_t first_character = line.find_first_not_of(" \t");
    if (first_character > 0) {
        line.erase(0, first_character);
    }

    // Remove trailling spaces
    size_t last_character = line.find_last_not_of(" \t");
    if (last_character < (line.length() - 1))
    {
        line.erase(last_character + 1, line.length() - last_character - 1);
    }

    // Replace tabs by whitespaces
    auto tabs = line.find('\t');
    while (tabs != std::string::npos)
    {
        line.replace(tabs, 1, " ");
        tabs = line.find('\t');
    }

    auto new_end = std::unique(line.begin(), line.end(), BothAreSpaces);
    line.erase(new_end, line.end());  
}

bool is_tomlfile_valid(std::ifstream& tomlfile)
{
    // Reading tomlfile
    if (tomlfile.is_open())
    {
        tomlfile.clear();
        tomlfile.seekg (0);
        std::string line {};

        // Read [Carte]
        std::getline(tomlfile, line);
        sanitize_string(line);
        if (line.compare("[Carte]") != 0) {
            return false;
        }

        while (tomlfile)
        {
            std::getline(tomlfile, line);
            sanitize_string(line);
            std::cout << line << std::endl;
        }
    }

    return true;
}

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

GameState::GameState(const rules::Players& players, std::ifstream& tomlfile)
    : rules::GameState(players)
{
    std::vector<Noeud> noeuds;
    std::vector<Arete> aretes;

    std::string line {};
    std::getline(tomlfile, line);
    std::getline(tomlfile, line);

    std::getline(tomlfile, line);
    // Add noeuds
    int id {0};
    do
    {
        int index {0};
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
        Noeud noeud {id, std::stoi(gain), coord, std::stoi(couleur)};
        noeuds.push_back(noeud);

        id++;
        std::getline(tomlfile, line);
    } while (line.compare("\"\"\""));
    
    std::getline(tomlfile, line);

    // Add aretes
    std::getline(tomlfile, line);
    id = 0;
    do
    {
        int index {0};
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

        Arete arete {id, noeuds.at(std::stoi(id1)), noeuds.at(std::stoi(id2)), std::stoi(couleur)};
        aretes.push_back(arete);

        id++;
        std::getline(tomlfile, line);
    } while (line.compare("\"\"\""));
    

    carte = Carte(noeuds, aretes);
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}
