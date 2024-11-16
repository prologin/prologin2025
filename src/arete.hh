// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include "noeud.hh"

class Arete {
    Noeud noeud0;
    Noeud noeud1;
    unsigned char couleur;
    unsigned char proprietaire;

public:
    Arete();
};