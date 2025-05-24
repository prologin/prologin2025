// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "contraction.hh"

#include <algorithm>
#include <iostream>
#include <unordered_set>

// Ray-casting algorithm
// polygon first and last noeud must not be the same
bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon) {
    int crossings = 0;
    ssize_t n = polygon.size();
    auto [px, py] = p.get_coord();

    for (ssize_t i = 0; i < n; ++i) {
        const Noeud& a = polygon[i];

        // it's important to check this, otherwise the result is
        // not deterministic for points on the edge of the polygon
        if (a.get_id() == p.get_id()) {
            return false;
        }

        const Noeud& b = polygon[(i + 1) % n];

        auto [ax, ay] = a.get_coord();
        auto [bx, by] = b.get_coord();

        if ((ay > py) != (by > py)) {
            double intersectionX = ax + (py - ay) * (bx - ax) / (by - ay);

            if (intersectionX >= px) {
                crossings++;
            }
        }
    }
    return (crossings % 2) != 0;
}

bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud*>& polygon)
{
    int crossings = 0;
    ssize_t n = polygon.size();
    auto [px, py] = p.get_coord();

    for (ssize_t i = 0; i < n; ++i)
    {
        const Noeud* a = polygon[i];

        // it's important to check this, otherwise the result is
        // not deterministic for points on the edge of the polygon
        if (a->get_id() == p.get_id())
        {
            return false;
        }

        const Noeud* b = polygon[(i + 1) % n];

        auto [ax, ay] = a->get_coord();
        auto [bx, by] = b->get_coord();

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

bool is_noeud_in_polygon(double px, double py, const std::vector<Noeud*>& polygon)
{
    int crossings = 0;
    ssize_t n = polygon.size();

    for (ssize_t i = 0; i < n; ++i)
    {
        const Noeud* a = polygon[i];

        const Noeud* b = polygon[(i + 1) % n];

        double ax = a->get_coord().first;
        double ay = a->get_coord().second;
        double bx = b->get_coord().first;
        double by = b->get_coord().second;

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

// return cycle with at most one node per amas!
// oui ca fonctionne, 8 avril 2025
std::vector<unsigned int> get_cycle_from_arete(unsigned int id_arete,
                                               const Carte& carte) {
    std::vector<unsigned int> cycle;
    if (carte.get_arete(id_arete).get_proprietaire() == PERSONNE)
        return cycle;

    cycle.push_back(
        carte.get_noeud(carte.get_arete(id_arete).get_noeuds().first).get_id());
    cycle.push_back(
        carte.get_noeud(carte.get_arete(id_arete).get_noeuds().second).get_id());

    while (
        carte.get_noeud(cycle[0]).get_representant_id()
        != carte.get_noeud(cycle[cycle.size() - 1]).get_representant_id()
    ) {
        unsigned int i = 0;
        const Noeud& last_noeud = carte.get_noeud(cycle[cycle.size() - 1]);
        const Noeud& last_last_noeud = carte.get_noeud(cycle[cycle.size() - 2]);
        for (; i < carte.get_aretes().size(); i++) {
            const Arete& cur_arete = carte.get_arete(i);
            if (cur_arete.get_proprietaire() == PERSONNE ||
                cur_arete.get_proprietaire() == INEXISTANT)
                continue;

            if (carte.get_noeud(cur_arete.get_noeuds().first).get_representant_id() ==
                    last_noeud.get_representant_id() &&
                carte.get_noeud(cur_arete.get_noeuds().second).get_representant_id() !=
                    last_last_noeud.get_representant_id()) {
                // first est le noeud commun et second n'est pas relié à first
                cycle.push_back(
                    carte.get_noeud(cur_arete.get_noeuds().second).get_id());
                break;
            }
            if (carte.get_noeud(cur_arete.get_noeuds().second).get_representant_id() ==
                    last_noeud.get_representant_id() &&
                carte.get_noeud(cur_arete.get_noeuds().first).get_representant_id() !=
                    last_last_noeud.get_representant_id()) {
                // second est le noeud commun et first n'est pas relié à first
                cycle.push_back(
                    carte.get_noeud(cur_arete.get_noeuds().first).get_id());
                break;
            }
        }
        if (i == carte.get_aretes().size()) {
            // Il n'y a pas de cycle, on retour un cycle vide
            cycle.clear();
            return cycle;
        }
    }
    cycle.pop_back();
    return cycle;
}

/*
 * This is a helper function that needs to find a path between depart and
 * arrivee. All nodes of the path except arrivee must have depart as its
 * representant It basically finds the node which is linked to arrivee, then
 * cuts the polygon to get a path from depart to that node.
 */
std::vector<Noeud*> find_shortest_path(GameState* st,
                                       Noeud& depart,
                                       Noeud& arrivee) {
    unsigned int arrivee_to_amas = 0;
    for (unsigned int arete_id :
         st->carte.get_aretes_around_noeud(arrivee.get_id())) {
        const Arete& arete = st->carte.get_arete(arete_id);
        if (arete.get_proprietaire() == PERSONNE) { // Logiquement, l'arête ne sera pas INEXISTANT non plus
            continue;
        }
        const Noeud& other_bout =
            st->carte.get_noeud(arete.get_noeuds().first).get_id() == arrivee.get_id()
                ? st->carte.get_noeud(arete.get_noeuds().second)
                : st->carte.get_noeud(arete.get_noeuds().first);
        if (other_bout.get_representant_id() == depart.get_representant_id()) {
            arrivee_to_amas = other_bout.get_id();
        }
    }

    std::cerr << "find_shortest_path: arrivee_to_amas = "
              << arrivee_to_amas << std::endl;
    
    if (arrivee_to_amas == depart.get_id()) {
        std::cerr << "find_shortest_path: arrivee is the same as depart"
                  << std::endl;
        // std::vector<Noeud*> ret;
        // ret.push_back(&depart);
        // ret.push_back(&arrivee);
        // return ret;
    }

    const auto polygon =
        st->carte.get_noeud(depart.get_representant_id()).get_polygon_amas();
    // display polygon
    std::cerr << "find_shortest_path: Polygon of " << depart.get_id() << " : ";
    for (const Noeud* n : polygon) {
        std::cerr << n->get_id() << " ";
    }
    std::cerr << std::endl;
    std::cerr << "find_shortest_path: looking for path from " << depart.get_id()
              << " to " << arrivee.get_id() << std::endl;

    unsigned int pos_depart = 0;
    unsigned int pos_fin = 0;

    for (unsigned int i = 0; i < polygon.size(); i++) {
        const Noeud* n = polygon[i];
        if (n->get_id() == depart.get_id()) {
            pos_depart = i;
        }
        if (n->get_id() == arrivee_to_amas) {
            pos_fin = i;
        }
    }

    std::cerr << "find_shortest_path: pos_depart = " << pos_depart
              << ", pos_fin = " << pos_fin << std::endl;
    if (pos_depart < pos_fin) {
        std::vector<Noeud*> ret(polygon.begin() + pos_depart,
                                polygon.begin() + pos_fin + 1);
        ret.push_back(&arrivee);
        return ret;
    } else {
        std::vector<Noeud*> ret(polygon.begin() + pos_depart, polygon.end());
        ret.insert(ret.end(), polygon.begin(), polygon.begin() + pos_fin + 1);
        ret.push_back(&arrivee);
        return ret;
    }
}

/*
 * This function should return a fully correct polygon, that means really the
 * outer border of the merging cycle : vector of id of noeud
 */
std::vector<Noeud*> get_polygon_from_cycle(GameState* st,
                                       const std::vector<unsigned int> raw_cycle)
{
    // Find pseudo polygon (sections from amas might not be correct in that
    // polygon, that's fixed just after)...

    // Display cycle
    // Copy cycle to avoid modifying the original
    std::cerr << "Cycle: ";
    std::vector<unsigned int> cycle;
    for (unsigned int i = 0; i < raw_cycle.size(); i++)
    {
        cycle.push_back(raw_cycle[i]);
        std::cerr << cycle[i] << " ";
    }
    std::cerr << std::endl;

    Noeud& noeud0 = st->carte.get_noeud(cycle[0]);
    Noeud& repr = st->carte.get_noeud(noeud0.get_representant_id());
    
    std::vector<Noeud*> pseudo_polygon;

    if (repr.get_polygon_amas().size() > 1) {
        std::cerr << "Putting" << noeud0.get_id() << " at the end of the cycle"
                  << std::endl;

        std::rotate(cycle.begin(), cycle.begin() + 1, cycle.end());

        std::cerr << "Cycle: ";
        for (unsigned int i = 0; i < cycle.size(); i++)
        {
            std::cerr << cycle[i] << " ";
        }
        std::cerr << std::endl;

        Noeud& noeud_start = st->carte.get_noeud(cycle[0]);
        pseudo_polygon.push_back(&noeud_start);
        std::cerr << "Adding (first) " << noeud_start.get_id() << " to pseudo_polygon"
                  << std::endl;
    }

    else {
        pseudo_polygon.push_back(&noeud0);
        std::cerr << "Adding (first) " << noeud0.get_id() << " to pseudo_polygon"
                  << std::endl;
    }

    for (unsigned int i = 1; i < cycle.size(); i++)
    {
        std::cerr << "Looking at index " << i << " : " << cycle[i] << std::endl;

        Noeud* last = pseudo_polygon.back();
        Noeud& noeud = st->carte.get_noeud(cycle[i]);
        Noeud& repr = st->carte.get_noeud(noeud.get_representant_id());
        Noeud& last_repr = st->carte.get_noeud(last->get_representant_id());

        if (repr.get_polygon_amas().size() == 1 && last_repr.get_polygon_amas().size() == 1)
        {  // Current and last one was a single node, so the path between it and the
            // next one is simple
            pseudo_polygon.push_back(&noeud);
            std::cerr << "Adding " << noeud.get_id() << " to pseudo_polygon"
                      << std::endl;
        } else if (last_repr.get_polygon_amas().size() == 1)
        {  // Last one was a single node, current is in an amas, so we need to find
            // a path between both
            std::vector<Noeud*> middle = find_shortest_path(st, noeud, *last);
            std::reverse(middle.begin(), middle.end());
            pseudo_polygon.insert(pseudo_polygon.end(), middle.begin() + 1,
                                  middle.end());
            // Display each id of middle
            std::cerr << "Adding path from " << noeud.get_id() << " to "
                      << last->get_id() << " to pseudo_polygon: ";
            for (size_t i = 1; i < middle.size(); ++i) {
                const Noeud* n = middle[i];
                std::cerr << n->get_id() << " ";
            }
            std::cerr << std::endl;
        }
        else
        {  // Last one was a bout of an amas, so we need to find a path
            // in the amas from the last one to the next one (amas + 1)
            std::vector<Noeud*> middle = find_shortest_path(st, *last, noeud);

            pseudo_polygon.insert(pseudo_polygon.end(), middle.begin() + 1,
                                  middle.end());
            // Display each id of middle
            std::cerr << "Adding path from " << last->get_id() << " to " << noeud.get_id() << " to pseudo_polygon: ";
            for (size_t i = 1; i < middle.size(); ++i) {
                const Noeud* n = middle[i];
                std::cerr << n->get_id() << " ";
            }
            std::cerr << std::endl;
        }
    }

    // Display temporary pseudo polygon
    std::cerr << "Temporary pseudo polygon: ";
    for (const Noeud* n : pseudo_polygon)
    {
        std::cerr << n->get_id() << " ";
    }
    std::cerr << std::endl;

    // ... it's fixed here, for each amas choose between the 2 possibilities
    Noeud* beginning = nullptr;
    unsigned int beginning_i = 0;
    for (unsigned int i = 0; i < pseudo_polygon.size(); i++)
    {
        Noeud* n = pseudo_polygon[i];
        const Noeud& repr = st->carte.get_noeud(n->get_representant_id());


        std::cerr << "Looking at node " << n->get_id() << " with repr "
                  << repr.get_id() << std::endl;
        if (repr.get_polygon_amas().size() == 1)
        {
            std::cerr << "Node " << n->get_id() << " is a single node, skipping"
                      << std::endl;
            continue;
        }
        else if (beginning == nullptr) {
            std::cerr << "Node " << n->get_id() << " is the first node of an amas"
                      << std::endl;
            beginning_i = i;
            beginning = n;
        }
        else if (i + 1 >= pseudo_polygon.size() ||
                   pseudo_polygon[i + 1]->get_representant_id() != n->get_representant_id())
        {
            std::cerr << "Node " << n->get_id() << " is the last node of an amas"
                      << std::endl;
            // Choose path between beginning and n
            unsigned int bout_min = std::min(beginning->get_id(), n->get_id());
            unsigned int bout_max = std::max(beginning->get_id(), n->get_id());
            
            std::cerr << "Need to choose correct path...";
            std::cerr << " between " << beginning->get_id() << " and "
                        << n->get_id() << std::endl;

            const auto& amas = repr.get_polygon_amas();

            std::cerr << "amas: ";
            for (const Noeud* n : amas) {
                std::cerr << n->get_id() << " ";
            }
            std::cerr << std::endl;

            std::cerr << "bout_min: " << bout_min << ", bout_max: " << bout_max
                      << std::endl;

            auto it_min = amas.end();
            auto it_max = amas.end();

            for (auto it = amas.begin(); it != amas.end(); ++it) {
                if ((*it)->get_id() == bout_min) {
                    it_min = it;
                }
                if ((*it)->get_id() == bout_max) {
                    it_max = it;
                }
            }

            if (it_min == amas.end() || it_max == amas.end()) {
                std::cerr << "Error: Noeud not found in polygon_amas"
                          << std::endl;
                // return pseudo_polygon; // Return the original pseudo_polygon
                // in case of error
            }

            if (it_min > it_max) {
                std::swap(it_min, it_max);
            }

            std::vector<Noeud*> path1(it_min, it_max + 1);
            std::vector<Noeud*> path2(it_max, amas.end());
            path2.insert(path2.end(), amas.begin(), it_min + 1);

            if (path1[0]->get_id() == beginning->get_id()) {
                std::reverse(path2.begin(), path2.end());
            } else {
                std::reverse(path1.begin(), path1.end());
            }

            // Choose the path that will form a correct polygon (ie first
            // element of path1 is included in polygon formed wiht path2 or vice
            // versa)
            std::vector<Noeud*> polygon1 = pseudo_polygon;
            polygon1.erase(polygon1.begin() + beginning_i,
                           polygon1.begin() + i + 1);
            polygon1.insert(polygon1.begin() + beginning_i, path1.begin(),
                            path1.end());

            // Display path1 and path2
            std::cerr << "Path1: ";
            for (const Noeud* n : path1) {
                std::cerr << n->get_id() << " ";
            }
            std::cerr << std::endl;
            std::cerr << "Path2: ";
            for (const Noeud* n : path2) {
                std::cerr << n->get_id() << " ";
            }
            std::cerr << std::endl;
            if (is_noeud_in_polygon(*path2[1], polygon1)) {
                std::cerr << "Choosing path1" << std::endl;
                pseudo_polygon = polygon1;
            } else {
                std::cerr << "Choosing path2" << std::endl;
                pseudo_polygon.erase(pseudo_polygon.begin() + beginning_i,
                                     pseudo_polygon.begin() + i + 1);
                pseudo_polygon.insert(pseudo_polygon.begin() + beginning_i,
                                      path2.begin(), path2.end());
            }

            beginning = nullptr;
        }
    }

    // pseudo_polygon.pop_back();

    // Print the pseudo polygon
    std::cerr << "Resulting pseudo polygon: ";
    for (const Noeud* n : pseudo_polygon) {
        std::cerr << n->get_id() << " ";
    }
    std::cerr << std::endl;

    return pseudo_polygon;
}

// FIXME Opti this function.
int contract_cycle(const std::vector<unsigned int> cycle,
                   GameState* st,
                   unsigned char couleur) {
    int score_gagnee = 0;
    int gain_nouveau_noeud = 0;

    st->contraction.tour = st->tour;
    st->contraction.joueur_fusion = st->get_joueur_actuel();
    st->contraction.repr = -1;
    st->contraction.noeuds_fusion.clear();
    st->contraction.aretes_fusion.clear();

    // NOTE: Avant, on rendait les arêtes (bords) contractées inexistantes
    // maintenant c'est plus bas, une fois qu'on a le polygone

    // Calcul du score et du gain, sans doublon en cas d'amas (au bord)
    for (const int node_id : cycle)
    {
        const Noeud& noeud = st->carte.get_noeud(node_id);
        score_gagnee += st->carte.get_noeud(noeud.get_representant_id()).get_gain();
        gain_nouveau_noeud += st->carte.get_noeud(noeud.get_representant_id()).get_gain();
    }

    std::vector<Noeud*> polygon = get_polygon_from_cycle(st, cycle);

    // Récupérer tous les noeuds (internes) concernés par cette contraction
    std::unordered_set<unsigned int> noeuds_concernes;
    for (const Noeud& n : st->carte.get_noeuds())
    {
        if (is_noeud_in_polygon(n, polygon))
        {
            if (n.get_representant_id() == n.get_id())
            {
                gain_nouveau_noeud += n.get_gain();
            }
            noeuds_concernes.emplace(n.get_id());
        }
    }

    // Ajouter les noeuds du polygone (bords dont noeuds déjà contractés) aux
    // noeuds concernés
    for (const Noeud* noeud_p : polygon)
    {
        st->contraction.noeuds_fusion.push_back(noeud_p->get_id());
        noeuds_concernes.emplace(noeud_p->get_id());
    }

    // Rendre les arêtes (bords) contractées inexistantes
    for (unsigned int i = 1; i < polygon.size(); i++) {
        auto& arete = st->carte.get_arete(polygon[i - 1]->get_id(), polygon[i]->get_id());
        arete.set_proprietaire(INEXISTANT);
    }
    auto& arete = st->carte.get_arete(polygon[0]->get_id(), polygon[polygon.size() - 1]->get_id());
    arete.set_proprietaire(INEXISTANT);

    // Rendre les arêtes (internes) contractées inexistantes
    for (Arete& arete : st->carte.get_aretes())
    {
        Noeud noeud_a = st->carte.get_noeud(arete.get_noeuds().first);
        Noeud noeud_b = st->carte.get_noeud(arete.get_noeuds().second);
        double x = ((double) noeud_a.get_coord().first + (double) noeud_b.get_coord().first) / 2.;
        double y = ((double) noeud_a.get_coord().second + (double) noeud_b.get_coord().second) / 2.;
        if (noeuds_concernes.find(noeud_a.get_id()) != noeuds_concernes.end() &&
            noeuds_concernes.find(noeud_b.get_id()) != noeuds_concernes.end() &&
            is_noeud_in_polygon(x, y, polygon))
        {
            st->carte.get_arete(arete.get_id()).set_proprietaire(INEXISTANT);  // get_arete in order to get a
                                                                               // reference and edit it
        }
    }

    const unsigned int rep_id = *std::min_element(
        noeuds_concernes.begin(),
        noeuds_concernes.end());  // Choisir le premier noeud comme représentant
    // Contracter les noeuds sur le representant
    st->contraction.repr = rep_id;
    auto& noeud = st->carte.get_noeud(rep_id);
    noeud.set_gain(gain_nouveau_noeud);
    noeud.set_couleur(st->carte.get_arete(st->historique_actions.back().arete_id).get_couleur());
    noeud.set_polygon_amas(polygon);
    for (unsigned int n : noeuds_concernes)
    {
        st->carte.get_noeud(n).set_representant(rep_id);
    }

    return score_gagnee;
}
