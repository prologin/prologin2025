// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <iostream>
#include <memory>
#include <vector>


class Noeud {
    unsigned int id;
    unsigned char couleur;
    char gain;
    std::shared_ptr<Noeud> representant;
    std::pair<int, int> coord; // X Y

public:
    Noeud(unsigned int id, char gain, std::pair<int, int> coord, unsigned char couleur);
    Noeud(const Noeud& other) = default;

    char get_gain() const;
    unsigned char get_couleur() const;
    std::pair<int, int> get_coord() const;
    unsigned int get_id() const; // Signature cohérente avec les arêtes
    unsigned int get_representant_id() const;
    bool is_part_of_cluster() const;
};