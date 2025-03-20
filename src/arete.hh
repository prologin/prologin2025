// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include "noeud.hh"

#include "constant.hh"

class Arete {
    unsigned int id;
    const Noeud& noeud0;
    const Noeud& noeud1;
    unsigned char couleur;
    enum appartenance proprietaire;

   public:
    Arete(unsigned int id,
          const Noeud& noeud0,
          const Noeud& noeud1,
          unsigned char couleur);
    Arete(const Arete& other) = default;

    bool capturer(enum appartenance id_joueur);

    unsigned char get_couleur() const;
    bool set_couleur(unsigned char);
    unsigned int get_id() const;
    bool set_proprietaire(enum appartenance p);
    enum appartenance get_proprietaire() const;
    const std::pair<const Noeud&, const Noeud&> get_noeuds() const;
    bool is_part_of_cluster() const;
};