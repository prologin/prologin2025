// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2015 Association Prologin <association@prologin.org>

#include "game_state.hh"

#include <sstream>
#include <string>

#include "arete.hh"
#include "carte_parser.hh"
#include "noeud.hh"
#include "rules.hh"

GameState::GameState(const rules::Players& players)
    : rules::GameState(players)
{
    std::cout << "GameState(players)" << std::endl;
    // FIXME
}

GameState::GameState(const rules::Players& players, const std::string& tomlfile)
    : rules::GameState(players)
{
    CarteParser parser(tomlfile);
    carte = parser.Parse();

    if (carte.get_noeuds().size() > NBR_TOUR_MAX)
        abort();

    historique_actions.emplace_back();
    historique_actions.emplace_back();
}

GameState::GameState(const rules::Players& players,
                     const std::filesystem::path& tomlfile)
    : rules::GameState(players)
{
    CarteParser parser(tomlfile);
    carte = parser.Parse();

    if (carte.get_noeuds().size() > NBR_TOUR_MAX)
        abort();

    historique_actions.emplace_back();
    historique_actions.emplace_back();
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}

void GameState::debug_arete(unsigned int id, caillou_debug caillou)
{
    historique_debugs.push_back(Debug{0, 0, id, caillou, false});
}

void GameState::debug_pos(position pos, caillou_debug caillou)
{
    historique_debugs.push_back(Debug{pos.x, pos.y, 0, caillou, true});
}

unsigned char GameState::get_joueur_actuel() const
{
    if (joueur_actuel == JOUEUR_1)
        return 0;
    if (joueur_actuel == JOUEUR_2)
        return 1;
    return 2;
}

/* DUMPER FOR GAME STATE */

void GameState::dump_noeuds(std::ostream& os) const
{
    for (const auto& noeud : carte.get_noeuds())
        {
            os << (int)noeud.get_couleur() << " ";     // Couleur
            os << noeud.get_coord().first << " ";      // X
            os << noeud.get_coord().second << " ";     // Y
            os << (int)noeud.get_gain() << " ";        // Gain
            os << noeud.get_representant_id() << "\n"; // Représentant
        }
}

void GameState::dump_aretes(std::ostream& os) const
{
    for (const auto& arete : carte.get_aretes())
        {
            os << (int)arete.get_couleur() << " ";
            os << arete.get_noeuds().first.get_id() << " ";
            os << arete.get_noeuds().second.get_id() << " ";
            if (arete.get_proprietaire() == PERSONNE)
                os << arete.get_proprietaire() << " ";
            else
                os << arete.get_proprietaire() - JOUEUR_1 + 1 << " ";
            os << arete.is_part_of_cluster() << "\n";
        }
}

void GameState::dump_carte(std::ostream& dumposs) const
{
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
            if (debug.is_pos)
                {
                    dumposs << debug.x << " ";
                    dumposs << debug.y << " ";
                }
            else
                {
                    dumposs << debug.id_arete << " ";
                }
            dumposs << debug.couleur << "\n";
        }
    dumposs << "\"\"\"\n";
}

void GameState::dump_contraction(std::ostream& dumposs) const
{
    dumposs << "Historique_contraction={";
    if (contraction.noeuds.size() > 0)
        {
            dumposs << "representant=" << contraction.representant;
            dumposs << ", noeuds=";
            for (int n : contraction.noeuds)
                {
                    dumposs << n << ", ";
                }
        }
    dumposs << "}";
}

void GameState::dump(std::ostream& dumposs) const
{
    dumposs << "[Tour_" << tour << "]\n";
    dump_carte(dumposs);
    dumposs << "[Tour_" << tour << ".Metadonnees]\n";
    dumposs << "Joueur=" << 2 - get_joueur_actuel() << "\n";
    dumposs << "Score_J1=" << scores[0] << "\n";
    dumposs << "Score_J2=" << scores[1] << "\n";
    dumposs << "Arete_prise=" << arete_prise << "\n";
    dumposs << "Couleur_1=" << (int)couleurs_a_jouer.first << "\n";
    dumposs << "Couleur_2=" << (int)couleurs_a_jouer.second << "\n";
    dump_debug(dumposs);
    dump_contraction(dumposs);
    dumposs << "\n";
}

void Rules::dump_state(std::ostream& ss)
{
    INFO("DUMP");
    INFO("tour = %d", api_->game_state().tour);
    INFO("joueur_actuel = %d", api_->game_state().joueur_actuel);
    INFO("historique_debugs.size() = %d",
         api_->game_state().historique_debugs.size());
    api_->game_state().dump(ss);
}

/* UTILS */

bool GameState::est_termine() const
{
    if (arete_prise == -1 && get_joueur_actuel() % 2 > get_joueur_actuel())
        // TODO skip (pour Poustou)
        {
            // set the scores to give the victory to the good player
            players_[get_joueur_actuel()]->score = -1;
            players_[(get_joueur_actuel()) % 2]->score = 1; // moyen sur
            return true;
        }
    return !carte.free_arete_exists() || tour > NBR_TOUR_MAX;
}

// C'est fin_tour
void GameState::tour_suivant()
{
    if (JOUEUR_1 == joueur_actuel)
        {
            joueur_actuel = JOUEUR_2;
        }
    else
        {
            joueur_actuel = JOUEUR_1;
        }
    //TODO
}

void GameState::debute_tour(int joueur)
{
    INFO("DEBUTE TOUR(tour = %d, joueur_actuel = %d)", tour, joueur_actuel);
    tour++; // Conseil du wiki
    historique_debugs.clear();
    if (arete_prise != -1)
        {
            Arete prec = carte.get_arete(arete_prise);
            char c1 = prec.get_noeuds().first.get_couleur();
            char c2 = prec.get_noeuds().second.get_couleur();
            couleurs_a_jouer = {c1, c2};
            arete_prise = -1;
        }
    else
        {
            couleurs_a_jouer = {
            -1,
            -1}; //TODO on reprend les couleurs du joueur précédent s'il pouvait jouer
        }
    //TODO (peut-etre pas ici, si le joueur peut pas jouer, alors malus dans le score)
    //TODO
}

bool GameState::annuler()
{
    // Ne pas enlever les actions des tours précédents
    if (historique_actions[get_joueur_actuel()].empty() || arete_prise == -1)
        return false;

    // Prendre le dernier coup et l'annuler
    action_hist dernier_coup = historique_actions[get_joueur_actuel()]
                               .back(); // TODO c'est pas ce que fait cancel() ?
    Arete a = carte.get_arete(dernier_coup.arete_id);
    a.set_proprietaire(PERSONNE);
    arete_prise = -1;
    historique_actions[get_joueur_actuel()].pop_back();
    return true;
}

void GameState::sync_score()
{
    players_[get_joueur_actuel()]->score = scores[get_joueur_actuel()];
    players_[get_joueur_actuel() ^ 1]->score = scores[get_joueur_actuel() ^ 1];
}
