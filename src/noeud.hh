// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <memory>
#include <vector>


class Noeud {
    unsigned int id;
    unsigned char couleur;
    unsigned char gain;
    const Noeud* representant;

public:
    Noeud(unsigned int id, unsigned char gain, unsigned char couleur);
    Noeud(const Noeud& other) = default;

    unsigned char get_gain() const;
    unsigned char get_couleur() const;
    unsigned int get_id() const;
    unsigned int get_representant_id() const;
};