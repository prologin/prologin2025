// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "contraction.hh"

#include <iostream>

// Ray-casting algorithm
bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon)
{
    int crossings = 0;
    ssize_t n = polygon.size();
    auto [px, py] = p.get_coord();

    for (ssize_t i = 0; i < n; ++i)
    {
        const Noeud& a = polygon[i];
        const Noeud& b = polygon[(i + 1) % n];

        auto [ax, ay] = a.get_coord();
        auto [bx, by] = b.get_coord();

        if ((ay > py) != (by > py))
        {
            double intersectionX = ax + (py - ay) * (bx - ax) / (by - ay);

            if (intersectionX >= px)
            {
                crossings++;
            }
        }
    }
    return (crossings % 2) != 0;
}

std::vector<int> get_cycle_from_arete(int id_arete, const Carte& carte)
{
    std::vector<int> cycle;
    if (carte.get_arete(id_arete).get_proprietaire() == PERSONNE)
        return cycle;
    cycle.push_back(carte.get_arete(id_arete).get_noeuds().first.get_id());
    cycle.push_back(carte.get_arete(id_arete).get_noeuds().second.get_id());
    while (cycle[0] != cycle[cycle.size() - 1])
    {
        uint i = 0;
        for (; i < carte.get_aretes().size(); i++)
        {
            const Arete& cur_arete = carte.get_arete(i);
            if (cur_arete.get_proprietaire() == PERSONNE)
                continue;
            if (cur_arete.get_noeuds().first.get_id() == cycle[cycle.size() - 1]
                && cur_arete.get_noeuds().second.get_id() != cycle[cycle.size() - 2])
            {
                // first est le noeud commun et second n'est pas relié à first
                cycle.push_back(cur_arete.get_noeuds().second.get_id());
                break;
            }
            if (cur_arete.get_noeuds().second.get_id() == cycle[cycle.size() - 1]
                && cur_arete.get_noeuds().first.get_id() != cycle[cycle.size() - 2])
            {
                // second est le noeud commun et first n'est pas relié à first
                cycle.push_back(cur_arete.get_noeuds().first.get_id());
                break;
            }
        }
        if (i == carte.get_aretes().size())
        {
            // Il n'y a pas de cycle, on retour un cycle vide
            cycle.clear();
            return cycle;
        }
    }
    cycle.pop_back();
    return cycle;
}