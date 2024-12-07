// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once


#include <fstream>
#include <rules/game-state.hh>
#include <rules/player.hh>
#include <vector>
#include <string>

#include "carte.hh"

struct DebugArete
{
    unsigned int id_arete;
    caillou_debug couleur;
};

struct DebugPos
{
    int x;
    int y;
    caillou_debug couleur;
};

union DebugUnion
{
    DebugArete debug_arete;
    DebugPos debug_pos;
};

struct Debug
{
    DebugUnion donnee;
    bool is_pos;
};

class GameState final : public rules::GameState
{
public:
    int tour = -1;
    Carte carte;
    enum appartenance joueur_actuel = PERSONNE;
    std::pair<char, char> couleurs_a_jouer = {-1, -1}; // -1 signifie qu'on joue la couleur qu'on veut

    GameState(const rules::Players& players);
    GameState(const rules::Players& players, std::string& tomlfile);
    GameState(const GameState& st) = default;
    ~GameState() override = default;

    GameState* copy() const override;

    bool annuler();

    [[nodiscard]] void dump(std::ostringstream& dumposs) const;
private:
    std::vector<Debug> historique;

    void dump_noeuds(std::ostringstream& os) const;
    void dump_aretes(std::ostringstream& os) const;
    void dump_carte(std::ostringstream& dumposs) const;
    void dump_debug(std::ostringstream& dumposs) const;
};
