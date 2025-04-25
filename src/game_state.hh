// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <array>
#include <filesystem>
#include <string>
#include <vector>

#include <rules/game-state.hh>
#include <rules/player.hh>

#include "carte.hh"

struct Debug {
    int x;
    int y;
    unsigned int id_arete;
    caillou_debug couleur;
    bool is_pos;
};

struct Contraction {
    std::vector<int> noeuds; // Garder int (et non pas unsigned) pour suivre le code généré de rules.hh
    int representant;
};

class GameState final : public rules::GameState {
   public:
    int tour = -1;  // Conseil du wiki
    bool init;
    Carte carte;
    enum appartenance joueur_actuel =
        JOUEUR_1;  // TODO tester avec des champions qu'ils ont chacun le « bon
                   // joueur » au début et à la fin du jeu.
    std::pair<char, char> couleurs_a_jouer = {
        -1, -1};  // -1 signifie qu'on joue la couleur qu'on veut
    int arete_prise = -1;
    Contraction contraction; //TODO vérifier que c'est bien initialisé
    std::vector<Debug> historique_debugs;
    std::array<std::vector<action_hist>, 2> historique_actions;
    std::vector<int> scores = {0, 0};
    std::array<int, 2> sauts;

    GameState(const rules::Players& players);
    GameState(const rules::Players& players, const std::string& tomlfile);
    GameState(const rules::Players& players,
              const std::filesystem::path& tomlfile);
    GameState(const GameState& st) = default;
    ~GameState() override = default;

    GameState* copy() const override;

    void debug_arete(unsigned int id, caillou_debug caillou);
    void debug_pos(position pos, caillou_debug caillou);

    unsigned char get_joueur_actuel() const;

    [[nodiscard]] bool est_termine() const;
    void tour_suivant();
    void debute_tour(int joueur);
    bool annuler();
    void sync_score();

    void dump(std::ostream& dumposs) const;

    bool post_fusion() const;

   private:
    void dump_noeuds(std::ostream& os) const;
    void dump_aretes(std::ostream& os) const;
    void dump_carte(std::ostream& dumposs) const;
    void dump_debug(std::ostream& dumposs) const;
    void dump_contraction(std::ostream& dumposs) const;
};
