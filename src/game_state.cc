// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2015 Association Prologin <association@prologin.org>

#include "game_state.hh"

#include <sstream>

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
<<<<<<< HEAD
    //std::cout << "GameState(players, tomlfile)" << std::endl;
    std::ifstream mapfile {tomlfile};
=======
    CarteParser parser(tomlfile);
    carte = parser.Parse();
}
>>>>>>> 4a2dd6a (cpp: add carte parser for carte)

GameState::GameState(const rules::Players& players, const std::filesystem::path& tomlfile)
    : rules::GameState(players)
{
    CarteParser parser(tomlfile);
    carte = parser.Parse();
}

GameState* GameState::copy() const
{
    return new GameState(*this);
}

void GameState::debug_arete(unsigned int id, caillou_debug caillou)
{
    historique.push_back(Debug{0, 0, id, caillou, false});
}

void GameState::debug_pos(position pos, caillou_debug caillou)
{
    historique.push_back(Debug{pos.x, pos.y, 0, caillou, true});
}

/* DUMPER FOR GAME STATE */

void GameState::dump_noeuds(std::ostream& os) const
{
    for (const auto& noeud : carte.get_noeuds())
    {
        os << (int) noeud.get_couleur() << " ";          // Couleur
        os << noeud.get_coord().first << " ";      // X
        os << noeud.get_coord().second << " ";     // Y
        os << (int) noeud.get_gain() << " ";             // Gain
        os << noeud.get_representant_id() << "\n"; // Représentant
    }
}

void GameState::dump_aretes(std::ostream& os) const
{
    for (const auto& arete : carte.get_aretes())
    {
        os << (int) arete.get_couleur() << " ";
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
    for (const Debug& debug : historique)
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
        for (int n: contraction.noeuds)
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
    dumposs << "Joueur=" << joueur_actuel << "\n";
    dumposs << "Score_J1=" << players_[0]->score << "\n";
    dumposs << "Score_J2=" << players_[1]->score << "\n";
    dumposs << "Arete_prise=" << arete_prise << "\n";
    dumposs << "Couleur_1=" << (int) couleurs_a_jouer.first << "\n";
    dumposs << "Couleur_2=" << (int) couleurs_a_jouer.second << "\n";
    dump_debug(dumposs);
    dump_contraction(dumposs);
    dumposs << "\n";
}

void Rules::dump_state(std::ostream& ss) {
   	std::cout << "DUMP" << std::endl;
    api_->game_state().dump(ss);
}

bool GameState::est_termine() const
{
    if (arete_prise == -1)
    {
        // set the scores to give the victory to the good player
        players_[joueur_actuel]->score = -1;
        players_[(joueur_actuel+1)%2]->score = 1; // moyen sur
        return true;
    }
    return !carte.free_arete_exists();
}

void GameState::tour_suivant() {
    std::cout << "SUIVANT" << std::endl;
    //TODO
}

void GameState::debute_tour(int joueur) {
    std::cout << "DEBUTE_TOUR" << std::endl;
    tour++;
  //TODO
}