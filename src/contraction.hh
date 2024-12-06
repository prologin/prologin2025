// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include "carte.hh"

bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon);
std::vector<int> get_cycle_from_arete(int id_arete, const Carte& carte);