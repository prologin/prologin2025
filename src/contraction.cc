// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "contraction.hh"

#include <algorithm>
#include <iostream>
#include <unordered_set>
#include <cmath>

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

        if (ay < by) {
            std::swap(ax, bx);
            std::swap(ay, by);
        }

        if ((ay > py) && (by <= py)) {
            double intersectionX = static_cast<double>(ax) + (static_cast<double>(py) - static_cast<double>(ay)) * (static_cast<double>(bx) - static_cast<double>(ax)) / (static_cast<double>(by) - static_cast<double>(ay));

            if (intersectionX >= static_cast<double>(px)) {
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

        if (ay < by) {
            std::swap(ax, bx);
            std::swap(ay, by);
        }

        if ((ay > py) && (by <= py)) {
            double intersectionX = static_cast<double>(ax) + (static_cast<double>(py) - static_cast<double>(ay)) * (static_cast<double>(bx) - static_cast<double>(ax)) / (static_cast<double>(by) - static_cast<double>(ay));

            if (intersectionX >= static_cast<double>(px))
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

        if (ay < by) {
            std::swap(ax, bx);
            std::swap(ay, by);
        }

        if ((ay > py) && (by <= py)) {
            double intersectionX = static_cast<double>(ax) + (static_cast<double>(py) - static_cast<double>(ay)) * (static_cast<double>(bx) - static_cast<double>(ax)) / (static_cast<double>(by) - static_cast<double>(ay));

            if (intersectionX >= static_cast<double>(px))
            {
                crossings++;
            }
        }
    }
    return (crossings % 2) != 0;
}

bool check_possible_contraction(unsigned int id_arete, const Carte& carte) {
    std::vector<unsigned int> cycle;
    if (carte.get_arete(id_arete).get_proprietaire() == PERSONNE)
        return false;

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
            if (cur_arete.get_proprietaire() == PERSONNE
                || cur_arete.get_proprietaire() == INEXISTANT)
                continue;

            if (
                carte.get_noeud(cur_arete.get_noeuds().first).get_representant_id() == last_noeud.get_representant_id()
                && carte.get_noeud(cur_arete.get_noeuds().second).get_representant_id() != last_last_noeud.get_representant_id()
            ) {
            // first est le noeud commun et second n'est pas relié à first
                cycle.push_back(
                carte.get_noeud(cur_arete.get_noeuds().second).get_id());
                break;
            }
            if (
                carte.get_noeud(cur_arete.get_noeuds().second).get_representant_id() == last_noeud.get_representant_id()
                && carte.get_noeud(cur_arete.get_noeuds().first).get_representant_id() != last_last_noeud.get_representant_id()
            ) {
                // second est le noeud commun et first n'est pas relié à first
                cycle.push_back(
                carte.get_noeud(cur_arete.get_noeuds().first).get_id());
                break;
            }
        }
        if (i == carte.get_aretes().size()) {
            // Il n'y a pas de cycle, on retour un cycle vide
            cycle.clear();
            return false;
        }
    }

    return true;
}

const std::vector<unsigned int> get_aretes_around_noeud(unsigned int id_noeud, const Carte& carte) {
    std::vector<unsigned int> aretes;
    DEBUG("get_aretes_around_noeud(%u)", id_noeud);
    for (const Arete& arete : carte.get_aretes()) {
        if (arete.get_proprietaire() == PERSONNE)
            continue;

        const Noeud& noeud1 = carte.get_noeud(arete.get_noeuds().first);
        const Noeud& noeud2 = carte.get_noeud(arete.get_noeuds().second);
        if (noeud1.get_representant_id() == noeud2.get_representant_id()
        && !carte.is_bord(arete.get_id())) {
            continue; // Skip inner vertices
        }

        if (arete.get_noeuds().first == id_noeud ||
            arete.get_noeuds().second == id_noeud) {
            aretes.push_back(arete.get_id());
            DEBUG("- %u", arete.get_id());
        }
    }

    return aretes;
}

struct Point {
    double x, y;
};

double orientedAngle(const Point& a, const Point& b, const Point& c) {
    // B is the common point between the two vectors

    // Vector ba
    double bax = a.x - b.x;
    double bay = a.y - b.y;

    // Vector bc
    double bcx = c.x - b.x;
    double bcy = c.y - b.y;

    // Compute angle between vectors using atan2
    double angle = std::atan2(bcy, bcx) - std::atan2(bay, bax);

    // Normalize to [0, 2*pi)
    if (angle < 0) angle += 2 * M_PI;

    return angle;
}

std::vector<unsigned int> get_cycle_from_noeuds(
    unsigned int noeud0,
    unsigned int noeud1,
    unsigned id_arete,
    const Carte& carte
) {
    std::vector<unsigned int> cycle;

    cycle.push_back(noeud0);
    cycle.push_back(noeud1);

    unsigned int current_arete = id_arete;
    while (true) {
        std::vector<unsigned int> aretes_around =
            get_aretes_around_noeud(cycle[cycle.size() - 1], carte);
        
        unsigned int selected = -1;
        for (auto id: aretes_around) {
            if (current_arete == id) {
                DEBUG("get_cycle_from_noeuds: Found current edge %u, not selecting", id);
                continue; // Skip the current edge
            }
            else {
                selected = id;
                break;
            }
        }

        if (selected == -1) {
            // No cycle, we can return an empty vector
            DEBUG("get_cycle_from_noeuds: No cycle found, returning empty vector.");
            cycle.clear();
            return cycle;
        }
        
        struct Point last_last_point = {
            static_cast<double>(carte.get_noeud(cycle[cycle.size() - 2]).get_coord().first),
            static_cast<double>(carte.get_noeud(cycle[cycle.size() - 2]).get_coord().second)
        };
        struct Point last_point = {
            static_cast<double>(carte.get_noeud(cycle[cycle.size() - 1]).get_coord().first),
            static_cast<double>(carte.get_noeud(cycle[cycle.size() - 1]).get_coord().second)
        };

        const Arete& arete = carte.get_arete(selected);
        struct Point point1 = {
            static_cast<double>(carte.get_noeud(arete.get_noeuds().first).get_coord().first),
            static_cast<double>(carte.get_noeud(arete.get_noeuds().first).get_coord().second)
        };
        struct Point point2 = {
            static_cast<double>(carte.get_noeud(arete.get_noeuds().second).get_coord().first),
            static_cast<double>(carte.get_noeud(arete.get_noeuds().second).get_coord().second)
        };
        struct Point current_point = (point1.x == last_point.x && point1.y == last_point.y) ? point2 : point1;
        

        // On cherche l'arête qui a le plus petit angle avec la dernière arête
        double current_angle = orientedAngle(last_last_point, last_point, current_point);
        for (auto id: aretes_around) {
            if (id == current_arete) {
                continue; // Skip the current vertex
            }
            const Arete& arete = carte.get_arete(id);
            point1 = {
                static_cast<double>(carte.get_noeud(arete.get_noeuds().first).get_coord().first),
                static_cast<double>(carte.get_noeud(arete.get_noeuds().first).get_coord().second)
            };
            point2 = {
                static_cast<double>(carte.get_noeud(arete.get_noeuds().second).get_coord().first),
                static_cast<double>(carte.get_noeud(arete.get_noeuds().second).get_coord().second)
            };

            current_point = (point1.x == last_point.x && point1.y == last_point.y) ? point2 : point1;
            double angle = orientedAngle(last_last_point, last_point, current_point);
            if (angle < current_angle) {
                current_angle = angle;
                selected = id;
            }
        }

        if (selected == id_arete) {
            // We have reached the starting edge, we can stop
            DEBUG("get_cycle_from_noeuds: Reached starting edge, stopping.");
            break;
        }

        const Arete& selected_arete = carte.get_arete(selected);
        unsigned int next_node_id;
        if (selected_arete.get_noeuds().first == cycle[cycle.size() - 1]) {
            next_node_id = selected_arete.get_noeuds().second;
        } else {
            next_node_id = selected_arete.get_noeuds().first;
        }
        cycle.push_back(next_node_id);
        current_arete = selected;
    }

    cycle.pop_back();
    return cycle;
}

double compute_cycle_area(const std::vector<unsigned int>& cycle, const Carte& carte) {
    double area = 0.0;
    ssize_t n = cycle.size();
    
    for (ssize_t i = 0; i < n; ++i) {
        const Noeud& a = carte.get_noeud(cycle[i]);
        const Noeud& b = carte.get_noeud(cycle[(i + 1) % n]);
        
        area += (a.get_coord().first * b.get_coord().second) -
                (b.get_coord().first * a.get_coord().second);
    }
    
    return std::abs(area) / 2.0;
}

// Refonte par Gurvan la veille de la finale
std::vector<unsigned int> get_cycle_from_arete(unsigned int id_arete,
                                               const Carte& carte) {
    unsigned int noeud0 = carte.get_arete(id_arete).get_noeuds().first;
    unsigned int noeud1 = carte.get_arete(id_arete).get_noeuds().second;
    
    std::vector<unsigned int> cycle1 = get_cycle_from_noeuds(
        noeud0, noeud1, id_arete, carte);
    std::vector<unsigned int> cycle2 = get_cycle_from_noeuds(
        noeud1, noeud0, id_arete, carte);

    // Display both cycles for debugging
    DEBUG("Cycle 1: ");
    for (unsigned int node : cycle1) {
        DEBUG("- %u", node);
    }
    DEBUG("Cycle 2: ");
    for (unsigned int node : cycle2) {
        DEBUG("- %u", node);
    }

    double area1 = compute_cycle_area(cycle1, carte);
    double area2 = compute_cycle_area(cycle2, carte);
    DEBUG("Area 1: %f, Area 2: %f", area1, area2);

    if (area1 > area2) {
        DEBUG("Returning cycle 1");
        return cycle1;
    } else {
        DEBUG("Returning cycle 2");
        return cycle2;
    }
}



// FIXME Opti this function.
int contract_cycle(const std::vector<unsigned int>& cycle,
                   GameState* st,
                   unsigned char couleur) {
    // cycle is the result of a call to get_cycle_from_arete
    int score_gagnee = 0;
    int gain_nouveau_noeud = 0;

    st->contraction.tour = st->tour;
    st->contraction.joueur_fusion = st->get_joueur_actuel();
    st->contraction.repr = -1;
    st->contraction.noeuds_fusion.clear();
    st->contraction.aretes_fusion.clear();

    // Création du polygone de l'amas et calcul du score de l'extérieur
    std::vector<Noeud*> polygon;
    polygon.reserve(cycle.size());
    std::unordered_set<unsigned int> representants_concernes;
    for (const unsigned int node_id : cycle)
    {
        Noeud& noeud = st->carte.get_noeud(node_id);
        polygon.push_back(&noeud);

        const Noeud& repr = st->carte.get_noeud(noeud.get_representant_id());
        if (representants_concernes.find(repr.get_id()) == representants_concernes.end())
        {
            representants_concernes.emplace(repr.get_id());
            score_gagnee += repr.get_gain();
            gain_nouveau_noeud += repr.get_gain();
        }
    }

    // Récupérer tous les noeuds (internes) concernés par cette contraction : NEW OK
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
    // noeuds concernés et remplissage de la contraction pour le front (et l'historique) : NEW OK
    for (const Noeud* noeud_p : polygon)
    {
        st->contraction.noeuds_fusion.push_back(noeud_p->get_id());
        noeuds_concernes.emplace(noeud_p->get_id());
    }

    // Rendre les arêtes (bords) contractées inexistantes : NEW OK
    for (unsigned int i = 1; i < polygon.size(); i++) {
        auto& arete = st->carte.get_arete(polygon[i - 1]->get_id(), polygon[i]->get_id());
        arete.set_proprietaire(INEXISTANT);
        st->contraction.aretes_fusion.push_back(arete.get_id());
    }
    auto& arete = st->carte.get_arete(polygon[0]->get_id(), polygon[polygon.size() - 1]->get_id());
    arete.set_proprietaire(INEXISTANT);

    // Rendre les arêtes (internes) contractées inexistantes
    for (const Arete& arete : st->carte.get_aretes())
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
    noeud.set_polygon_amas(cycle);
    for (unsigned int n : noeuds_concernes)
    {
        st->carte.get_noeud(n).set_representant(rep_id);
    }

    return score_gagnee;
}
