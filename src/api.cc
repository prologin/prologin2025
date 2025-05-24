// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "api.hh"

#include <memory>
#include <sstream>
#include <utility>
#include <set>

#include "carte.hh"
#include "contraction.hh"

int g = 64;

// global used in interface.cc
Api* api;

Api::Api(std::unique_ptr<GameState> game_state,
         std::shared_ptr<rules::Player> player)
    : rules::Api<GameState, erreur>(std::move(game_state), player) {
    api = this;
}

noeud Api::info_noeud(int id) {
    if (id < 0 ||
        static_cast<size_t>(id) >= game_state_->carte.get_noeuds().size()) {
        return {-1, {0, 0}, -1, -1, 0};
    }
    Noeud& noeud = game_state_->carte.get_noeud(id);

    int id_noeud = noeud.get_id();
    position pos;
    pos.x = noeud.get_coord().first;
    pos.y = noeud.get_coord().second;
    int couleur_noeud = noeud.get_couleur();
    int id_repr = noeud.get_representant_id();
    int gain = noeud.get_gain();

    return {id_noeud, pos, couleur_noeud, id_repr, gain};
}

arete Api::info_arete(int id) {
    if (id < 0 ||
        static_cast<size_t>(id) >= game_state_->carte.get_aretes().size()) {
        return {-1, -1, -1, -1, PERSONNE};
    }
    Arete& arete = game_state_->carte.get_arete(id);

    int id_arete = arete.get_id();
    int bout_0 = game_state_->carte.get_noeud(arete.get_noeuds().first).get_id();
    int bout_1 = game_state_->carte.get_noeud(arete.get_noeuds().second).get_id();
    int couleur_arete = arete.get_couleur();

    return {id_arete, bout_0, bout_1, couleur_arete,
            game_state_->joueur_actuel};
}

carte Api::info_carte() {
    std::vector<arete> liste_aretes;

    for (Arete& arete : game_state_->carte.get_aretes()) {
        liste_aretes.push_back(this->info_arete(arete.get_id()));
    }

    std::vector<noeud> liste_noeuds;

    for (Noeud& noeud : game_state_->carte.get_noeuds()) {
        liste_noeuds.push_back(this->info_noeud(noeud.get_id()));
    }

    return {liste_noeuds, liste_aretes};
}

paire_couleurs Api::info_couleur_a_jouer() {
    DEBUG("Api::info_couleur_a_jouer()");
    return {game_state_->couleurs_a_jouer.first,
            game_state_->couleurs_a_jouer.second};
}

int Api::score(int joueur) {
    if (joueur <= 0 || joueur >= 3)
        return -1;
    return game_state_->scores[joueur - 1];
}

fusion Api::info_fusion()
{
    return game_state_->contraction;
}

std::vector<action_hist> Api::historique() {
    return game_state_->historique_actions;
}

int Api::constante_k() {
    g++;
    if (g == 97)
        g = 65;
    return (game_state_->tour * 101 +
            game_state_->carte.get_aretes().size() * 7 +
            game_state_->carte.get_noeuds().size() * 17 +
            game_state_->joueur_actuel * 661 + g * g % 111) %
           43;
}

bool Api::est_un_cycle(std::vector<int> cycle) {
    return game_state_->carte.is_cycle(cycle);
}

bool Api::dans_cycle(int n, std::vector<int> cycle) {
    return game_state_->carte.is_in_cycle(n, cycle);
}

bool Api::dehors_cycle(int n, std::vector<int> cycle) {
    return !game_state_->carte.is_in_cycle(n, cycle);
}

std::vector<arete> Api::aretes_libres() {
    std::vector<int> ars = game_state_->carte.free_aretes();
    std::vector<arete> ret;
    for (int a : ars) {
        ret.push_back(info_arete(a));
    }
    return ret;
}

std::vector<arete> Api::aretes_a_jouer(paire_couleurs couleurs) {
    std::set<int> ars;

    std::vector<int> ars1 = game_state_->carte.free_aretes(couleurs.couleur_0);
    std::copy(ars1.begin(), ars1.end(), std::inserter(ars, ars.end()));

    std::vector<int> ars2;
    if (couleurs.couleur_0 != couleurs.couleur_1)
        ars2 = game_state_->carte.free_aretes(couleurs.couleur_1);
    
    std::copy(ars2.begin(), ars2.end(), std::inserter(ars, ars.end()));
    DEBUG("Api::aretes_a_jouer({%d, %d})", couleurs.couleur_0, couleurs.couleur_1);
    DEBUG("  nbr aretes 1 : %d", ars1.size());
    DEBUG("  nbr aretes 2 : %d", ars2.size());

    std::vector<int> ars_sorted(ars.begin(), ars.end());
    std::sort(ars_sorted.begin(), ars_sorted.end());
    std::vector<arete> ret;
    for (int a : ars_sorted) {
        ret.push_back(info_arete(a));
    }

    return ret;        
}

std::vector<arete> Api::aretes_du_noeud(int n) {
    std::vector<unsigned int> ars =
        game_state_->carte.get_aretes_around_noeud(n);
    std::vector<arete> ret;
    for (int a : ars) {
        ret.push_back(info_arete(a));
    }
    return ret;
}

int Api::moi() {
    return 1 + player_->id;
}

int Api::adversaire() {
    return 2 - player_->id;
}

bool Api::annuler() {
    // TODO: Verifier j'ai juste copié de l'année dernière (encore)
    return game_state_->annuler() && cancel();
}

int Api::tour_actuel() {
    return game_state_->tour;
}

std::string Api::dump_tour_actuel() {
    static std::string s;
    std::ostringstream ss;
    game_state_->dump(ss);
    s = ss.str();
    return s.c_str();
}

void Api::afficher_erreur(erreur v) {
    switch (v) {
        case OK:
            std::cout << "Erreur: OK" << std::endl;
            break;
        case DEJA_CAPTURE:
            std::cout << "Erreur: DEJA_CAPTURE" << std::endl;
            break;
        case A_DEJA_JOUE:
            std::cout << "Erreur: A_DEJA_JOUE" << std::endl;
            break;
        case COULEUR_INVALIDE:
            std::cout << "Erreur: COULEUR_INVALIDE" << std::endl;
            break;
        case ARETE_INVALIDE:
            std::cout << "Erreur: ARETE_INVALIDE" << std::endl;
            break;
        case NOEUD_INVALIDE:
            std::cout << "Erreur: NOEUD_INVALIDE" << std::endl;
            break;
        default:
            std::cout << "Erreur: DEFAULT_ERREUR" << std::endl;
    }
}

void Api::afficher_appartenance(appartenance v) {
    switch (v) {
        case PERSONNE:
            std::cout << "Appartenance: PERSONNE" << std::endl;
            break;
        case INEXISTANT:
            std::cout << "Appartenance: INEXISTANT" << std::endl;
            break;
        case JOUEUR_1:
            std::cout << "Appartenance: JOUEUR_1" << std::endl;
            break;
        case JOUEUR_2:
            std::cout << "Appartenance: JOUEUR_2" << std::endl;
            break;
        default:
            std::cout << "Appartenance: DEFAULT_APPARTENANCE" << std::endl;
    }
}

void Api::afficher_caillou_debug(caillou_debug v) {
    switch (v) {
        case PAS_DE_CAILLOU:
            std::cout << "Caillou Debug: PAS_DE_CAILLOU" << std::endl;
            break;
        case CAILLOU_BLEU:
            std::cout << "Caillou Debug: CAILLOU_BLEU" << std::endl;
            break;
        case CAILLOU_JAUNE:
            std::cout << "Caillou Debug: CAILLOU_JAUNE" << std::endl;
            break;
        case CAILLOU_ROUGE:
            std::cout << "Caillou Debug: CAILLOU_ROUGE" << std::endl;
            break;
        case CAILLOU_VERT:
            std::cout << "Caillou Debug: CAILLOU_VERT" << std::endl;
            break;
        default:
            std::cout << "Caillou Debug: DEFAULT_CAILLOU_DEBUG" << std::endl;
    }
}

void Api::afficher_position(position v) {
    std::cout << "(x = " << v.x << ", y = " << v.y << ")" << std::endl;
}

void Api::afficher_noeud(noeud v) {
    std::cout << "(id = " << v.id_noeud << ", pos = (x = " << v.pos.x
              << ", y = " << v.pos.y << "), couleur = " << v.couleur_noeud
              << ", id_repr = " << v.id_repr << ", gain = " << v.gain
              << std::endl;
}

void Api::afficher_arete(arete v) {
    std::cout << "(id : " << v.id_arete << ", bout_0 = " << v.bout_0
              << ", bout_1 = " << v.bout_1 << ", couleur = " << v.couleur_arete
              << ")" << std::endl;
}

void Api::afficher_carte(carte v) {
    std::cout << "===== Carte =====" << std::endl;
    std::cout << "Noeuds:" << std::endl;
    for (const noeud& noeud : v.noeuds) {
        afficher_noeud(noeud);
    }
    std::cout << "Aretes:" << std::endl;
    for (const arete& arete : v.aretes) {
        afficher_arete(arete);
    }
}

void Api::afficher_paire_couleurs(paire_couleurs v) {
    std::cout << "(couleur_0 = " << v.couleur_0
              << ", couleur_1 = " << v.couleur_1 << ")" << std::endl;
}

void Api::afficher_tour_adverse(tour_adverse v) {
    // TODO
    abort();
}

void Api::afficher_action_hist(action_hist v) {
    // TODO
    abort();
}

void Api::afficher_fusion(fusion v)
{
    // TODO
    abort();
}
