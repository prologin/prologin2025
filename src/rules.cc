// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "rules.hh"

#include <memory>
#include <utility>

#include "actions.hh"

Rules::Rules(const rules::Options opt)
    : TurnBasedRules(opt), sandbox_(opt.time) {
    if (!opt.champion_lib.empty()) {
        champion_dll_ = std::make_unique<utils::DLL>(opt.champion_lib);

        champion_partie_init_ =
            champion_dll_->get<f_champion_partie_init>("partie_init");
        champion_jouer_tour_ =
            champion_dll_->get<f_champion_jouer_tour>("jouer_tour");
        champion_partie_fin_ =
            champion_dll_->get<f_champion_partie_fin>("partie_fin");
    }

    std::string is(opt.map_file);
    auto game_state = std::make_unique<GameState>(opt.players, is);
    api_ = std::make_unique<Api>(std::move(game_state), opt.player);
    register_actions();
}

void Rules::register_actions() {
    api_->actions()->register_action(ID_ACTION_CAPTURER_ARETE, [] {
        return std::make_unique<ActionCapturerArete>();
    });
    api_->actions()->register_action(ID_ACTION_DEBUG_POSITION, [] {
        return std::make_unique<ActionDebugPosition>();
    });
    api_->actions()->register_action(ID_ACTION_DEBUG_ARETE, [] {
        return std::make_unique<ActionDebugArete>();
    });
}

rules::Actions* Rules::get_actions() {
    return api_->actions();
}

void Rules::apply_action(const rules::IAction& action) {
    // When receiving an action, the API should have already checked that it
    // is valid. We recheck that for the current gamestate here to avoid weird
    // client/server desynchronizations and make sure the gamestate is always
    // consistent across the clients and the server.

    int err = api_->game_state_check(action);
    if (err)
        FATAL(
            "Synchronization error: received action %d from player %d, but "
            "check() on current gamestate returned %d.",
            action.id(), action.player_id(), err);
    api_->game_state_apply(action);
}

bool Rules::is_finished() {
    // On dit que c'est terminé que si le joueur 2 vient de jouer
    // sinon les clients se ferment et stechec va timeout joueur 2
    bool est_termine = api_->game_state().est_termine();
    INFO("is_finished: player %d, finished %d",
        api_->game_state().get_joueur_actuel(), est_termine);
    return est_termine && api_->game_state().get_joueur_actuel() == 0;
}

void Rules::at_player_start(rules::ClientMessenger_sptr) {
    try {
        sandbox_.execute(champion_partie_init_);
    } catch (utils::SandboxTimeout&) {
        FATAL("player_start: timeout");
    }
}

void Rules::at_spectator_start(rules::ClientMessenger_sptr) {
    champion_partie_init_();
}

void Rules::at_player_end(rules::ClientMessenger_sptr) {
    try {
        sandbox_.execute(champion_partie_fin_);
    } catch (utils::SandboxTimeout&) {
        FATAL("player_end: timeout");
    }
}

void Rules::at_spectator_end(rules::ClientMessenger_sptr) {
    champion_partie_fin_();
}

void Rules::player_turn() {
    INFO("player_turn: player %d", api_->game_state().get_joueur_actuel());
    if (api_->game_state().tour_finished > 0) {
        INFO("player_turn: game is finished, skipping turn");
    }
    else if (api_->game_state().carte.free_arete_exists(api_->game_state().couleurs_a_jouer.first)
        || api_->game_state().carte.free_arete_exists(api_->game_state().couleurs_a_jouer.second))
    {
        try {
            sandbox_.execute(champion_jouer_tour_);
        } catch (utils::SandboxTimeout&) {
            FATAL("player_turn: timeout");
        }
    }
    else
    {
        INFO("player_turn: Saut of player %d", api_->game_state().get_joueur_actuel());
        if (api_->game_state().last_saut[api_->game_state().get_joueur_actuel()] != api_->game_state().tour)
        {
            api_->game_state().sauts[api_->game_state().get_joueur_actuel()]++;
            api_->game_state().last_saut[api_->game_state().get_joueur_actuel()] = api_->game_state().tour;
        }
    }
}

void Rules::spectator_turn() {
    champion_jouer_tour_();
}

void Rules::start_of_player_turn(unsigned int player_key) {
    api_->game_state().debute_tour(player_key);
    api_->game_state().init = true;
}

void Rules::end_of_player_turn(unsigned int player_key) {
    api_->game_state().init = false;
    api_->game_state().sync_score();
    api_->game_state().tour_suivant();
    api_->clear_old_game_states();
}

void Rules::start_of_round() {}
void Rules::end_of_round() {
    api_->game_state().sync_score();
}
