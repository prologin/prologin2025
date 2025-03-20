#include "../game_state.hh"
#include "test-helpers.hh"

#include <sstream>

TEST_F(ApiTestSanteny, DumpSimple) {
    auto& state = api->game_state();
    std::ostringstream dump;
    state.dump(dump);
    std::string expected = R"([Tour_-1]
[Tour_-1.Carte]
Noeuds = """
0 1 3 5 0
1 3 3 -5 1
0 0 2 0 2
1 -2 1 1 3
0 -1 1 2 4
2 1 1 3 5
1 0 0 10 6
2 -2 -1 -10 7
2 2 -1 9 8
0 -1 -2 -100 9
1 1 -2 100 10
"""
Aretes = """
1 0 1 0 0
0 0 2 0 0
0 1 5 0 0
2 1 8 0 0
1 2 4 0 0
1 2 5 0 0
1 3 4 0 0
0 4 5 0 0
1 3 7 0 0
1 4 6 0 0
2 5 6 0 0
2 5 8 0 0
0 6 7 0 0
1 6 9 0 0
0 6 10 0 0
1 7 9 0 0
2 8 10 0 0
1 9 10 0 0
"""
[Tour_-1.Metadonnees]
Joueur=2
Score_J1=0
Score_J2=0
Arete_prise=-1
Couleur_1=-1
Couleur_2=-1
Debug="""
"""
Historique_contraction={}
)";
    std::string actual = dump.str();
    ASSERT_EQ(actual, expected);
}