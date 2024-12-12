// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "actions.hh"

#include "constant.hh"


// FIXME Place this function in arete.hh? (Less optimised if we check all the aretes for one neud). Can it be optimised?
bool checkNoeuds(const Noeud& node_zero, const Noeud& node_one, const std::vector<Arete>& aretes)
{
    int count_zero = 0;
    int count_one = 0;

    for (const Arete& arete : aretes) {
        if (arete.get_noeuds().first.get_id() == node_zero.get_id() || arete.get_noeuds().second.get_id() == node_zero.get_id()) {
            count_zero++;
            if (count_zero >= 2) {
                return false;
            }
        }
        
        if (arete.get_noeuds().first.get_id() == node_one.get_id() || arete.get_noeuds().second.get_id() == node_one.get_id()) {
            count_one++;
            if (count_one >= 2) {
                return false;
            }
        }
    }

    return true;
}


int ActionCapturerArete::check(const GameState& st) const
{
    if (st.a_joue) // À déjà joué
        return A_DEJA_JOUE;
    if (!st.carte.arete_exists(id_))
        return ARETE_INVALIDE;
    const Arete& arete = st.carte.get_arete(id_);
    if (arete.get_proprietaire() != PERSONNE)
        return DEJA_CAPTURE;
    if (arete.is_part_of_cluster())
        return ARETE_INVALIDE;
    //TODO verify that no edges have been played in this round
    if (st.couleurs_a_jouer.first == -1 || st.couleurs_a_jouer.second == -1)
    {
        // On joue la couleur qu'on veut
        return OK;
    }
    else
    {
        // Il y a 1 ou 2 couleur(s) à jouer
        if (arete.get_couleur() != st.couleurs_a_jouer.first &&
            arete.get_couleur() != st.couleurs_a_jouer.second)
        {
            return COULEUR_INVALIDE;
        }
    }
    // Verify that the noeuds can have one more arete
    const Noeud& node_zero = arete.get_noeuds().first;
    const Noeud& node_one = arete.get_noeuds().second;
    const std::vector<Arete> aretes = st.carte.get_aretes();
    if (!checkNoeuds(node_zero, node_one, aretes))
        return NOEUD_INVALIDE;
    
    //TODO verify that there is a free arete that has a correct color (probably in gamedata)
    return OK;
}

// FIXME Opti this function. Put this in contraction.** file.
void contract_cycle(const std::vector<int> cycle, GameState* st) {
    // Transforme cycle with noeud
    std::vector<Noeud> polygon;
    for (const int& node_id : cycle) {
        const Noeud& noeud = st->carte.get_noeud(node_id);
        polygon.push_back(noeud);
    }

    // Récupérer tous les noeuds concernés par cette contraction
    std::vector<Noeud> noeuds_concernes;
    for (const Noeud& noeud : st->carte.get_noeuds()) {
        if (is_noeud_in_polygon(noeud, polygon)) {
            noeuds_concernes.push_back(noeud);
        }
    }
    if (noeuds_concernes.empty()) {
        return;
    }
   
    // Contracter les noeuds sur le representant
    Noeud representant = noeuds_concernes.front(); // Choisir un nœud comme représentant
    for (Noeud& noeud : noeuds_concernes) {
        // TODO Update representant (pointer)
        // TODO Update gains (addition)
    }
}

void ActionCapturerArete::apply_on(GameState* st) const
{
    Arete& arete = st->carte.get_arete(id_);
    arete.set_proprietaire(st->joueur_actuel);
    // Vérifie s'il y a besoin de faire une contraction
    const std::vector<int> cycle = get_cycle_from_arete(id_, st->carte);
    if (cycle.empty())
        return;
    // Faire le contraction
    contract_cycle(cycle, st);
}
