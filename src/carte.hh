// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include <vector>

#include "arete.hh"
#include "noeud.hh"

class Carte {
    std::vector<Noeud> noeuds;
    std::vector<std::vector<Arete>> aretes;

public:
    std::vector<Arete> get_aretes(int id);
    std::vector<Noeud> get_noeuds();
};