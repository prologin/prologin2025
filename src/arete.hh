// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include "noeud.hh"

#include "constant.hh"

class Arete {
    unsigned int id;
    std::shared_ptr<Noeud> noeud0;
    std::shared_ptr<Noeud> noeud1;
    unsigned char couleur;
    enum appartenance proprietaire;

public:
    Arete(unsigned int id, std::shared_ptr<Noeud> noeud0, std::shared_ptr<Noeud> noeud1, unsigned char couleur);
    Arete(const Arete& other) = default;
    bool capturer(int id_joueur);
};