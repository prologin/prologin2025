// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <iostream>
#include <memory>
#include <vector>

class Noeud
{
    unsigned int id;
    unsigned char couleur;
    int gain;
    unsigned int representant;
    std::pair<int, int> coord; // X Y

    /* Polygone de l'amas
    Par convention, un noeud seul est son propre polygone. */
    std::vector<Noeud*> polygon_amas;

  public:
    Noeud(unsigned int id,
          char gain,
          std::pair<int, int> coord,
          unsigned char couleur);
    Noeud(const Noeud& other) = default;
    Noeud(Noeud&& other) = default;

    int get_gain() const;
    bool set_gain(int g);
    unsigned char get_couleur() const;
    bool set_couleur(unsigned char c);
    std::pair<int, int> get_coord() const;
    unsigned int get_id() const; // Signature cohérente avec les arêtes
    unsigned int get_representant_id() const;
    void set_representant(unsigned int rep);
    bool is_part_of_cluster() const;
    // Renvoie le polygone de l'amas de ce noeud, valable uniquement sur les représentants
    std::vector<Noeud*> get_polygon_amas() const;
    // Fonction pour modifier le polygone de l'amas (d'un représentant)
    void set_polygon_amas(std::vector<Noeud*> polygon);
};
