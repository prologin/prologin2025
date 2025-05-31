// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "actions.hh"

#include <algorithm>

#include "carte.hh"
#include "constant.hh"
#include "contraction.hh"


int ActionCapturerArete::check(const GameState& st) const {
    if (st.arete_prise != -1 || st.tour == -1)  // À déjà joué
        return A_DEJA_JOUE;
    
    erreur e = st.carte.free_arete(id_);
    if (e != OK)
            return e;

    const Arete& arete = st.carte.get_arete(id_);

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
        // if (!st.carte.free_arete_exists(st.couleurs_a_jouer.first) &&
        //     !st.carte.free_arete_exists(st.couleurs_a_jouer.second))
        //     throw std::out_of_range(
        //         "check: On devrait pas arriver là. Aucune arête n'est valide.");

        return OK;
    }
}

void ActionCapturerArete::apply_on(GameState* st) const {
    Arete& arete = st->carte.get_arete(id_);
    st->arete_prise = id_;
    arete.set_proprietaire(st->joueur_actuel);

    {
    unsigned int bout0 = st->carte.get_noeud(arete.get_noeuds().first).get_representant_id();
    unsigned int bout1 = st->carte.get_noeud(arete.get_noeuds().second).get_representant_id();
    char c1 = st->carte.get_noeud(bout0).get_couleur();
    char c2 = st->carte.get_noeud(bout1).get_couleur();

    st->couleurs_a_jouer = {c1, c2};
    }

    // Vérifie s'il y a besoin de faire une contraction
    bool contraction_possible = check_possible_contraction(id_, st->carte);

    st->historique_actions.push_back({player_id_ + 1, id_});

    // Si y'a pas de contraction à faire, on sort
    if (!contraction_possible) {
        Noeud& repr_zero =
            st->carte.get_noeud(st->carte.get_noeud(arete.get_noeuds().first).get_representant_id());
        Noeud& repr_one =
            st->carte.get_noeud(st->carte.get_noeud(arete.get_noeuds().second).get_representant_id());

        // On met à jour les voisins des amas
        repr_zero.add_voisins_amas(repr_one.get_id());
        repr_one.add_voisins_amas(repr_zero.get_id());

        return;
    }

    arete.set_proprietaire(INEXISTANT);

    const std::vector<unsigned int> cycle = get_cycle_from_arete(id_, st->carte);

    // Sinon, on fait la contraction
    st->scores[st->joueur_actuel - 2] +=
        contract_cycle(cycle, st, st->carte.get_arete(id_).get_couleur());

    Noeud& repr_zero =
        st->carte.get_noeud(st->carte.get_noeud(arete.get_noeuds().first).get_representant_id());
    Noeud& repr_one =
        st->carte.get_noeud(st->carte.get_noeud(arete.get_noeuds().second).get_representant_id());

    // On reset les voisins de l'amas
    repr_zero.reset_voisins_amas();
    repr_one.reset_voisins_amas();
}
