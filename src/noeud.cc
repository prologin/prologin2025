#include "noeud.hh"

Noeud::Noeud(unsigned int id,
             char gain,
             std::pair<int, int> coord,
             unsigned char couleur)
    : id(id)
    , couleur(couleur)
    , gain(gain)
    , representant(id)
    , coord(coord)
    , aretes_amas{}
{}

int Noeud::get_gain() const
{
    return gain;
}

bool Noeud::set_gain(int g)
{
    if (is_part_of_cluster())
        {
            return false;
        }
    gain = g;
    return true;
}

unsigned char Noeud::get_couleur() const
{
    return couleur;
}

bool Noeud::set_couleur(unsigned char c)
{
    if (is_part_of_cluster())
        {
            return false;
        }
    couleur = c;
    return true;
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
    return representant;
}

void Noeud::set_representant(unsigned int rep)
{
    representant = rep;
}

bool Noeud::is_part_of_cluster() const
{
    return id != representant;
}

std::unordered_set<unsigned int> Noeud::get_aretes_amas() const
{
    return aretes_amas;
}

void Noeud::set_aretes_amas(std::unordered_set<unsigned int> aretes)
{
    aretes_amas = aretes;
}

void Noeud::add_aretes_amas(std::unordered_set<unsigned int> aretes)
{
    aretes_amas.insert(aretes.begin(), aretes.end());
}
