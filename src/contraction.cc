// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "contraction.hh"

#include <algorithm>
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

// return nodes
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

// FIXME Opti this function.
unsigned int contract_cycle(const std::vector<int> cycle, GameState* st)
{
    unsigned int score_gagnee = 0;
    int gain_nouveau_noeud = 0;
    // Transforme cycle with noeud
    std::vector<Noeud> polygon;
    for (const int node_id : cycle)
    {
        const Noeud& noeud = st->carte.get_noeud(node_id);
        score_gagnee += noeud.get_gain();
        std::cout << "Noeud_id " << node_id << std::endl;
        polygon.push_back(noeud);
    }

    // Récupérer tous les noeuds concernés par cette contraction
    std::vector<std::shared_ptr<Noeud>> noeuds_concernes;
    for (const Noeud& n : st->carte.get_noeuds())
    {
        if (is_noeud_in_polygon(n, polygon))
        {
            std::cout << "Noeud " << n.get_id() << std::endl;
            gain_nouveau_noeud += n.get_gain();
            std::shared_ptr<Noeud> noeud = std::make_shared<Noeud>(n); // moyen sûr, peut-être faire une nouvelle méthode de la carte pour récupérer directement le vecteur de pointeurs partagés
            noeuds_concernes.push_back(noeud);
        }
    }

    for (const Noeud& noeud_p : polygon)
    {
        bool dedans = false;
        for (std::shared_ptr<Noeud> noeud_c : noeuds_concernes)
        {
            if (noeud_c->get_id() == noeud_p.get_id())
            {
                dedans = true;
                break;
            }
        }
        if (!dedans)
        {
            std::shared_ptr<Noeud> noeud = std::make_shared<Noeud>(noeud_p); // moyen sûr, peut-être faire une nouvelle méthode de la carte pour récupérer directement le vecteur de pointeurs partagés
            noeuds_concernes.push_back(noeud);
        }
    }

    if (noeuds_concernes.empty()) // TODO Ca peut etre vide ?
    {
        return 0;
    }

    std::sort(noeuds_concernes.begin(), noeuds_concernes.end(), [](const std::shared_ptr<Noeud>& a, const std::shared_ptr<Noeud>& b) {
        return a->get_id() < b->get_id();
    });
    // Contracter les noeuds sur le representant
    std::shared_ptr<Noeud>& representant = noeuds_concernes.front(); // Choisir le premier noeud comme représentant
    representant->set_gain(gain_nouveau_noeud);
    representant->set_gain(-1000);
    representant->set_couleur(st->carte.get_arete(st->historique_actions.back().arete_id).get_couleur());
    for (std::shared_ptr<Noeud>& noeud : noeuds_concernes)
    {
        std::cout << representant->get_id() << std::endl;
        noeud->set_representant(representant);

        noeud->set_gain(-1000);
        std::cout << "<" << std::endl;
        std::cout << noeuds_concernes[0]->get_gain() << std::endl;
        std::cout << noeuds_concernes[1]->get_gain() << std::endl;
        std::cout << noeuds_concernes[2]->get_gain() << std::endl;
        std::cout << noeuds_concernes[3]->get_gain() << std::endl;
        std::cout << ">" << std::endl;
        std::cout << "<" << std::endl;
        std::cout << st->carte.get_noeud(2).get_gain() << std::endl;
        std::cout << st->carte.get_noeud(4).get_gain() << std::endl;
        std::cout << st->carte.get_noeud(5).get_gain() << std::endl;
        std::cout << st->carte.get_noeud(10).get_gain() << std::endl;
        std::cout << ">" << std::endl;

        std::cout << noeud->get_id() << " " << noeud->get_representant_id() << std::endl;
    }
    return score_gagnee;
}