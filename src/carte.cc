#include "carte.hh"

#include <stdexcept>
#include <string>

#include "action_capturer_arete.hh"
#include "contraction.hh"

Carte::Carte(std::vector<Noeud>&& noeuds, std::vector<Arete>&& aretes)
    : noeuds(std::move(noeuds)), aretes(std::move(aretes)) {}

Carte::Carte(const std::vector<Noeud>& noeuds, const std::vector<Arete>& aretes)
    : noeuds(noeuds), aretes(aretes) {}

std::vector<Arete> Carte::get_aretes() const {
    return aretes;
}

std::vector<Noeud> Carte::get_noeuds() const {
    return noeuds;
}

const Arete& Carte::get_arete(unsigned int id) const {
    if (id >= aretes.size()) {
        throw std::out_of_range("get_arete(id): pas d'arête");
    }

    return aretes[id];
}

Arete& Carte::get_arete(unsigned int id) {
    if (id >= aretes.size()) {
        throw std::out_of_range("get_arete(id): pas d'arête");
    }
    return aretes[id];
}

const Arete& Carte::get_arete(unsigned int a, unsigned int b) const {
    const auto& noeud_a = get_noeud(a);
    const auto& noeud_b = get_noeud(b);
    for (const auto& arete : aretes)  // TODO opti
    {
        const std::pair<unsigned int, unsigned int> noeuds = arete.get_noeuds();
        const Noeud& f = get_noeud(noeuds.first);
        const Noeud& s = get_noeud(noeuds.second);

        if (f.get_representant_id() == noeud_a.get_representant_id() &&
            s.get_representant_id() == noeud_b.get_representant_id())
            return arete;

        if (s.get_representant_id() == noeud_a.get_representant_id() &&
            f.get_representant_id() == noeud_b.get_representant_id())
            return arete;
    }

    throw std::out_of_range("get_arete(a, b): pas d'arête");
}

Arete& Carte::get_arete(unsigned int a, unsigned int b) {
    const auto& noeud_a = get_noeud(a);
    const auto& noeud_b = get_noeud(b);
    for (auto& arete : aretes)  // TODO opti
    {
        const std::pair<unsigned int, unsigned int> noeuds = arete.get_noeuds();
        const Noeud& f = get_noeud(noeuds.first);
        const Noeud& s = get_noeud(noeuds.second);

        if (f.get_representant_id() ==
                noeud_a.get_representant_id() &&
            s.get_representant_id() ==
                noeud_b.get_representant_id())
            return arete;

        if (s.get_representant_id() ==
                noeud_a.get_representant_id() &&
            f.get_representant_id() == noeud_b.get_representant_id())
            return arete;
    }

    throw std::out_of_range("get_arete(a, b): pas d'arête");
}

const Noeud& Carte::get_noeud(unsigned int id) const {
    if (id >= noeuds.size()) {
        throw std::out_of_range("get_noeud(id): pas de noeud");
    }

    return noeuds[id];
}

Noeud& Carte::get_noeud(unsigned int id) {
    if (id >= noeuds.size()) {
        throw std::out_of_range("get_noeud(id): pas de noeud");
    }

    return noeuds[id];
}

bool Carte::arete_exists(unsigned int id) const {
    return id < aretes.size();
}

bool Carte::noeud_exists(unsigned int id) const {
    return id < noeuds.size();
}

bool Carte::free_noeud(unsigned int id) const {
    unsigned int nbr = 0;
    const auto& noeud = get_noeud(id);
    for (Arete a : aretes) {
        if ((get_noeud(a.get_noeuds().first).get_representant_id() ==
                 noeud.get_representant_id() ||
             get_noeud(a.get_noeuds().second).get_representant_id() ==
                 noeud.get_representant_id()) &&
            (a.get_proprietaire() == JOUEUR_1 ||
             a.get_proprietaire() == JOUEUR_2))
            nbr++;

        if (nbr >= 2)
            return false;
    }

    return true;
}

erreur Carte::free_arete(int id) const
{
    DEBUG("Carte::free_arete(%d)", id);
    if (!arete_exists(id))
        return ARETE_INVALIDE;
    const Arete& arete = get_arete(id);
    if (arete.get_proprietaire() != PERSONNE)
        return DEJA_CAPTURE;
    if (is_part_of_cluster(arete.get_id()))
        return ARETE_INVALIDE;

    const Noeud& node_zero = get_noeud(arete.get_noeuds().first);
    const Noeud& node_one = get_noeud(arete.get_noeuds().second);

    const Noeud& repr_zero = get_noeud(node_zero.get_representant_id());
    const Noeud& repr_one = get_noeud(node_one.get_representant_id());
    
    // Vérifie que les deux noeuds sont dans un amas différent
    if (node_zero.get_representant_id() == node_one.get_representant_id())
    {
        return ARETE_INVALIDE;
    }

    // On vérifie que les deux noeuds n'ont pas déjà 2 voisins
    if (repr_zero.get_voisins_amas()[0] != nullptr &&
        repr_zero.get_voisins_amas()[1] != nullptr)
    {
        std::cerr << repr_zero.get_voisins_amas()[0] << " " << repr_zero.get_voisins_amas()[1] << std::endl;
        return ARETE_INVALIDE;
    }

    // TODO, Gurvan, ça va fé quoi ?
    if (repr_one.get_voisins_amas()[0] != nullptr &&
        repr_one.get_voisins_amas()[1] != nullptr)
    {
        return ARETE_INVALIDE;
    }

    // Check if the two amas are already connected
    if (repr_zero.is_noeud_voisin(&repr_one))
    {
        return ARETE_INVALIDE;
    }
    if (repr_one.is_noeud_voisin(&repr_zero))
    {
        return ARETE_INVALIDE;
    }
    return OK;
}

std::vector<int> Carte::free_aretes(char couleur) const
{
    std::vector<int> ars;
    DEBUG("Carte::free_aretes(%d)", couleur);
    for (Arete a : aretes)
    {
        if (a.get_couleur() != couleur && couleur != -1)
        {
            continue;
        }
        if (free_arete(a.get_id()) == OK)
        {
            ars.push_back(a.get_id());
        }
    }
    return ars;
}

bool Carte::free_arete_exists(char couleur) const
{
    for (Arete a : aretes)
    {
        if (a.get_couleur() != couleur && couleur != -1)
        {
            continue;
        }
        if (free_arete(a.get_id()) == OK)
        {
            return true;
        }
    }
    return false;
}

std::vector<int> Carte::free_aretes() const {
    std::vector<int> ars;
    for (unsigned char c = 0; c < NBR_COULEUR_MAX; c++) {
        std::vector<int> tmp = free_aretes(c);
        ars.insert(ars.end(), tmp.begin(), tmp.end());  // extend like
    }
    return ars;
}

bool Carte::free_arete_exists() const {
    for (unsigned char c = 0; c < NBR_COULEUR_MAX; c++) {
        if (free_arete_exists(c))
            return true;
    }
    return false;
}

std::vector<unsigned int> Carte::get_aretes_around_noeud(
    unsigned int id) const {
    std::vector<unsigned int> ars;
    const auto& noeud = get_noeud(id);
    for (Arete a : aretes) {
        if (get_noeud(a.get_noeuds().first).get_representant_id() ==
                noeud.get_representant_id() ||
            get_noeud(a.get_noeuds().second).get_representant_id() ==
                noeud.get_representant_id()) {
            ars.push_back(a.get_id());
        }
    }
    return ars;
}

bool Carte::is_cycle(std::vector<int> cycle) {
    for (unsigned int i = 0; i < cycle.size() - 1; i++) {
        // Cherche une arête formant un lien entre i et i + 1
        bool arete_exists = false;
        const auto& noeud = get_noeud(cycle[i]);
        const auto& noeud_suivant = get_noeud(cycle[i + 1]);

        for (Arete& a : aretes) {
            if (get_noeud(a.get_noeuds().first).get_representant_id() ==
                    noeud.get_representant_id() &&
                get_noeud(a.get_noeuds().second).get_representant_id() ==
                    noeud_suivant.get_representant_id()) {
                arete_exists = true;
                break;
            }
            if (get_noeud(a.get_noeuds().first).get_representant_id() ==
                    noeud_suivant.get_representant_id() &&
                get_noeud(a.get_noeuds().second).get_representant_id() ==
                    noeud.get_representant_id()) {
                arete_exists = true;
                break;
            }
        }
        if (!arete_exists) {
            return false;
        }
    }

    // Vérifie si le premier et le dernier forment bien un cycle
    for (Arete& a : aretes) {
        const auto& noeud = get_noeud(cycle[0]);
        const auto& noeud_autre = get_noeud(cycle.back());
        if (get_noeud(a.get_noeuds().first).get_representant_id() ==
                noeud.get_representant_id() &&
            get_noeud(a.get_noeuds().second).get_representant_id() ==
                noeud_autre.get_representant_id()) {
            return true;
        }
        if (get_noeud(a.get_noeuds().first).get_representant_id() ==
                noeud_autre.get_representant_id() &&
            get_noeud(a.get_noeuds().second).get_representant_id() ==
                noeud.get_representant_id()) {
            return true;
        }
    }
    return false;
}

bool Carte::is_in_cycle(int n, std::vector<int> cycle) {
    if (!is_cycle(cycle))
        return false;

    const Noeud& p = get_noeud(n);
    std::vector<Noeud> polygon;

    for (int noeud : cycle) {
        const auto& noeud_cycle = get_noeud(noeud);

        if (p.get_representant_id() == noeud_cycle.get_representant_id())
            return true;

        polygon.push_back(noeud_cycle);
    }

    return is_noeud_in_polygon(p, polygon);
}

bool Carte::is_bord(int id_arete) const
{
    Arete arete = aretes[id_arete];
    if (arete.get_proprietaire() != INEXISTANT)
        return false;
    
    const Noeud& n1 = get_noeud(arete.get_noeuds().first);
    const Noeud& n2 = get_noeud(arete.get_noeuds().second);

    if (n1.get_representant_id() != n2.get_representant_id())
        return false;
    
    Noeud repr = noeuds[n1.get_representant_id()];

    for (int i = 0; i < repr.get_polygon_amas().size() - 1; i++)
    {
        Noeud* p1 = repr.get_polygon_amas()[i];
        Noeud* p2 = repr.get_polygon_amas()[i + 1];
        if (p1->get_id() == n1.get_id() && p2->get_id() == n2.get_id())
            return true;
        if (p2->get_id() == n1.get_id() && p1->get_id() == n2.get_id())
            return true;
    }
    
    Noeud* p1 = repr.get_polygon_amas()[repr.get_polygon_amas().size() - 1];
    Noeud* p2 = repr.get_polygon_amas()[0];
    if (p1->get_id() == n1.get_id() && p2->get_id() == n2.get_id())
        return true;
    if (p2->get_id() == n1.get_id() && p1->get_id() == n2.get_id())
        return true;
    
    return false;
}

bool Carte::is_part_of_cluster(unsigned int arete_id) const {
    const Noeud& noeud0 = get_noeud(get_arete(arete_id).get_noeuds().first);
    const Noeud& noeud1 = get_noeud(get_arete(arete_id).get_noeuds().second);
    enum appartenance proprietaire = get_arete(arete_id).get_proprietaire();
    return proprietaire == INEXISTANT && noeud0.get_representant_id() == noeud1.get_representant_id();  // Actually just INEXISTANT is enough...
}