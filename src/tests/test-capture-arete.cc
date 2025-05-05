#include "../game_state.hh"
#include "test-helpers.hh"

TEST_F(ApiTestSanteny, TestPriseAreteValide) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), PERSONNE);
    ASSERT_EQ(api->capturer_arete(0), OK);
    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), JOUEUR_1);
}

TEST_F(ApiTestSanteny, TestPriseAreteInvalide) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;
    st.carte.get_arete(0).set_proprietaire(JOUEUR_2);

    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), JOUEUR_2);
    ASSERT_EQ(api->capturer_arete(0), DEJA_CAPTURE);
    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), JOUEUR_2);
}

TEST_F(ApiTestSanteny, TestPriseAreteMix) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;
    st.carte.get_arete(2).set_proprietaire(JOUEUR_2);

    ASSERT_EQ(st.carte.get_arete(2).get_proprietaire(), JOUEUR_2);
    ASSERT_EQ(api->capturer_arete(2), DEJA_CAPTURE);
    ASSERT_EQ(st.carte.get_arete(2).get_proprietaire(), JOUEUR_2);

    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), PERSONNE);
    ASSERT_EQ(api->capturer_arete(0), OK);
    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), JOUEUR_1);
}

TEST_F(ApiTestSanteny, TestPriseAreteDouble) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    ASSERT_EQ(st.carte.get_arete(2).get_proprietaire(), PERSONNE);
    ASSERT_EQ(api->capturer_arete(2), OK);
    ASSERT_EQ(st.carte.get_arete(2).get_proprietaire(), JOUEUR_1);

    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), PERSONNE);
    ASSERT_EQ(api->capturer_arete(0), A_DEJA_JOUE);
    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), PERSONNE);
}

TEST_F(ApiTestSanteny, TestPriseCycleSimpleUnJoueur) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    st.carte.get_arete(4).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(5).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(9).set_proprietaire(JOUEUR_1);
    ASSERT_EQ(api->capturer_arete(10), OK);  // color 2

    EXPECT_EQ(st.carte.get_noeud(2).get_representant_id(), 2);
    EXPECT_EQ(st.carte.get_noeud(2).get_representant_id(),
              st.carte.get_noeud(4).get_representant_id());
    EXPECT_EQ(st.carte.get_noeud(4).get_representant_id(),
              st.carte.get_noeud(5).get_representant_id());
    EXPECT_EQ(st.carte.get_noeud(5).get_representant_id(),
              st.carte.get_noeud(6).get_representant_id());

    EXPECT_EQ(st.carte.get_arete(4).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(5).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(9).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(10).get_proprietaire(), INEXISTANT);

    // Color of 10 is 2
    EXPECT_EQ(st.carte.get_arete(4).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(5).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(9).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(10).get_couleur(), 2);

    // Check score
    EXPECT_EQ(api->score(1), 15);
    EXPECT_EQ(api->score(2), 0);
}

TEST_F(ApiTestSanteny, TestPriseCycleSimpleDeuxJoueur) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    st.carte.get_arete(4).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(5).set_proprietaire(JOUEUR_2);
    st.carte.get_arete(9).set_proprietaire(JOUEUR_2);
    ASSERT_EQ(api->capturer_arete(10), OK);  // color 2

    EXPECT_EQ(st.carte.get_noeud(2).get_representant_id(), 2);
    EXPECT_EQ(st.carte.get_noeud(2).get_representant_id(),
              st.carte.get_noeud(4).get_representant_id());
    EXPECT_EQ(st.carte.get_noeud(4).get_representant_id(),
              st.carte.get_noeud(5).get_representant_id());
    EXPECT_EQ(st.carte.get_noeud(5).get_representant_id(),
              st.carte.get_noeud(6).get_representant_id());

    EXPECT_EQ(st.carte.get_arete(4).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(5).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(9).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(10).get_proprietaire(), INEXISTANT);

    // Color of 10 is 2
    EXPECT_EQ(st.carte.get_arete(4).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(5).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(9).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(10).get_couleur(), 2);

    // Check score
    EXPECT_EQ(api->score(1), 15);
    EXPECT_EQ(api->score(2), 0);
}

TEST_F(ApiTestSanteny, TestPriseCycleMaisPasJusquAuBout) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    st.carte.get_arete(4).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(9).set_proprietaire(JOUEUR_2);
    ASSERT_EQ(api->capturer_arete(10), OK);  // color 2
    ASSERT_EQ(api->capturer_arete(5), A_DEJA_JOUE);

    EXPECT_EQ(st.carte.get_noeud(2).get_representant_id(), 2);
    EXPECT_EQ(st.carte.get_noeud(6).get_representant_id(), 6);
    EXPECT_EQ(st.carte.get_noeud(4).get_representant_id(), 4);
    EXPECT_EQ(st.carte.get_noeud(5).get_representant_id(), 5);

    EXPECT_EQ(st.carte.get_arete(4).get_proprietaire(), JOUEUR_1);
    EXPECT_EQ(st.carte.get_arete(5).get_proprietaire(), PERSONNE);
    EXPECT_EQ(st.carte.get_arete(9).get_proprietaire(), JOUEUR_2);
    EXPECT_EQ(st.carte.get_arete(10).get_proprietaire(), JOUEUR_1);

    // Color of 10 is 2
    EXPECT_EQ(st.carte.get_arete(4).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(5).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(9).get_couleur(), 1);
    EXPECT_EQ(st.carte.get_arete(10).get_couleur(), 2);

    // Check score
    EXPECT_EQ(api->score(1), 0);
    EXPECT_EQ(api->score(2), 0);
}

// YAKA : prendre presque un cycle complexe mais pas tout à fait

// YAKA : prendre un cycle avec des noeuds dedans
TEST_F(ApiTestSanteny, TestPriseCycleAvecUnNoeudDedans) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    st.carte.get_arete(6).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(7).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(11).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(16).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(17).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(15).set_proprietaire(JOUEUR_1);
    ASSERT_EQ(api->capturer_arete(8), OK);

    EXPECT_EQ(st.carte.get_noeud(3).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(4).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(5).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(8).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(10).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(9).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(7).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(6).get_representant_id(),
              3);  // noeud in polygon

    EXPECT_EQ(st.carte.get_arete(6).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(7).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(11).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(16).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(17).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(15).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(8).get_proprietaire(), INEXISTANT);

    EXPECT_EQ(st.carte.get_arete(9).get_proprietaire(),
              INEXISTANT);  // aretes in polygon
    EXPECT_EQ(st.carte.get_arete(10).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(12).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(13).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(14).get_proprietaire(), INEXISTANT);

    // Check score
    EXPECT_EQ(api->score(1), 5);
    EXPECT_EQ(api->score(2), 0);

    EXPECT_EQ(st.carte.get_noeud(3).get_gain(), 15UL);
}

TEST_F(ApiTestSanteny, TestPriseDeuxCyclesPuisAmas) {
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;

    st.carte.get_arete(2).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(3).set_proprietaire(JOUEUR_1);
    ASSERT_EQ(api->capturer_arete(11), OK);
    EXPECT_EQ(st.carte.get_noeud(1).get_gain(), 7);
    EXPECT_EQ(st.carte.get_noeud(1).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(5).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(8).get_representant_id(), 1);

    st.carte.get_arete(12).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(13).set_proprietaire(JOUEUR_1);
    st.debute_tour(JOUEUR_1);
    st.couleurs_a_jouer = {-1, -1};
    st.joueur_actuel = JOUEUR_1;
    ASSERT_EQ(api->capturer_arete(15), OK);
    EXPECT_EQ(st.carte.get_noeud(6).get_gain(), -100);

    st.carte.get_arete(17).set_proprietaire(JOUEUR_1);
    st.carte.get_arete(16).set_proprietaire(JOUEUR_1);

    st.debute_tour(JOUEUR_1);
    st.couleurs_a_jouer = {-1, -1};
    st.joueur_actuel = JOUEUR_1;
    ASSERT_EQ(api->capturer_arete(10), OK);

    EXPECT_EQ(st.carte.get_noeud(1).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(5).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(6).get_representant_id(),1);  // noeud in polygon
    EXPECT_EQ(st.carte.get_noeud(7).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(8).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(9).get_representant_id(), 1);
    EXPECT_EQ(st.carte.get_noeud(10).get_representant_id(), 1);

    EXPECT_EQ(st.carte.get_noeud(2).get_representant_id(), 2);
    EXPECT_EQ(st.carte.get_noeud(3).get_representant_id(), 3);
    EXPECT_EQ(st.carte.get_noeud(4).get_representant_id(), 4);

    EXPECT_EQ(st.carte.get_arete(2).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(3).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(11).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(12).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(13).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(15).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(17).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(16).get_proprietaire(), INEXISTANT);
    EXPECT_EQ(st.carte.get_arete(10).get_proprietaire(), INEXISTANT);

    EXPECT_EQ(st.carte.get_arete(14).get_proprietaire(), INEXISTANT);

    // Check score
    EXPECT_EQ(api->score(1), -86);
    EXPECT_EQ(api->score(2), 0);

    EXPECT_EQ(st.carte.get_noeud(1).get_gain(), 7);
}

// YAKA : prendre un cycle avec tous les noeuds dedans
// YAKA : vérifier prendre 1 arete puis 1 arete de couleurs correctes
// YAKA : vérifier prendre 1 arete puis 1 arete de couleurs incorectes
