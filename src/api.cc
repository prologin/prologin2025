// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "api.hh"

#include <memory>
#include <utility>

// global used in interface.cc
Api* api;

Api::Api(std::unique_ptr<GameState> game_state,
         std::shared_ptr<rules::Player> player)
    : rules::Api<GameState, erreur>(std::move(game_state), player)
{
    api = this;
}

noeud Api::info_noeud(int id)
{
    // TODO
    abort();
}
arete Api::info_arete(int id)
{
    // TODO
    abort();
}
carte Api::info_carte()
{
    // TODO
    abort();
}
couleurs Api::info_couleur_a_jouer()
{
    // TODO
    abort();
}
int Api::score(int joueur)
{
    // TODO
    abort();
}
std::vector<action_hist> Api::historique()
{
    // TODO
    abort();
}
int Api::constante_k()
{
    // TODO
    abort();
}
int Api::moi()
{
    // TODO
    abort();
}
int Api::adversaire()
{
    // TODO
    abort();
}
bool Api::annuler()
{
    // TODO
    abort();
}
int Api::tour_actuel()
{
    // TODO
    abort();
}
void Api::afficher_erreur(erreur v)
{
    // TODO
    abort();
}
void Api::afficher_appartenance(appartenance v)
{
    // TODO
    abort();
}
void Api::afficher_caillou_debug(caillou_debug v)
{
    // TODO
    abort();
}
void Api::afficher_position(position v)
{
    // TODO
    abort();
}
void Api::afficher_noeud(noeud v)
{
    // TODO
    abort();
}
void Api::afficher_arete(arete v)
{
    // TODO
    abort();
}
void Api::afficher_carte(carte v)
{
    // TODO
    abort();
}
void Api::afficher_couleurs(couleurs v)
{
    // TODO
    abort();
}
void Api::afficher_tour_adverse(tour_adverse v)
{
    // TODO
    abort();
}
void Api::afficher_action_hist(action_hist v)
{
    // TODO
    abort();
}
