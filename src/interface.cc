// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include <iostream>
#include <sstream>
#include <vector>

#include "api.hh"

// from api.cc
extern Api* api;

template <typename T>
std::ostream& operator<<(std::ostream& os, const std::vector<T>& arr) {
    os << "[";
    typename std::vector<T>::const_iterator it;
    for (it = arr.begin(); it != arr.end(); ++it) {
        if (it != arr.begin())
            os << ", ";
        os << *it;
    }
    os << "]";
    return os;
}

extern "C" erreur api_capturer_arete(int id) {
    return api->capturer_arete(id);
}

extern "C" noeud api_info_noeud(int id) {
    return api->info_noeud(id);
}

extern "C" arete api_info_arete(int id) {
    return api->info_arete(id);
}

extern "C" carte api_info_carte() {
    return api->info_carte();
}

extern "C" paire_couleurs api_info_couleur_a_jouer() {
    return api->info_couleur_a_jouer();
}

extern "C" int api_score(int joueur) {
    return api->score(joueur);
}

extern "C" void api_info_fusion() {
    api->info_fusion();
}

extern "C" erreur api_debug_position(position pos, caillou_debug caillou) {
    return api->debug_position(pos, caillou);
}

extern "C" erreur api_debug_arete(int id, caillou_debug caillou) {
    return api->debug_arete(id, caillou);
}

extern "C" std::vector<action_hist> api_historique() {
    return api->historique();
}

extern "C" int api_constante_k() {
    return api->constante_k();
}

extern "C" bool api_est_un_cycle(std::vector<int> cycle) {
    return api->est_un_cycle(cycle);
}

extern "C" bool api_dans_cycle(int n, std::vector<int> cycle) {
    return api->dans_cycle(n, cycle);
}

extern "C" bool api_dehors_cycle(int n, std::vector<int> cycle) {
    return api->dehors_cycle(n, cycle);
}

extern "C" std::vector<arete> api_aretes_libres() {
    return api->aretes_libres();
}

extern "C" std::vector<arete> api_aretes_a_jouer(paire_couleurs couleurs) {
    return api->aretes_a_jouer(couleurs);
}

extern "C" std::vector<arete> api_aretes_du_noeud(int n) {
    return api->aretes_du_noeud(n);
}

extern "C" int api_moi() {
    return api->moi();
}

extern "C" int api_adversaire() {
    return api->adversaire();
}

extern "C" bool api_annuler() {
    return api->annuler();
}

extern "C" int api_tour_actuel() {
    return api->tour_actuel();
}

extern "C" std::string api_dump_tour_actuel() {
    return api->dump_tour_actuel();
}

extern "C" void api_afficher_erreur(erreur v) {
    api->afficher_erreur(v);
}

extern "C" void api_afficher_appartenance(appartenance v) {
    api->afficher_appartenance(v);
}

extern "C" void api_afficher_caillou_debug(caillou_debug v) {
    api->afficher_caillou_debug(v);
}

extern "C" void api_afficher_position(position v) {
    api->afficher_position(v);
}

extern "C" void api_afficher_noeud(noeud v) {
    api->afficher_noeud(v);
}

extern "C" void api_afficher_arete(arete v) {
    api->afficher_arete(v);
}

extern "C" void api_afficher_carte(carte v) {
    api->afficher_carte(v);
}

extern "C" void api_afficher_paire_couleurs(paire_couleurs v) {
    api->afficher_paire_couleurs(v);
}

extern "C" void api_afficher_tour_adverse(tour_adverse v) {
    api->afficher_tour_adverse(v);
}

extern "C" void api_afficher_action_hist(action_hist v) {
    api->afficher_action_hist(v);
}

extern "C" void api_afficher_fusion(fusion v) {
    api->afficher_fusion(v);
}

std::ostream& operator<<(std::ostream& os, erreur v) {
    switch (v) {
        case OK:
            os << "OK";
            break;
        case DEJA_CAPTURE:
            os << "DEJA_CAPTURE";
            break;
        case A_DEJA_JOUE:
            os << "A_DEJA_JOUE";
            break;
        case COULEUR_INVALIDE:
            os << "COULEUR_INVALIDE";
            break;
        case ARETE_INVALIDE:
            os << "ARETE_INVALIDE";
            break;
        case NOEUD_INVALIDE:
            os << "NOEUD_INVALIDE";
            break;
    }
    return os;
}

std::ostream& operator<<(std::ostream& os, appartenance v) {
    switch (v) {
        case PERSONNE:
            os << "PERSONNE";
            break;
        case INEXISTANT:
            os << "INEXISTANT";
            break;
        case JOUEUR_1:
            os << "JOUEUR_1";
            break;
        case JOUEUR_2:
            os << "JOUEUR_2";
            break;
    }
    return os;
}

std::ostream& operator<<(std::ostream& os, caillou_debug v) {
    switch (v) {
        case PAS_DE_CAILLOU:
            os << "PAS_DE_CAILLOU";
            break;
        case CAILLOU_BLEU:
            os << "CAILLOU_BLEU";
            break;
        case CAILLOU_JAUNE:
            os << "CAILLOU_JAUNE";
            break;
        case CAILLOU_ROUGE:
            os << "CAILLOU_ROUGE";
            break;
        case CAILLOU_VERT:
            os << "CAILLOU_VERT";
            break;
    }
    return os;
}

std::ostream& operator<<(std::ostream& os, position v) {
    os << "{ ";
    os << "x"
       << "=" << v.x;
    os << ", ";
    os << "y"
       << "=" << v.y;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, noeud v) {
    os << "{ ";
    os << "id_noeud"
       << "=" << v.id_noeud;
    os << ", ";
    os << "pos"
       << "=" << v.pos;
    os << ", ";
    os << "couleur_noeud"
       << "=" << v.couleur_noeud;
    os << ", ";
    os << "id_repr"
       << "=" << v.id_repr;
    os << ", ";
    os << "gain"
       << "=" << v.gain;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, arete v) {
    os << "{ ";
    os << "id_arete"
       << "=" << v.id_arete;
    os << ", ";
    os << "bout_0"
       << "=" << v.bout_0;
    os << ", ";
    os << "bout_1"
       << "=" << v.bout_1;
    os << ", ";
    os << "couleur_arete"
       << "=" << v.couleur_arete;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, carte v) {
    os << "{ ";
    os << "noeuds"
       << "=" << v.noeuds;
    os << ", ";
    os << "aretes"
       << "=" << v.aretes;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, paire_couleurs v) {
    os << "{ ";
    os << "couleur_0"
       << "=" << v.couleur_0;
    os << ", ";
    os << "couleur_1"
       << "=" << v.couleur_1;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, tour_adverse v) {
    os << "{ ";
    os << "aretes_capturees"
       << "=" << v.aretes_capturees;
    os << ", ";
    os << "noeuds_fusionnes"
       << "=" << v.noeuds_fusionnes;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, action_hist v) {
    os << "{ ";
    os << "joueur"
       << "=" << v.joueur;
    os << ", ";
    os << "arete_id"
       << "=" << v.arete_id;
    os << " }";
    return os;
}

std::ostream& operator<<(std::ostream& os, fusion v)
{
    os << "{ ";
    os << "tour"
       << "=" << v.tour;
    os << ", ";
    os << "joueur_fusion"
       << "=" << v.joueur_fusion;
    os << ", ";
    os << "repr"
       << "=" << v.repr;
    os << ", ";
    os << "noeuds_fusion"
       << "=" << v.noeuds_fusion;
    os << ", ";
    os << "aretes_fusion"
       << "=" << v.aretes_fusion;
    os << " }";
    return os;
}