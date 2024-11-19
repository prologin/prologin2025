// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include <vector>

#include "arete.hh"
#include "noeud.hh"

class Carte {
    std::vector<Noeud> noeuds;
    std::vector<Arete> aretes;

public:
    Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes);
    Carte() = default;
    std::vector<Arete> get_aretes(int id);
    std::vector<Noeud> get_noeuds();
};