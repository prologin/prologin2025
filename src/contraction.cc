// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "contraction.hh"

#include <algorithm>
#include <iostream>
#include <unordered_set>

// Ray-casting algorithm
// polygon first and last noeud must not be the same
bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon)
{
    int crossings = 0;
    ssize_t n = polygon.size();
    auto [px, py] = p.get_coord();

    for (ssize_t i = 0; i < n; ++i)
        {
            const Noeud& a = polygon[i];

            // it's important to check this, otherwise the result is
            // not deterministic for points on the edge of the polygon
            if (a.get_id() == p.get_id())
                {
                    return false;
                }

            const Noeud& b = polygon[(i + 1) % n];

            auto [ax, ay] = a.get_coord();
            auto [bx, by] = b.get_coord();

            if ((ay > py) != (by > py))
                {
                    double intersectionX =
                    ax + (py - ay) * (bx - ax) / (by - ay);

                    if (intersectionX >= px)
                        {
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
                    double intersectionX =
                    ax + (py - ay) * (bx - ax) / (by - ay);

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
                                               const Carte& carte)
{
    std::vector<unsigned int> cycle;
    if (carte.get_arete(id_arete).get_proprietaire() == PERSONNE)
        return cycle;

    cycle.push_back(
    carte.get_arete(id_arete).get_noeuds().first.get_representant_id());
    cycle.push_back(
    carte.get_arete(id_arete).get_noeuds().second.get_representant_id());

    while (cycle[0] != cycle[cycle.size() - 1])
        {
            unsigned int i = 0;
            for (; i < carte.get_aretes().size(); i++)
                {
                    const Arete& cur_arete = carte.get_arete(i);
                    if (cur_arete.get_proprietaire() == PERSONNE
                        || cur_arete.get_proprietaire() == INEXISTANT)
                        continue;

                    if (cur_arete.get_noeuds().first.get_representant_id()
                        == cycle[cycle.size() - 1]
                        && cur_arete.get_noeuds().second.get_representant_id()
                        != cycle[cycle.size() - 2])
                        {
                            // first est le noeud commun et second n'est pas relié à first
                            cycle.push_back(cur_arete.get_noeuds()
                                            .second.get_representant_id());
                            break;
                        }
                    if (cur_arete.get_noeuds().second.get_representant_id()
                        == cycle[cycle.size() - 1]
                        && cur_arete.get_noeuds().first.get_representant_id()
                        != cycle[cycle.size() - 2])
                        {
                            // second est le noeud commun et first n'est pas relié à first
                            cycle.push_back(
                            cur_arete.get_noeuds().first.get_representant_id());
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

/*
 * This is a helper function that needs to find a path between depart and
 * arrivee. All nodes of the path except arrivee must have depart as its
 * representant It basically finds the node which is linked to arrivee, then
 * cuts the polygon to get a path from depart to that node.
 */
std::vector<Noeud*>
find_shortest_path(GameState* st, Noeud& depart, Noeud& arrivee)
{
    unsigned int arrivee_to_amas = 0;
    for (unsigned int arete_id :
         st->carte.get_aretes_around_noeud(arrivee.get_id()))
        {
            const Arete& arete = st->carte.get_arete(arete_id);
            const Noeud& other_bout =
            arete.get_noeuds().first.get_id() == arrivee.get_id()
            ? arete.get_noeuds().second
            : arete.get_noeuds().first;
            if (other_bout.get_representant_id()
                == depart.get_representant_id())
                {
                    arrivee_to_amas = other_bout.get_id();
                }
        }

    const auto polygon =
    st->carte.get_noeud(depart.get_representant_id()).get_polygon_amas();
    unsigned int pos_depart = 0;
    unsigned int pos_fin = 0;

    for (unsigned int i = 0; i < polygon.size(); i++)
        {
            const Noeud* n = polygon[i];
            if (n->get_id() == depart.get_id())
                {
                    pos_depart = i;
                }
            else if (n->get_id() == arrivee_to_amas)
                {
                    pos_fin = i;
                }
        }

    if (pos_depart < pos_fin)
        {
            std::vector<Noeud*> ret(polygon.begin() + pos_depart,
                                    polygon.begin() + pos_fin + 1);
            ret.push_back(&arrivee);
            return ret;
        }
    else
        {
            std::vector<Noeud*> ret(polygon.begin() + pos_depart,
                                    polygon.end());
            ret.insert(ret.end(), polygon.begin(),
                       polygon.begin() + pos_fin + 1);
            ret.push_back(&arrivee);
            return ret;
        }
}

/*
 * This function should return a fully correct polygon, that means really the
 * outer border of the merging cycle : vector of id of noeud
 */
std::vector<Noeud*>
get_polygon_from_cycle(GameState* st, const std::vector<unsigned int> cycle)
{
    // Find pseudo polygon (sections from amas might not be correct in that
    // polygon, that's fixed just after)...
    Noeud& noeud0 = st->carte.get_noeud(cycle[0]);

    std::vector<Noeud*> pseudo_polygon;
    pseudo_polygon.push_back(&noeud0);

    for (unsigned int i = 1; i < cycle.size(); i++)
        {
            Noeud* last = pseudo_polygon.back();
            Noeud& noeud = st->carte.get_noeud(cycle[i]);

            if (last->get_polygon_amas().size() == 1)
                { // Last one was a single node, so the path between it and the
                    // next one is simple
                    pseudo_polygon.push_back(&noeud);
                }
            else
                { // Last one was a bout of an amas, so we need to find a path
                    // in the amas from the last one to the next one (amas + 1)
                    std::vector<Noeud*> middle =
                    find_shortest_path(st, *last, noeud);
                    pseudo_polygon.insert(pseudo_polygon.end(), middle.begin(),
                                          middle.end());
                }
        }

    // ... it's fixed here, for each amas choose between the 2 possibilities
    Noeud* beginning = nullptr;
    unsigned int beginning_i = 0;
    for (unsigned int i = 0; i < pseudo_polygon.size(); i++)
        {
            Noeud* n = pseudo_polygon[i];
            const Noeud& repr = st->carte.get_noeud(n->get_representant_id());

            if (repr.get_polygon_amas().size() == 1)
                {
                    continue;
                }
            else if (beginning == nullptr)
                {
                    beginning_i = i;
                    beginning = n;
                }
            else if (i + 1 < pseudo_polygon.size()
                     && pseudo_polygon[i + 1]->get_representant_id()
                     != n->get_representant_id())
                {
                    // Choose path between beginning and n
                    unsigned int bout_min =
                    std::min(beginning->get_id(), n->get_id());
                    unsigned int bout_max =
                    std::max(beginning->get_id(), n->get_id());

                    const auto& amas = repr.get_polygon_amas();

                    auto it_min = amas.end();
                    auto it_max = amas.end();

                    for (auto it = amas.begin(); it != amas.end(); ++it)
                        {
                            if ((*it)->get_id() == bout_min)
                                {
                                    it_min = it;
                                }
                            else if ((*it)->get_id() == bout_max)
                                {
                                    it_max = it;
                                }
                        }

                    if (it_min == amas.end() || it_max == amas.end())
                        {
                            std::cerr
                            << "Error: Noeud not found in polygon_amas"
                            << std::endl;
                            // return pseudo_polygon; // Return the original pseudo_polygon in case of error
                        }

                    if (it_min > it_max)
                        {
                            std::swap(it_min, it_max);
                        }

                    std::vector<Noeud*> path1(it_min, it_max + 1);
                    std::vector<Noeud*> path2(it_max, amas.end());
                    path2.insert(path2.end(), amas.begin(), it_min + 1);

                    if (path1[0]->get_id() == beginning->get_id())
                        {
                            std::reverse(path2.begin(), path2.end());
                        }
                    else
                        {
                            std::reverse(path1.begin(), path1.end());
                        }

                    // Choose the path that will form a correct polygon (ie first element of path1 is included in polygon formed wiht path2 or vice versa)
                    std::vector<Noeud*> polygon1 = pseudo_polygon;
                    polygon1.erase(polygon1.begin() + beginning_i,
                                   polygon1.begin() + i + 1);
                    polygon1.insert(polygon1.begin() + beginning_i,
                                    path1.begin(), path1.end());

                    if (is_noeud_in_polygon(*path2.front(), polygon1))
                        {
                            pseudo_polygon = polygon1;
                        }
                    else
                        {
                            pseudo_polygon.erase(
                            pseudo_polygon.begin() + beginning_i,
                            pseudo_polygon.begin() + i + 1);
                            pseudo_polygon.insert(pseudo_polygon.begin()
                                                  + beginning_i,
                                                  path2.begin(), path2.end());
                        }

                    beginning = nullptr;
                }
        }

    return pseudo_polygon;
}

// FIXME Opti this function.
int contract_cycle(const std::vector<unsigned int> cycle,
                   GameState* st,
                   unsigned char couleur)
{
    int score_gagnee = 0;
    int gain_nouveau_noeud = 0;

    // Modifie les valeurs des arêtes (au bord) qui sont contractées
    for (unsigned int i = 1; i < cycle.size(); i++)
        {
            auto& arete = st->carte.get_arete(cycle[i - 1], cycle[i]);
            arete.set_proprietaire(INEXISTANT);
        }
    auto& arete = st->carte.get_arete(cycle[0], cycle[cycle.size() - 1]);
    arete.set_proprietaire(INEXISTANT);

    // Calcul du score et du gain, sans doublon en cas d'amas (au bord)
    for (const int node_id : cycle)
        {
            const Noeud& noeud = st->carte.get_noeud(node_id);

            if (noeud.get_representant_id() == noeud.get_id())
                {
                    score_gagnee += noeud.get_gain();
                    gain_nouveau_noeud += noeud.get_gain();
                }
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

            // Ajouter les noeuds du polygone (bords dont noeuds déjà contractés) aux noeuds concernés
            for (const Noeud* noeud_p : polygon)
                {
                    noeuds_concernes.emplace(noeud_p->get_id());
                }

            // Rendre les arêtes (internes) contractées inexistantes
            for (Arete& arete : st->carte.get_aretes())
                {
                    const auto [noeud_a, noeud_b] = arete.get_noeuds();
                    int x =
                    (noeud_a.get_coord().first + noeud_b.get_coord().first) / 2;
                    int y =
                    (noeud_a.get_coord().second + noeud_b.get_coord().second)
                    / 2;
                    if (noeuds_concernes.find(noeud_a.get_id())
                        != noeuds_concernes.end()
                        && noeuds_concernes.find(noeud_b.get_id())
                        != noeuds_concernes.end()
                        && is_noeud_in_polygon(
                        Noeud(-1, -1, std::make_pair(x, y), -1), polygon))
                        {
                            st->carte.get_arete(arete.get_id())
                            .set_proprietaire(
                            INEXISTANT); // get_arete in order to get a reference and edit it
                        }
                }

            const unsigned int rep_id = *std::min_element(
            noeuds_concernes.begin(),
            noeuds_concernes
            .end()); // Choisir le premier noeud comme représentant
            // Contracter les noeuds sur le representant
            auto& noeud = st->carte.get_noeud(rep_id);
            noeud.set_gain(gain_nouveau_noeud);
            noeud.set_couleur(
            st->carte
            .get_arete(
            st->historique_actions[st->get_joueur_actuel()].back().arete_id)
            .get_couleur());
            for (unsigned int n : noeuds_concernes)
                {
                    st->carte.get_noeud(n).set_representant(rep_id);
                }

            return score_gagnee;
        }
