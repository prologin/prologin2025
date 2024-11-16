// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2015 Association Prologin <association@prologin.org>

#include "game_state.hh"

#include "noeud.hh"
#include "arete.hh"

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
    std::stringstream buffer;
    buffer << tomlfile.rdbuf();


    // FIXME

    carte = Carte(noeuds, aretes);
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}
