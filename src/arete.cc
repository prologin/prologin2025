#include "arete.hh"

Arete::Arete(unsigned int id,
             unsigned int noeud0,
             unsigned int noeud1,
             unsigned char couleur)
    : id(id),
      noeud0(noeud0 < noeud1 ? noeud0 : noeud1),
      noeud1(noeud0 < noeud1 ? noeud1 : noeud0),
      couleur(couleur),
      proprietaire(PERSONNE) {}

bool Arete::capturer(enum appartenance id_joueur) {
    if (couleur != 0)
        return false;

    if (id_joueur < 1 || id_joueur > 2)  // FIXME: C'est cassé
        return false;

    proprietaire = id_joueur;
    return true;
}

unsigned char Arete::get_couleur() const {
    return couleur;
}

bool Arete::set_couleur(unsigned char c) {
    if (proprietaire == INEXISTANT)
        return false;
    couleur = c;
    return true;
}

unsigned int Arete::get_id() const {
    return id;
}

enum appartenance Arete::get_proprietaire() const {
    return proprietaire;
}

bool Arete::set_proprietaire(enum appartenance p) {
    if (proprietaire == INEXISTANT)
        return false;
    proprietaire = p;
    return true;
}

const std::pair<unsigned int, unsigned int> Arete::get_noeuds() const {
    return std::make_pair(noeud0, noeud1);
}