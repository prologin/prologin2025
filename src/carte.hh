// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <vector>

#include "arete.hh"
#include "noeud.hh"

class Carte {
    std::vector<Noeud> noeuds;
    std::vector<Arete> aretes;

<<<<<<< HEAD
  public:
=======
   public:
>>>>>>> f639704 (style(back): format everything)
    Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes);
    Carte(std::vector<Noeud>&& noeuds, std::vector<Arete>&& aretes);
    Carte() = default;

    [[nodiscard]] std::vector<Arete> get_aretes() const;
    [[nodiscard]] bool arete_exists(unsigned int id) const;

    [[nodiscard]] const Arete& get_arete(unsigned int id) const;
    Arete& get_arete(unsigned int id);

    [[nodiscard]] const Arete& get_arete(unsigned int a, unsigned int b) const;
    Arete& get_arete(unsigned int a, unsigned int b);

    [[nodiscard]] std::vector<Noeud> get_noeuds() const;
    [[nodiscard]] bool noeud_exists(unsigned int id) const;

    [[nodiscard]] const Noeud& get_noeud(unsigned int id) const;
    Noeud& get_noeud(unsigned int id);

    [[nodiscard]] std::vector<int> free_aretes(unsigned char couleur) const;
    [[nodiscard]] bool free_arete_exists(unsigned char couleur) const;
    [[nodiscard]] std::vector<int> free_aretes() const;

    [[nodiscard]] bool free_arete_exists() const;
    [[nodiscard]] bool free_noeud(unsigned int id) const;

    [[nodiscard]] std::vector<unsigned int> get_aretes_around_noeud(
        unsigned int id) const;

    bool is_cycle(std::vector<int> cycle);
    bool is_in_cycle(int n, std::vector<int> cycle);
};
