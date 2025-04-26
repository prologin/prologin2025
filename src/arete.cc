#include "arete.hh"

Arete::Arete(unsigned int id,
             const Noeud& noeud0,
             const Noeud& noeud1,
             unsigned char couleur)
    : id(id),
      noeud0(noeud0),
      noeud1(noeud1),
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

const std::pair<const Noeud&, const Noeud&> Arete::get_noeuds() const {
    return std::make_pair(std::ref(noeud0), std::ref(noeud1));
}

bool Arete::is_part_of_cluster() const {
    return proprietaire == INEXISTANT && noeud0.get_representant_id() == noeud1.get_representant_id();  // Actually just INEXISTANT is enough...
}