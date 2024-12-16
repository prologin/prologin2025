#include "noeud.hh"

Noeud::Noeud(unsigned int id, char gain, std::pair<int, int> coord, unsigned char couleur)
    : id(id), gain(gain), coord(coord), couleur(couleur)
{
    representant = std::make_shared<Noeud>(*this);
}

int Noeud::get_gain() const
{
    return representant->gain;
}

bool Noeud::set_gain(int g)
{
    representant->gain = g;
    return is_part_of_cluster();
}

unsigned char Noeud::get_couleur() const
{
    return representant->couleur;
}

bool Noeud::set_couleur(unsigned char c)
{
    representant->couleur = c;
    return is_part_of_cluster();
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

void Noeud::set_representant(std::shared_ptr<Noeud> rep)
{
    representant = rep;
}

bool Noeud::is_part_of_cluster() const
{
    return id != representant->id;
}