// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <memory>
#include <vector>


class Noeud {
    unsigned int id;
    unsigned char gain;
    std::shared_ptr<Noeud> representant;
    unsigned char couleur;

public:
    Noeud(unsigned int id, unsigned char gain, unsigned char couleur);
    Noeud(const Noeud& other) = default;
};