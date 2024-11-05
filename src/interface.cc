// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include <iostream>
#include <sstream>
#include <vector>

#include "api.hh"

// from api.cc
extern Api* api;

template <typename T>
std::ostream& operator<<(std::ostream& os, const std::vector<T>& arr)
{
    os << "[";
    typename std::vector<T>::const_iterator it;
    for (it = arr.begin(); it != arr.end(); ++it)
    {
        if (it != arr.begin())
            os << ", ";
        os << *it;
    }
    os << "]";
    return os;
}


extern "C" erreur api_capturer_arete(int id)
{
    return api->capturer_arete(id);
}

extern "C" noeud api_info_noeud(int id)
{
    return api->info_noeud(id);
}

extern "C" arete api_info_arete(int id)
{
    return api->info_arete(id);
}

extern "C" carte api_info_carte()
{
    return api->info_carte();
}

extern "C" couleurs api_info_couleur_a_jouer()
{
    return api->info_couleur_a_jouer();
}

extern "C" tour_adverse api_info_tour_adverse()
{
    return api->info_tour_adverse();
}

extern "C" int api_score(int joueur)
{
    return api->score(joueur);
}

extern "C" erreur api_debug_poser_stylo(position pos, stylo_debug stylo)
{
    return api->debug_poser_stylo(pos, stylo);
}

extern "C" int api_constante_k()
{
    return api->constante_k();
}

extern "C" int api_moi()
{
    return api->moi();
}

extern "C" int api_adversaire()
{
    return api->adversaire();
}

extern "C" bool api_annuler()
{
    return api->annuler();
}

extern "C" int api_tour_actuel()
{
    return api->tour_actuel();
}

extern "C" void api_afficher_erreur(erreur v)
{
    api->afficher_erreur(v);
}

extern "C" void api_afficher_appartenance(appartenance v)
{
    api->afficher_appartenance(v);
}

extern "C" void api_afficher_stylo_debug(stylo_debug v)
{
    api->afficher_stylo_debug(v);
}

extern "C" void api_afficher_position(position v)
{
    api->afficher_position(v);
}

extern "C" void api_afficher_noeud(noeud v)
{
    api->afficher_noeud(v);
}

extern "C" void api_afficher_arete(arete v)
{
    api->afficher_arete(v);
}

extern "C" void api_afficher_carte(carte v)
{
    api->afficher_carte(v);
}

extern "C" void api_afficher_couleurs(couleurs v)
{
    api->afficher_couleurs(v);
}

extern "C" void api_afficher_tour_adverse(tour_adverse v)
{
    api->afficher_tour_adverse(v);
}

std::ostream& operator<<(std::ostream& os, erreur v)
{
    switch (v)
    {
    case OK:
        os << "OK";
        break;
    case DEJA_CAPTURE:
        os << "DEJA_CAPTURE";
        break;
    case COULEUR_INVALIDE:
        os << "COULEUR_INVALIDE";
        break;
    }
    return os;
}

extern "C" void api_afficher_erreur(erreur v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, appartenance v)
{
    switch (v)
    {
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

extern "C" void api_afficher_appartenance(appartenance v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, stylo_debug v)
{
    switch (v)
    {
    case PAS_DE_STYLO:
        os << "PAS_DE_STYLO";
        break;
    case STYLO_BLEU:
        os << "STYLO_BLEU";
        break;
    case STYLO_JAUNE:
        os << "STYLO_JAUNE";
        break;
    case STYLO_ROUGE:
        os << "STYLO_ROUGE";
        break;
    case STYLO_VERT:
        os << "STYLO_VERT";
        break;
    }
    return os;
}

extern "C" void api_afficher_stylo_debug(stylo_debug v)
{
    std::cerr << v << std::endl;
}

std::ostream& operator<<(std::ostream& os, position v)
{
    os << "{ ";
    os << "x"
       << "=" << v.x;
    os << ", ";
    os << "y"
       << "=" << v.y;
    os << " }";
    return os;
}

extern "C" void api_afficher_position(position v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, noeud v)
{
    os << "{ ";
    os << "id_noeud"
       << "=" << v.id_noeud;
    os << ", ";
    os << "pos"
       << "=" << v.pos;
    os << ", ";
    os << "couleur_noeud"
       << "=" << v.couleur_noeud;
    os << " }";
    return os;
}

extern "C" void api_afficher_noeud(noeud v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, arete v)
{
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

extern "C" void api_afficher_arete(arete v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, carte v)
{
    os << "{ ";
    os << "noeuds"
       << "=" << v.noeuds;
    os << ", ";
    os << "aretes"
       << "=" << v.aretes;
    os << " }";
    return os;
}

extern "C" void api_afficher_carte(carte v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, couleurs v)
{
    os << "{ ";
    os << "couleur_0"
       << "=" << v.couleur_0;
    os << ", ";
    os << "couleur_1"
       << "=" << v.couleur_1;
    os << " }";
    return os;
}

extern "C" void api_afficher_couleurs(couleurs v)
{
    std::cerr << v << std::endl;
}
std::ostream& operator<<(std::ostream& os, tour_adverse v)
{
    os << "{ ";
    os << "aretes_capturees"
       << "=" << v.aretes_capturees;
    os << ", ";
    os << "noeuds_fusionnes"
       << "=" << v.noeuds_fusionnes;
    os << ", ";
    os << "aretes_fusionnees"
       << "=" << v.aretes_fusionnees;
    os << " }";
    return os;
}

extern "C" void api_afficher_tour_adverse(tour_adverse v)
{
    std::cerr << v << std::endl;
}
