#include "../game_state.hh"
#include "contraction.hh"
#include "test-helpers.hh"

TEST_F(ApiTestSanteny, TestContractionGetVide) {
    const auto& st = api->game_state();
    ASSERT_EQ(get_cycle_from_arete(0, st.carte).size(), 0);
}

TEST_F(ApiTestSanteny, TestContractionGetTriangle) {
    auto& st = api->game_state();
    Carte& carte = st.carte;
    carte.get_arete(2).set_proprietaire(JOUEUR_1);
    ASSERT_EQ(carte.get_arete(2).get_proprietaire(), JOUEUR_1);
    carte.get_arete(3).set_proprietaire(JOUEUR_1);
    carte.get_arete(11).set_proprietaire(JOUEUR_1);
    ASSERT_EQ(get_cycle_from_arete(2, st.carte).size(), 3);
}

TEST_F(ApiTestSanteny, TestContractionGetComplique) {
    auto& st = api->game_state();
    Carte& carte = st.carte;
    carte.get_arete(0).set_proprietaire(JOUEUR_1);
    carte.get_arete(1).set_proprietaire(JOUEUR_2);
    carte.get_arete(3).set_proprietaire(JOUEUR_2);
    carte.get_arete(4).set_proprietaire(JOUEUR_1);
    carte.get_arete(9).set_proprietaire(JOUEUR_1);
    carte.get_arete(14).set_proprietaire(JOUEUR_2);
    carte.get_arete(16).set_proprietaire(JOUEUR_1);
    ASSERT_EQ(get_cycle_from_arete(0, st.carte).size(), 7);
}