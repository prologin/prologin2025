// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "actions.hh"

#include <algorithm>

#include "constant.hh"
#include "contraction.hh"

// FIXME Place this function in arete.hh? (Less optimised if we check all the
// aretes for one neud). Can it be optimised?
bool checkNoeuds(const Noeud& node_zero,
                 const Noeud& node_one,
                 const std::vector<Arete>& aretes) {
    int count_zero = 0;
    int count_one = 0;

    for (const Arete& arete : aretes) {
        if ((arete.get_noeuds().first.get_id() == node_zero.get_id() ||
            arete.get_noeuds().second.get_id() == node_zero.get_id()) &&
            (arete.get_proprietaire() == JOUEUR_1 || arete.get_proprietaire() == JOUEUR_2)) {
            count_zero++;
            if (count_zero >= 2) {
                return false;
            }
        }

        if ((arete.get_noeuds().first.get_id() == node_one.get_id() ||
            arete.get_noeuds().second.get_id() == node_one.get_id()) &&
            (arete.get_proprietaire() == JOUEUR_1 || arete.get_proprietaire() == JOUEUR_2)) {
            count_one++;
            if (count_one >= 2) {
                return false;
            }
        }
    }

    return true;
}

int ActionCapturerArete::check(const GameState& st) const {
    if (st.arete_prise != -1)  // À déjà joué
        return A_DEJA_JOUE;
    if (!st.carte.arete_exists(id_))
        return ARETE_INVALIDE;
    const Arete& arete = st.carte.get_arete(id_);
    if (arete.get_proprietaire() != PERSONNE)
        return DEJA_CAPTURE;
    if (arete.is_part_of_cluster())
        return ARETE_INVALIDE;
    // Verify that the noeuds can have one more arete

    const Noeud& node_zero = arete.get_noeuds().first;
    const Noeud& node_one = arete.get_noeuds().second;

    // Vérifie que les deux noeuds sont dans un amas différent
    if (node_zero.get_representant_id() == node_one.get_representant_id()) {
        return NOEUD_INVALIDE;
    }

    // Verify that the noeuds can have one more arete
    const std::vector<Arete> aretes = st.carte.get_aretes();
    if (!checkNoeuds(node_zero, node_one, aretes))
        return NOEUD_INVALIDE;
    if (st.couleurs_a_jouer.first == -1 || st.couleurs_a_jouer.second == -1) {
        // On joue la couleur qu'on veut
        return OK;
    } else {
        // Il y a 1 ou 2 couleur(s) à jouer
        if (arete.get_couleur() != st.couleurs_a_jouer.first &&
            arete.get_couleur() != st.couleurs_a_jouer.second) {
            return COULEUR_INVALIDE;
        }

        if (!st.carte.free_arete_exists(st.couleurs_a_jouer.first) &&
            !st.carte.free_arete_exists(st.couleurs_a_jouer.second))
            throw std::out_of_range(
                "check: On devrait pas arriver là. Aucune arête n'est valide.");
        return OK;
    }
}

void ActionCapturerArete::apply_on(GameState* st) const {
    Arete& arete = st->carte.get_arete(id_);
    st->arete_prise = id_;
    arete.set_proprietaire(st->joueur_actuel);
    // Vérifie s'il y a besoin de faire une contraction
    const std::vector<unsigned int> cycle =
        get_cycle_from_arete(id_, st->carte);
    st->historique_actions[player_id_].push_back({player_id_, id_});
    if (cycle.empty())
        return;
    st->scores[st->joueur_actuel - 2] +=
        contract_cycle(cycle, st, st->carte.get_arete(id_).get_couleur());
}
