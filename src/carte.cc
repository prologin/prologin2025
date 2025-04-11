#include "carte.hh"

#include <stdexcept>
#include <string>

#include "contraction.hh"

int get_slice_index(const std::string& line, int index)
{
    while (index < line.length())
        {
            if (line[index] == ' ' || line[index] == '\0'
                || line[index] == '\n')
                return index;
            index++;
        }
    // TODO return what?
}

Carte::Carte(std::vector<Noeud>&& noeuds, std::vector<Arete>&& aretes)
    : noeuds(std::move(noeuds))
    , aretes(std::move(aretes))
{}

Carte::Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes)
    : noeuds(noeuds)
    , aretes(aretes)
{}

std::vector<Arete> Carte::get_aretes() const
{
    return aretes;
}

std::vector<Noeud> Carte::get_noeuds() const
{
    return noeuds;
}

const Arete& Carte::get_arete(unsigned int id) const
{
    if (id >= aretes.size())
        {
            throw std::out_of_range("get_arete(id): pas d'arête");
        }

    return aretes[id];
}

Arete& Carte::get_arete(unsigned int id)
{
    if (id >= aretes.size())
        {
            throw std::out_of_range("get_arete(id): pas d'arête");
        }

    return aretes[id];
}

const Arete& Carte::get_arete(unsigned int a, unsigned int b) const
{
    const auto& noeud_a = get_noeud(a);
    const auto& noeud_b = get_noeud(b);
    for (const auto& arete : aretes) // TODO opti
        {
            const std::pair<const Noeud&, const Noeud&> noeuds =
            arete.get_noeuds();

            if (noeuds.first.get_representant_id()
                == noeud_a.get_representant_id()
                && noeuds.second.get_representant_id()
                == noeud_b.get_representant_id())
                return arete;

            if (noeuds.second.get_representant_id()
                == noeud_a.get_representant_id()
                && noeuds.first.get_representant_id()
                == noeud_b.get_representant_id())
                return arete;
        }

    throw std::out_of_range("get_arete(a, b): pas d'arête");
}

Arete& Carte::get_arete(unsigned int a, unsigned int b)
{
    const auto& noeud_a = get_noeud(a);
    const auto& noeud_b = get_noeud(b);
    for (auto& arete : aretes) // TODO opti
        {
            const std::pair<const Noeud&, const Noeud&> noeuds =
            arete.get_noeuds();

            if (noeuds.first.get_representant_id()
                == noeud_a.get_representant_id()
                && noeuds.second.get_representant_id()
                == noeud_b.get_representant_id())
                return arete;

            if (noeuds.second.get_representant_id()
                == noeud_a.get_representant_id()
                && noeuds.first.get_representant_id()
                == noeud_b.get_representant_id())
                return arete;
        }

    throw std::out_of_range("get_arete(a, b): pas d'arête");
}

const Noeud& Carte::get_noeud(unsigned int id) const
{
    if (id >= noeuds.size())
        {
            throw std::out_of_range("get_noeud(id): pas de noeud");
        }

    return noeuds[id];
}

Noeud& Carte::get_noeud(unsigned int id)
{
    if (id >= noeuds.size())
        {
            throw std::out_of_range("get_noeud(id): pas de noeud");
        }

    return noeuds[id];
}

bool Carte::arete_exists(unsigned int id) const
{
    return id < aretes.size();
}

bool Carte::noeud_exists(unsigned int id) const
{
    return id < noeuds.size();
}

bool Carte::free_noeud(unsigned int id) const
{
    unsigned int nbr = 0;
    const auto& noeud = get_noeud(id);
    for (Arete a : aretes)
        {
            if ((a.get_noeuds().first.get_representant_id()
                 == noeud.get_representant_id()
                 || a.get_noeuds().second.get_representant_id()
                 == noeud.get_representant_id())
                && (a.get_proprietaire() == JOUEUR_1
                    || a.get_proprietaire() == JOUEUR_2))
                nbr++;

            if (nbr >= 2)
                return false;
        }

    return true;
}

std::vector<int> Carte::free_aretes(unsigned char couleur) const
{
    std::vector<int> ars;
    for (Arete a : aretes)
        {
            if (a.get_couleur() == couleur
                && free_noeud(a.get_noeuds().first.get_id())
                && free_noeud(a.get_noeuds().second.get_id())
                && a.get_proprietaire() != JOUEUR_1
                && a.get_proprietaire() != JOUEUR_2)
                {
                    ars.push_back(a.get_id());
                }
        }
    return ars;
}

bool Carte::free_arete_exists(unsigned char couleur) const
{
    for (Arete a : aretes)
        {
            if (a.get_couleur() == couleur
                && free_noeud(a.get_noeuds().first.get_id())
                && free_noeud(a.get_noeuds().second.get_id())
                && a.get_proprietaire() != JOUEUR_1
                && a.get_proprietaire() != JOUEUR_2)
                {
                    return true;
                }
        }
    return false;
}

std::vector<int> Carte::free_aretes() const
{
    std::vector<int> ars;
    for (unsigned char c = 0; c < NBR_COULEUR_MAX; c++)
        {
            std::vector<int> tmp = free_aretes(c);
            ars.insert(ars.end(), tmp.begin(), tmp.end()); // extend like
        }
    return ars;
}

bool Carte::free_arete_exists() const
{
    for (unsigned char c = 0; c < NBR_COULEUR_MAX; c++)
        {
            if (free_arete_exists(c))
                return true;
        }
    return false;
}

std::vector<unsigned int> Carte::get_aretes_around_noeud(unsigned int id) const
{
    std::vector<unsigned int> ars;
    const auto& noeud = get_noeud(id);
    for (Arete a : aretes)
        {
            if (a.get_noeuds().first.get_representant_id()
                == noeud.get_representant_id()
                || a.get_noeuds().second.get_representant_id()
                == noeud.get_representant_id())
                {
                    ars.push_back(a.get_id());
                }
        }
    return ars;
}

bool Carte::is_cycle(std::vector<int> cycle)
{
    for (unsigned int i = 0; i < cycle.size() - 1; i++)
        {
            // Cherche une arête formant un lien entre i et i + 1
            bool arete_exists = false;
            const auto& noeud = get_noeud(cycle[i]);
            const auto& noeud_suivant = get_noeud(cycle[i + 1]);

            for (Arete& a : aretes)
                {
                    if (a.get_noeuds().first.get_representant_id()
                        == noeud.get_representant_id()
                        && a.get_noeuds().second.get_representant_id()
                        == noeud_suivant.get_representant_id())
                        {
                            arete_exists = true;
                            break;
                        }
                    if (a.get_noeuds().first.get_representant_id()
                        == noeud_suivant.get_representant_id()
                        && a.get_noeuds().second.get_representant_id()
                        == noeud.get_representant_id())
                        {
                            arete_exists = true;
                            break;
                        }
                }
            if (!arete_exists)
                {
                    return false;
                }
        }

    // Vérifie si le premier et le dernier forment bien un cycle
    for (Arete& a : aretes)
        {
            const auto& noeud = get_noeud(cycle[0]);
            const auto& noeud_autre = get_noeud(cycle.back());
            if (a.get_noeuds().first.get_representant_id()
                == noeud.get_representant_id()
                && a.get_noeuds().second.get_representant_id()
                == noeud_autre.get_representant_id())
                {
                    return true;
                }
            if (a.get_noeuds().first.get_representant_id()
                == noeud_autre.get_representant_id()
                && a.get_noeuds().second.get_representant_id()
                == noeud.get_representant_id())
                {
                    return true;
                }
        }
    return false;
}

bool Carte::is_in_cycle(int n, std::vector<int> cycle)
{
    if (!is_cycle(cycle))
        return false;

    Noeud p = get_noeud(n);
    std::vector<Noeud> polygon;

    for (int noeud : cycle)
        {
            const auto& noeud_cycle = get_noeud(noeud);

            if (p.get_representant_id() == noeud_cycle.get_representant_id())
                return true;

            polygon.push_back(noeud_cycle);
        }

    return is_noeud_in_polygon(p, polygon);
}
