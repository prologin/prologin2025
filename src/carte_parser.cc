#include "carte_parser.hh"

#include "toml.hpp"

#include "noeud.hh"

Carte CarteParser::Parse() {
    std::vector<Noeud> noeuds;
    std::vector<Arete> aretes;

    const auto map =
        toml::parse_file(std::filesystem::absolute(mapfile_).string());

    const auto& noeud_str = map["Carte"]["Noeuds"].value<std::string>();
    if (!noeud_str) {
        throw std::runtime_error("Noeuds is not a String");
    }

    std::stringstream stringstream_noeuds(noeud_str.value());
    for (int id = 0; !stringstream_noeuds.eof(); id++) {
        int color = 0;
        int x = 0;
        int y = 0;
        int gain = 0;

        std::string line;
        std::getline(stringstream_noeuds, line);
        int ret =
            std::sscanf(line.c_str(), "%d %d %d %d", &color, &x, &y, &gain);

        if (ret < 0) {
            continue;
        }

        if (ret != 4) {
            throw std::runtime_error("Invalid format for Noeuds");
        }

        noeuds.emplace_back(id, gain, std::pair{x, y}, color);
    }

    const auto& arete_str = map["Carte"]["Aretes"].value<std::string>();
    if (!noeud_str) {
        throw std::runtime_error("Aretes is not a String");
    }

    std::stringstream stringstream_aretes(arete_str.value());
    for (int id = 0; !stringstream_aretes.eof(); id++) {
        int color = 0;
        int id1 = 0;
        int id2 = 0;

        std::string line;
        std::getline(stringstream_aretes, line);
        int ret = std::sscanf(line.c_str(), "%d %d %d", &color, &id1, &id2);

        if (ret < 0) {
            continue;
        }

        if (ret != 3) {
            throw std::runtime_error("Invalid format for Aretes");
        }

        if (id1 > id2) {
            std::swap(id1, id2);
        }
        aretes.emplace_back(id, noeuds[id1], noeuds[id2], color);
    }

    return {std::move(noeuds), std::move(aretes)};
}
