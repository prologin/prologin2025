// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include "carte.hh"
#include "game_state.hh"

bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon);
std::vector<unsigned int> get_cycle_from_arete(unsigned int id_arete,
                                               const Carte& carte);
int contract_cycle(const std::vector<unsigned int> &cycle,
                   GameState* st,
                   unsigned char couleur);

bool check_possible_contraction(unsigned int id_arete, const Carte& carte);