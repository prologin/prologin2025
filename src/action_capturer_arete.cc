// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "actions.hh"

#include "constant.hh"

int ActionCapturerArete::check(const GameState& st) const
{
    if (!st.carte.arete_exists(id_))
        return ARETE_INVALIDE;
    const Arete& arete = st.carte.get_arete(id_);
    if (arete.get_proprietaire() != PERSONNE)
        return DEJA_CAPTURE;
    if (arete.is_part_of_cluster())
        return ARETE_INVALIDE;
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
    //TODO verify that the noeuds can have one more arete
    //TODO verify that there is a free arete that has a correct color (probably in gamedata)
    return OK;
}

void ActionCapturerArete::apply_on(GameState* st) const
{
   Arete& arete = st->carte.get_arete(id_);
   arete.set_proprietaire(st->joueur_actuel);
   st->arete_prise = arete.get_id();
   //TODO verify contraction
}
