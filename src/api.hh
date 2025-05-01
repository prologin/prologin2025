// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#pragma once

#include <memory>
#include <string>
#include <vector>

#include <rules/api.hh>
#include <rules/player.hh>

#include "actions.hh"
#include "constant.hh"
#include "game_state.hh"

/**
 * The methods of this class are exported through 'interface.cc'
 * to be called by the clients
 */
class Api final : public rules::Api<GameState, erreur>
{
public:
    Api(std::unique_ptr<GameState> game_state,
        std::shared_ptr<rules::Player> player);
    ~Api() override = default;

    /// Capture d'une arête
    ApiActionFunc<ActionCapturerArete> capturer_arete{this};

    /// Renvoie les informations concernant un nœud.
    noeud info_noeud(int id);

    /// Renvoie les informations concernant une arête.
    arete info_arete(int id);

    /// Renvoie la liste des arêtes.
    carte info_carte();

    /// Renvoie les deux couleurs à jouer.
    paire_couleurs info_couleur_a_jouer();

    /// Renvoie le score d'un joueur. Renvoie -1 si le joueur est invalide.
    int score(int joueur);

    /// Renvoie la précédente fusion
    fusion info_fusion();

    /// Pose un caillou de debug sur la position indiquée
    ApiActionFunc<ActionDebugPosition> debug_position{this};

    /// Pose un caillou de debug sur l'arête indiquée
    ApiActionFunc<ActionDebugArete> debug_arete{this};

    /// Renvoie la liste des coups joués depuis le début de la partie
    std::vector<action_hist> historique();

    /// Renvoie un nombre pseudo aléatoire.
    int constante_k();

    /// Renvoie si une liste de noeuds forme un cycle. Il faut que les noeuds
    /// soient voisins.
    bool est_un_cycle(std::vector<int> cycle);

    /// Renvoie si un noeud est à l'intérieur ou fait partie d'un cycle.
    bool dans_cycle(int n, std::vector<int> cycle);

    /// Renvoie si un noeud est à l'extérieur d'un cycle.
    bool dehors_cycle(int n, std::vector<int> cycle);

    /// Renvoie la liste des arêtes libres.
    std::vector<arete> aretes_libres();

    /// Renvoie la liste des arêtes libres et d'une couleur donnée (-1 pour
    /// toutes les couleurs).
    std::vector<arete> aretes_a_jouer(paire_couleurs couleurs);

    /// Renvoie la liste des aretes autour d'un noeud
    std::vector<arete> aretes_du_noeud(int n);

    /// Renvoie votre numéro de joueur.
    int moi();

    /// Renvoie le numéro du joueur adverse.
    int adversaire();

    /// Annule la dernière action. Renvoie faux quand il n'y a pas d'action à
    /// annuler ce tour-ci.
    bool annuler();

    /// Retourne le numéro du tour actuel.
    int tour_actuel();

    /// Retourne le dump du tour actuel.
    std::string dump_tour_actuel();

    /// Affiche le contenu d'une valeur de type erreur
    void afficher_erreur(erreur v);

    /// Affiche le contenu d'une valeur de type appartenance
    void afficher_appartenance(appartenance v);

    /// Affiche le contenu d'une valeur de type caillou_debug
    void afficher_caillou_debug(caillou_debug v);

    /// Affiche le contenu d'une valeur de type position
    void afficher_position(position v);

    /// Affiche le contenu d'une valeur de type noeud
    void afficher_noeud(noeud v);

    /// Affiche le contenu d'une valeur de type arete
    void afficher_arete(arete v);

    /// Affiche le contenu d'une valeur de type carte
    void afficher_carte(carte v);

    /// Affiche le contenu d'une valeur de type paire_couleurs
    void afficher_paire_couleurs(paire_couleurs v);

    /// Affiche le contenu d'une valeur de type tour_adverse
    void afficher_tour_adverse(tour_adverse v);

    /// Affiche le contenu d'une valeur de type action_hist
    void afficher_action_hist(action_hist v);

    /// Affiche le contenu d'une valeur de type fusion
    void afficher_fusion(fusion v);

};
