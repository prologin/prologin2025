// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "actions.hh"

#include "constant.hh"

// Ray-casting algorithm
bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon) {
    int crossings = 0;
    ssize_t n = polygon.size();
    auto [px, py] = p.get_coord();

    for (ssize_t i = 0; i < n; ++i) {
        const Noeud& a = polygon[i];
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

int ActionCapturerArete::check(const GameState& st) const
{
    if (!st.carte.arete_exists(id_))
        return DEJA_CAPTURE; //TODO replace error by ARETE_INVALIDE after yml regen
    const Arete& arete = st.carte.get_arete(id_);
    if (arete.get_proprietaire() != PERSONNE)
        return DEJA_CAPTURE;
    if (!arete.is_part_of_cluster())
        return DEJA_CAPTURE; //TODO replace error by ARETE_INVALIDE after yml regen
    if (st.couleurs_a_jouer.first == -1 || st.couleurs_a_jouer.second == -1)
    {
        // On joue la couleur qu'on veut
    }
    else
    {
        // Il y a 1 ou 2 couleur(s) à jouer
    }
    //TODO verify the color of the arete and the colors that the player can play
    //TODO verify that there is a free arete that has a correct color
    return OK;
}

void ActionCapturerArete::apply_on(GameState* st) const
{
   auto arete = st->carte.get_arete(id_);
   arete.set_proprietaire(JOUEUR_1); //TODO give the correct player ID
}
