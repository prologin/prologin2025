class Carte {
    std::vector<Noeud> noeuds;
    std::vector<std::vector<Arete>> aretes;

public:
    std::vector<Arete> get_aretes(int id);
    std::vector<Noeud> get_noeuds();
};