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

GameState::GameState(const rules::Players& players, std::string& tomlfile)
    : rules::GameState(players)
{
    std::ifstream mapfile {tomlfile};

    carte = Carte(mapfile);
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}
