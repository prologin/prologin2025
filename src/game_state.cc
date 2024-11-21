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

GameState::GameState(const rules::Players& players, std::ifstream& tomlfile)
    : rules::GameState(players)
{
    std::vector<Noeud> noeuds;
    std::vector<Arete> aretes;
    is_tomlfile_valid(tomlfile);


    // FIXME

    carte = Carte(noeuds, aretes);
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}
