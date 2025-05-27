// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2015 Association Prologin <association@prologin.org>

#include "game_state.hh"

#include <algorithm>
#include <sstream>
#include <string>

#include "arete.hh"
#include "carte_parser.hh"
#include "noeud.hh"
#include "rules.hh"

GameState::GameState(const rules::Players& players)
    : rules::GameState(players) {
    WARN("GameState(players)");
    // FIXME
}

GameState::GameState(const rules::Players& players, const std::string& tomlfile)
    : rules::GameState(players) {
    CarteParser parser(tomlfile);
    carte = parser.Parse();

    if (carte.get_noeuds().size() > NBR_TOUR_MAX)
        abort();
}

GameState::GameState(const rules::Players& players,
                     const std::filesystem::path& tomlfile)
    : rules::GameState(players) {
    CarteParser parser(tomlfile);
    carte = parser.Parse();

    if (carte.get_noeuds().size() > NBR_TOUR_MAX)
        abort();
}

GameState* GameState::copy() const {
    return new GameState(*this);
}

void GameState::debug_arete(unsigned int id, caillou_debug caillou) {
    historique_debugs.push_back(Debug{0, 0, id, caillou, false});
}

void GameState::debug_pos(position pos, caillou_debug caillou)
{
    if (caillou == PAS_DE_CAILLOU)
    {
        std::remove_if(historique_debugs.begin(), historique_debugs.end(),
                       [&pos] (const Debug& d){
                            return pos.x == d.x && pos.y == d.y;
                       });
        return;
    }
    historique_debugs.push_back(Debug{pos.x, pos.y, 0, caillou, true});
}

unsigned char GameState::get_joueur_actuel() const {
    if (joueur_actuel == JOUEUR_1)
        return 0;
    if (joueur_actuel == JOUEUR_2)
        return 1;
    return 2;
}

/* DUMPER FOR GAME STATE */

void GameState::dump_noeuds(std::ostream& os) const {
    for (const auto& noeud : carte.get_noeuds()) {
        os << (int)noeud.get_couleur() << " ";      // Couleur
        os << noeud.get_coord().first << " ";       // X
        os << noeud.get_coord().second << " ";      // Y
        os << (int)noeud.get_gain() << " ";         // Gain
        os << noeud.get_representant_id() << "\n";  // Représentant
    }
}

void GameState::dump_aretes(std::ostream& os) const {
    for (const auto& arete : carte.get_aretes()) {
        os << (int)arete.get_couleur() << " ";
        os << carte.get_noeud(arete.get_noeuds().first).get_id() << " ";
        os << carte.get_noeud(arete.get_noeuds().second).get_id() << " ";
        if (arete.get_proprietaire() == PERSONNE)
            os << arete.get_proprietaire() << " ";
        else if (arete.get_proprietaire() == INEXISTANT)
            os << -1 << " ";
        else
            os << arete.get_proprietaire() - JOUEUR_1 + 1 << " ";
        os << carte.is_bord(arete.get_id()) << "\n";
    }
}

void GameState::dump_carte(std::ostream& dumposs) const {
    dumposs << "[Tour_" << tour << ".Carte]\n";
    dumposs << "Noeuds = \"\"\"\n";
    dump_noeuds(dumposs);
    dumposs << "\"\"\"\n";
    dumposs << "Aretes = \"\"\"\n";
    dump_aretes(dumposs);
    dumposs << "\"\"\"\n";
}

void GameState::dump_debug(std::ostream& dumposs) const
{
    dumposs << "Debug=\"\"\"\n";
    for (const Debug& debug : historique_debugs)
    {
        if (debug.couleur == PAS_DE_CAILLOU)
        {
            continue;
        }
        if (debug.is_pos)
        {
            dumposs << debug.x << " ";
            dumposs << debug.y << " ";
        }
        else
        {
            dumposs << debug.id_arete << " ";
        }
        dumposs << debug.couleur -1 << "\n";
    }
    dumposs << "\"\"\"\n";
}

void GameState::dump_contraction(std::ostream& dumposs) const {
    dumposs << "Historique_contraction={";
    if (contraction.noeuds_fusion.size() > 0 && tour == contraction.tour) {
        dumposs << "representant=" << contraction.repr;
        dumposs << ", noeuds=[";
        dumposs << contraction.noeuds_fusion[0];
        for (size_t i = 1; i < contraction.noeuds_fusion.size(); i++) {
            dumposs <<", " << contraction.noeuds_fusion[i];
        }
        dumposs << "]";
    }
    dumposs << "}";
}

void GameState::dump(std::ostream& dumposs) const {
    dumposs << "[Tour_" << tour << "]\n";
    dump_carte(dumposs);
    dump_debug(dumposs);
    dumposs << "[Tour_" << tour << ".Metadonnees]\n";
    dumposs << "Joueur=" << 2 - get_joueur_actuel() << "\n";
    dumposs << "Score_J1=" << scores[0] << "\n";
    dumposs << "Score_J2=" << scores[1] << "\n";
    dumposs << "Arete_prise=" << arete_prise << "\n";
    char c1 = -1;
    char c2 = -1;
    if (arete_prise != -1)
    {
        Arete prec = carte.get_arete(arete_prise);
        c1 = carte.get_noeud(prec.get_noeuds().first).get_couleur();
        c2 = carte.get_noeud(prec.get_noeuds().second).get_couleur();
    }
    dumposs << "Couleur_1=" << (int)c1 << "\n";
    dumposs << "Couleur_2=" << (int)c2 << "\n";
    dump_contraction(dumposs);
    dumposs << "\n";
}

void Rules::dump_state(std::ostream& ss) {
    INFO("dump_state()");
    INFO("  tour = %d", api_->game_state().tour);
    INFO("  joueur_actuel = %d", api_->game_state().joueur_actuel);
    INFO("  historique_debugs.size() = %d",
         api_->game_state().historique_debugs.size());
    api_->game_state().dump(ss);
}

/* UTILS */

void GameState::set_scores(int joueur_gagnant)
{
    if (scores[joueur_gagnant] > scores[1 - joueur_gagnant])
        return;
    if (scores[joueur_gagnant] == scores[1 - joueur_gagnant])
    {
        scores[joueur_gagnant]++;
        return;
    }
    
    int tmp = scores[joueur_gagnant];
    scores[joueur_gagnant] = scores[1 - joueur_gagnant];
    scores[1 - joueur_gagnant] = tmp;
}

bool GameState::est_termine() {
    if (finished)
    {
        INFO("FIN: Partie déjà terminée");
        return true;
    }

    if (sauts[0] > NBR_MAX_SAUT)
    {
        INFO("FIN: JOUEUR 0 MAX SAUTS");
        set_scores(1);
        finished = true;
        return true;
    }
    if (sauts[1] > NBR_MAX_SAUT)
    {
        INFO("FIN: JOUEUR 1 MAX SAUTS");
        set_scores(0);
        finished = true;
        return true;
    }

    NOTICE("SCORE J1 = %d", scores[0]);
    NOTICE("SCORE J2 = %d", scores[1]);
    NOTICE("ARETE PRISE = %d", arete_prise);
    NOTICE("TOUR = %d", tour);

    if (arete_prise == -1 && scores[1 - get_joueur_actuel()] < scores[get_joueur_actuel()])
    {
        // set the scores to give the victory to the good player
        set_scores(1 - get_joueur_actuel());
        players_[get_joueur_actuel()]->score = scores[get_joueur_actuel()];
        players_[1 - (get_joueur_actuel())]->score = scores[1 - get_joueur_actuel()];
        INFO("FIN: TOUR SAUTÉ");
        finished = true;
        return true;
    }

    if (!carte.free_arete_exists() || tour > NBR_TOUR_MAX) {
        finished = true;
        return true;
    } else {
        return false;
    }
}

// C'est fin_tour
void GameState::tour_suivant() {
    DEBUG("GameState::tour_suivant()");
    if (arete_prise == -1)
    {
        INFO("GameState::tour_suivant(): Saut du joueur %d", get_joueur_actuel());
        historique_actions.push_back({get_joueur_actuel(), -1});
        sauts[get_joueur_actuel()]++;
    }
    if (JOUEUR_1 == joueur_actuel) {
        joueur_actuel = JOUEUR_2;
    } else {
        joueur_actuel = JOUEUR_1;
    }
    // TODO
}

void GameState::debute_tour(int joueur) {
    DEBUG("debute_tour(joueur = %d)", joueur_actuel);
    DEBUG("  tour = %d, ", tour);
    tour++;  // Conseil du wiki
    historique_debugs.clear();
    if (arete_prise != -1) {
        Arete prec = carte.get_arete(arete_prise);
        char c1 = carte.get_noeud(prec.get_noeuds().first).get_couleur();
        char c2 = carte.get_noeud(prec.get_noeuds().second).get_couleur();
        DEBUG("  c1 = %d", c1);
        DEBUG("  c2 = %d", c1);
        couleurs_a_jouer = {c1, c2};
    } else {
        couleurs_a_jouer = {-1, -1};
    }
    arete_prise = -1;
    // TODO
}

bool GameState::annuler() {
    // Ne pas enlever les actions des tours précédents
    if (historique_actions.empty() || arete_prise == -1)
        return false;

    // Prendre le dernier coup et l'annuler (Probablement overkill)
    action_hist dernier_coup = historique_actions.back();
    Arete a = carte.get_arete(dernier_coup.arete_id);
    a.set_proprietaire(PERSONNE);
    arete_prise = -1;
    historique_actions.pop_back();
    return true;
}

void GameState::sync_score() {
    players_[get_joueur_actuel()]->score = scores[get_joueur_actuel()];
    players_[get_joueur_actuel() ^ 1]->score = scores[get_joueur_actuel() ^ 1];
}