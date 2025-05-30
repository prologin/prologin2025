#include "noeud.hh"

Noeud::Noeud(unsigned int id,
             int gain,
             std::pair<int, int> coord,
             unsigned char couleur)
    : id(id),
      couleur(couleur),
      gain(gain),
      representant(id),
      coord(coord),
      polygon_amas{},
      voisins_amas{id, id} {
    polygon_amas.push_back(this->id);
}

int Noeud::get_gain() const {
    return gain;
}

bool Noeud::set_gain(int g) {
    if (is_part_of_cluster()) {
        return false;
    }
    gain = g;
    return true;
}

unsigned char Noeud::get_couleur() const {
    return couleur;
}

bool Noeud::set_couleur(unsigned char c) {
    if (is_part_of_cluster()) {
        return false;
    }
    couleur = c;
    return true;
}

std::pair<int, int> Noeud::get_coord() const {
    return coord;
}

unsigned int Noeud::get_id() const {
    return id;
}

unsigned int Noeud::get_representant_id() const {
    return representant;
}

void Noeud::set_representant(unsigned int rep) {
    representant = rep;
}

bool Noeud::is_part_of_cluster() const {
    return id != representant;
}

std::vector<unsigned int> Noeud::get_polygon_amas() const {
    return polygon_amas;
}

void Noeud::set_polygon_amas(std::vector<unsigned int> polygon) {
    polygon_amas = polygon;
}

std::array<unsigned int, 2> Noeud::get_voisins_amas() const {
    return voisins_amas;
}

void Noeud::reset_voisins_amas() {
    voisins_amas = {this->id, this->id};
}

void Noeud::add_voisins_amas(unsigned int voisin) {
    if (voisins_amas[0] == this->id) {
        voisins_amas[0] = voisin;
    } else if (voisins_amas[1] == this->id) {
        voisins_amas[1] = voisin;
    } else {
        throw std::out_of_range("Noeud::add_voisins_amas: pas de place dans les voisins");
    }
}

bool Noeud::is_noeud_voisin(unsigned int voisin) const {
    return voisin != this->id && (voisins_amas[0] == voisin || voisins_amas[1] == voisin);
}