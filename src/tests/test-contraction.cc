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

TEST_F(ApiTestSanteny, TestContractionWeirdTest) {
    auto& st = api->game_state();
    Carte& carte = st.carte;

    // First fusion
    carte.get_arete(0).set_proprietaire(JOUEUR_1);
    carte.get_arete(1).set_proprietaire(JOUEUR_2);
    carte.get_arete(2).set_proprietaire(JOUEUR_1);
    carte.get_arete(4).set_proprietaire(JOUEUR_2);

    ASSERT_EQ(api->capturer_arete(7), OK);

    EXPECT_EQ(carte.get_noeud(0).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(1).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(2).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(4).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(5).get_representant_id(), 0);

    EXPECT_EQ(carte.get_noeud(3).get_representant_id(), 3);
    EXPECT_EQ(carte.get_noeud(6).get_representant_id(), 6);
    EXPECT_EQ(carte.get_noeud(7).get_representant_id(), 7);
    EXPECT_EQ(carte.get_noeud(8).get_representant_id(), 8);
    EXPECT_EQ(carte.get_noeud(9).get_representant_id(), 9);
    EXPECT_EQ(carte.get_noeud(10).get_representant_id(), 10);

    EXPECT_EQ(carte.get_arete(0).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(1).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(2).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(4).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(5).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(7).get_proprietaire(), INEXISTANT);

    EXPECT_EQ(carte.get_arete(3).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(6).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(8).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(9).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(10).get_proprietaire(), PERSONNE);

    EXPECT_EQ(st.contraction.representant, 0);
    ASSERT_EQ(st.contraction.noeuds.size(), 5);
    // TODO refaire ce test
    EXPECT_EQ(st.contraction.noeuds[0], 2);
    EXPECT_EQ(st.contraction.noeuds[1], 0);
    EXPECT_EQ(st.contraction.noeuds[2], 1);
    EXPECT_EQ(st.contraction.noeuds[3], 4);
    EXPECT_EQ(st.contraction.noeuds[4], 5);

    // Second fusion
    st.couleurs_a_jouer = {-1, -1};
    st.arete_prise = -1;
    carte.get_arete(12).set_proprietaire(JOUEUR_2);
    carte.get_arete(6).set_proprietaire(JOUEUR_1);
    carte.get_arete(8).set_proprietaire(JOUEUR_2);

    ASSERT_EQ(api->capturer_arete(9), OK);

    EXPECT_EQ(carte.get_noeud(0).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(1).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(2).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(3).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(4).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(5).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(6).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(7).get_representant_id(), 0);

    EXPECT_EQ(carte.get_noeud(8).get_representant_id(), 8);
    EXPECT_EQ(carte.get_noeud(9).get_representant_id(), 9);
    EXPECT_EQ(carte.get_noeud(10).get_representant_id(), 10);
    EXPECT_EQ(carte.get_noeud(11).get_representant_id(), 11);
    EXPECT_EQ(carte.get_noeud(12).get_representant_id(), 0);
    EXPECT_EQ(carte.get_noeud(13).get_representant_id(), 13);
    EXPECT_EQ(carte.get_noeud(14).get_representant_id(), 14);

    EXPECT_EQ(carte.get_arete(0).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(1).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(2).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(4).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(5).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(7).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(8).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(9).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(carte.get_arete(12).get_proprietaire(), INEXISTANT);

    EXPECT_EQ(carte.get_arete(3).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(10).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(11).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(13).get_proprietaire(), PERSONNE);
    EXPECT_EQ(carte.get_arete(14).get_proprietaire(), PERSONNE);

    EXPECT_EQ(st.contraction.representant, 0);
    ASSERT_EQ(st.contraction.noeuds.size(), 5);
    
    EXPECT_EQ(st.contraction.noeuds[0], 9); // Beause 2 times 4
    //TODO tester chaque noeuds : 0, 1, 2, 3, 4, 5, 6, 7

}