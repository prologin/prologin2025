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
            // not determinate for points on the edge of the polygon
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
* This is a helper function that needs to find a path between depart and arrivee.
* All nodes of the path except arrivee must have depart as its representant
*/
std::vector<Noeud>
find_shortest_path(GameState* st, const Noeud& depart, const Noeud& arrivee)
{
    // TODO
}

/*
* This function should return a fully correct polygon, that means really the outer border of the merging
* cycle : vector of id of noeud
*/
std::vector<Noeud> get_polygon_from_cycle(GameState* st,
                                          const std::vector<unsigned int> cycle)
{
    // Find pseudo polygon (sections from amas might not be correct in that polygon, that's fixed just after)...
    Arete& start = st->carte.get_arete(cycle[0], cycle[1]);

    Noeud& noeud0 = st->carte.get_noeud(cycle[0]);
    Noeud& noeud1 = st->carte.get_noeud(cycle[1]);

    std::vector<Noeud> pseudo_polygon;
    pseudo_polygon.push_back(noeud0);
    pseudo_polygon.push_back(noeud1);

    for (unsigned int i = 2; i < cycle.size(); i++)
        {
            Noeud& last = pseudo_polygon.back();
            Noeud& noeud = st->carte.get_noeud(cycle[i]);

            if (last.get_polygon_amas().size() == 1)
                {
                    pseudo_polygon.push_back(noeud);
                }
            else
                {
                    std::vector<Noeud> middle =
                    find_shortest_path(st, last, noeud);
                    pseudo_polygon.insert(pseudo_polygon.end(), middle.begin(),
                                          middle.end());
                }
        }

    // ... it's fixed here, for each amas choose between the 2 possibilities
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

    std::vector<Noeud> polygon = get_polygon_from_cycle(st, cycle);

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

    // Ajouter les noeuds du polygone (bords dont noeuds déjà contractés) aux noeuds concernés
    for (const Noeud& noeud_p : polygon)
        {
            noeuds_concernes.emplace(noeud_p.get_id());
        }

    // Rendre les arêtes (internes) contractées inexistantes
    for (Arete& arete : st->carte.get_aretes())
        {
            const auto [noeud_a, noeud_b] = arete.get_noeuds();
            int x = (noeud_a.get_coord().first + noeud_b.get_coord().first) / 2;
            int y =
            (noeud_a.get_coord().second + noeud_b.get_coord().second) / 2;
            if (noeuds_concernes.find(noeud_a.get_id())
                != noeuds_concernes.end()
                && noeuds_concernes.find(noeud_b.get_id())
                != noeuds_concernes.end()
                && is_noeud_in_polygon(Noeud(-1, -1, std::make_pair(x, y), -1),
                                       polygon))
                {
                    st->carte.get_arete(arete.get_id())
                    .set_proprietaire(
                    INEXISTANT); // get_arete in order to get a reference and edit it
                }
        }

    const unsigned int rep_id = *std::min_element(
    noeuds_concernes.begin(),
    noeuds_concernes.end()); // Choisir le premier noeud comme représentant
    // Contracter les noeuds sur le representant
    auto& noeud = st->carte.get_noeud(rep_id);
    noeud.set_gain(gain_nouveau_noeud);
    noeud.set_couleur(
    st->carte
    .get_arete(st->historique_actions[st->get_joueur_actuel()].back().arete_id)
    .get_couleur());
    for (unsigned int n : noeuds_concernes)
        {
            st->carte.get_noeud(n).set_representant(rep_id);
        }

    return score_gagnee;
}
