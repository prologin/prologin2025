// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#include "actions.hh"

#include <algorithm>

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
    if (st.arete_prise != -1) // À déjà joué
        return A_DEJA_JOUE;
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
    // Verify that the noeuds can have one more arete
    const Noeud& node_zero = arete.get_noeuds().first;
    const Noeud& node_one = arete.get_noeuds().second;
    const std::vector<Arete> aretes = st.carte.get_aretes();
    if (!checkNoeuds(node_zero, node_one, aretes))
        return NOEUD_INVALIDE;
    
    if (!st.carte.free_arete_exists(st.couleurs_a_jouer.first) &&
        !st.carte.free_arete_exists(st.couleurs_a_jouer.second))
    	throw std::out_of_range("check: On devrait pas arriver là. Aucune arête n'est valide.");
    return OK;
}

// FIXME Opti this function. Put this in contraction.** file.
unsigned int contract_cycle(const std::vector<int> cycle, GameState* st)
{
    unsigned int score_gagnee = 0;
    int gain_nouveau_noeud = 0;
    // Transforme cycle with noeud
    std::vector<Noeud> polygon;
    for (const int& node_id : cycle)
    {
        const Noeud& noeud = st->carte.get_noeud(node_id);
        score_gagnee += noeud.get_gain();
        polygon.push_back(noeud);
    }

    // Récupérer tous les noeuds concernés par cette contraction
    std::vector<std::shared_ptr<Noeud>> noeuds_concernes;
    for (const Noeud& n : st->carte.get_noeuds())
    {
        if (is_noeud_in_polygon(n, polygon))
        {
            gain_nouveau_noeud += n.get_gain();
            std::shared_ptr<Noeud> noeud = std::make_shared<Noeud>(n); // moyen sûr, peut-être faire une nouvelle méthode de la carte pour récupérer directement le vecteur de pointeurs partagés
            noeuds_concernes.push_back(noeud);
        }
    }
    if (noeuds_concernes.empty()) // TODO Ca peut etre vide ?
    {
        return 0;
    }
   
    // Contracter les noeuds sur le representant
    std::shared_ptr<Noeud> representant = noeuds_concernes.front(); // Choisir le premier noeud comme représentant
    representant->set_gain(gain_nouveau_noeud);
    representant->set_couleur(st->carte.get_arete(st->historique_actions.back().arete_id).get_couleur());
    for (std::shared_ptr<Noeud> noeud : noeuds_concernes)
    {
        noeud->set_representant(representant);
    }
    return score_gagnee;
}

void ActionCapturerArete::apply_on(GameState* st) const
{
    Arete& arete = st->carte.get_arete(id_);
    arete.set_proprietaire(st->joueur_actuel);
    // Vérifie s'il y a besoin de faire une contraction
    const std::vector<int> cycle = get_cycle_from_arete(id_, st->carte);
    if (cycle.empty())
        return;
    st->historique_actions.push_back({player_id_, id_});
    contract_cycle(cycle, st);
}
