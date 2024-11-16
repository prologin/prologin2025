// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <rules/game-state.hh>
#include <rules/player.hh>
#include <vector>


class GameState final : public rules::GameState
{
public:
    int tour = -1;
    Carte carte;
    std::vector<Joueur> joueur;

    GameState(const rules::Players& players);
    GameState(const rules::Players& players, std::ifstream& tomlfile);
    GameState(const GameState& st) = default;
    ~GameState() override = default;

    GameState* copy() const override;

    bool annuler();
};
