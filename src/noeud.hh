// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <iostream>
#include <memory>
#include <unordered_set>

class Noeud
{
    unsigned int id;
    unsigned char couleur;
    int gain;
    unsigned int representant;
    std::pair<int, int> coord; // X Y

    /* Arêtes d'un amas utilisées pour calculer le polygone.
    Par convention, un noeud seul n'a pas d'arêtes. */
    std::unordered_set<unsigned int> aretes_amas;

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
    // Renvoie les arêtes de l'amas de ce noeud, valable uniquement sur les représentants
    std::unordered_set<unsigned int> get_aretes_amas() const;
    // Fonction pour modifier les arêtes de l'amas (d'un représentant)
    void set_aretes_amas(std::unordered_set<unsigned int> aretes);
    // Fonction pour ajouter un ensemble d'arêtes à un amas
    void add_aretes_amas(std::unordered_set<unsigned int> aretes);
};
