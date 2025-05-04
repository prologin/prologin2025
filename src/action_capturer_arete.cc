// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "actions.hh"

#include <algorithm>

#include "constant.hh"
#include "contraction.hh"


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

    const Noeud& node_zero = arete.get_noeuds().first;
    const Noeud& node_one = arete.get_noeuds().second;

    const Noeud& repr_zero = st.carte.get_noeud(node_zero.get_representant_id());
    const Noeud& repr_one = st.carte.get_noeud(node_one.get_representant_id());

    // Vérifie que les deux noeuds sont dans un amas différent
    if (node_zero.get_representant_id() == node_one.get_representant_id()) {
        return ARETE_INVALIDE;
    }

    // On vérifie que les deux noeuds n'ont pas déjà 2 voisins
    if (repr_zero.get_voisins_amas()[0] != nullptr &&
        repr_zero.get_voisins_amas()[1] != nullptr) {
            std::cerr << repr_zero.get_voisins_amas()[0] << " "
                      << repr_zero.get_voisins_amas()[1] << std::endl;
        return ARETE_INVALIDE;
    }

    if (repr_one.get_voisins_amas()[0] != nullptr &&
        repr_one.get_voisins_amas()[1] != nullptr) {
        return ARETE_INVALIDE;
    }

    // Check if the two amas are already connected
    if (repr_zero.is_noeud_voisin(&repr_one)) {
        return ARETE_INVALIDE;
    }
    if (repr_one.is_noeud_voisin(&repr_zero)) {
        return ARETE_INVALIDE;
    }

    if (st.couleurs_a_jouer.first == -1 || st.couleurs_a_jouer.second == -1) {
        // On joue la couleur qu'on veut
        return OK;
    } else {
        // Il y a 1 ou 2 couleur(s) à jouer
        if (arete.get_couleur() != st.couleurs_a_jouer.first &&
            arete.get_couleur() != st.couleurs_a_jouer.second) {
            return COULEUR_INVALIDE;
        }

        // Gurvan : Je pense que ceci ne sert effectivement à rien :eyes:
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

    // Si y'a pas de contraction à faire, on sort
    if (cycle.empty()) {
        Noeud& repr_zero =
            st->carte.get_noeud(arete.get_noeuds().first.get_representant_id());
        Noeud& repr_one =
            st->carte.get_noeud(arete.get_noeuds().second.get_representant_id());

        // On met à jour les voisins des amas
        repr_zero.add_voisins_amas(&repr_one);
        repr_one.add_voisins_amas(&repr_zero);

        return;
    }

    arete.set_proprietaire(INEXISTANT);

    // Sinon, on fait la contraction
    st->scores[st->joueur_actuel - 2] +=
        contract_cycle(cycle, st, st->carte.get_arete(id_).get_couleur());

    Noeud& repr_zero =
        st->carte.get_noeud(arete.get_noeuds().first.get_representant_id());
    Noeud& repr_one =
        st->carte.get_noeud(arete.get_noeuds().second.get_representant_id());

    // On reset les voisins de l'amas
    repr_zero.reset_voisins_amas();
    repr_one.reset_voisins_amas();
}
