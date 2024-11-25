#include "noeud.hh"

Noeud::Noeud(unsigned int id, unsigned char gain, unsigned char couleur)
    : id(id), gain(gain), couleur(couleur)
{
    representant = this;
}

unsigned char Noeud::get_gain() const
{
    return representant->gain;
}

unsigned char Noeud::get_couleur() const
{
    return representant->couleur;
}

std::pair<int, int> Noeud::get_coord() const
{
    return coord;
}

unsigned int Noeud::get_id() const
{
    return id;
}

unsigned int Noeud::get_representant_id() const
{
    return representant->id;
}