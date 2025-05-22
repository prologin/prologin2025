#include "../game_state.hh"
#include "test-helpers.hh"

TEST_F(ApiTestSanteny, TestTaille) {
    const auto& st = api->game_state();
    EXPECT_EQ(11, st.carte.get_noeuds().size());
    EXPECT_EQ(18, st.carte.get_aretes().size());
}

TEST_F(ApiTestSanteny, TestCouleurAretes) {
    const auto& st = api->game_state();
    EXPECT_EQ(1, st.carte.get_arete(0).get_couleur());
    EXPECT_EQ(0, st.carte.get_arete(1).get_couleur());
    EXPECT_EQ(0, st.carte.get_arete(2).get_couleur());
    EXPECT_EQ(2, st.carte.get_arete(3).get_couleur());
    EXPECT_EQ(1, st.carte.get_arete(17).get_couleur());
}

TEST_F(ApiTestSanteny, TestCouleurNoeuds) {
    const auto& st = api->game_state();
    EXPECT_EQ(0, st.carte.get_noeud(0).get_couleur());
    EXPECT_EQ(1, st.carte.get_noeud(1).get_couleur());
    EXPECT_EQ(0, st.carte.get_noeud(2).get_couleur());
    EXPECT_EQ(1, st.carte.get_noeud(3).get_couleur());
    EXPECT_EQ(2, st.carte.get_noeud(5).get_couleur());
    EXPECT_EQ(1, st.carte.get_noeud(10).get_couleur());
}

TEST_F(ApiTestSanteny, TestCoordNoeuds) {
    const auto& st = api->game_state();
    EXPECT_EQ(1, st.carte.get_noeud(0).get_coord().first);
    EXPECT_EQ(3, st.carte.get_noeud(0).get_coord().second);

    EXPECT_EQ(3, st.carte.get_noeud(1).get_coord().first);
    EXPECT_EQ(3, st.carte.get_noeud(1).get_coord().second);

    EXPECT_EQ(0, st.carte.get_noeud(2).get_coord().first);
    EXPECT_EQ(2, st.carte.get_noeud(2).get_coord().second);

    EXPECT_EQ(1, st.carte.get_noeud(10).get_coord().first);
    EXPECT_EQ(-2, st.carte.get_noeud(10).get_coord().second);
}

TEST_F(ApiTestSanteny, TestProprietaireAretes) {
    const auto& st = api->game_state();
    EXPECT_EQ(PERSONNE, st.carte.get_arete(0).get_proprietaire());
    EXPECT_EQ(PERSONNE, st.carte.get_arete(1).get_proprietaire());
    EXPECT_EQ(PERSONNE, st.carte.get_arete(2).get_proprietaire());
    EXPECT_EQ(PERSONNE, st.carte.get_arete(3).get_proprietaire());
    EXPECT_EQ(PERSONNE, st.carte.get_arete(17).get_proprietaire());
}

TEST_F(ApiTestSanteny, TestGainNoeuds) {
    const auto& st = api->game_state();
    EXPECT_EQ(5, st.carte.get_noeud(0).get_gain());
    EXPECT_EQ(-5, st.carte.get_noeud(1).get_gain());
    EXPECT_EQ(0, st.carte.get_noeud(2).get_gain());
    EXPECT_EQ(1, st.carte.get_noeud(3).get_gain());
    EXPECT_EQ(2, st.carte.get_noeud(4).get_gain());
    EXPECT_EQ(3, st.carte.get_noeud(5).get_gain());
    EXPECT_EQ(10, st.carte.get_noeud(6).get_gain());
    EXPECT_EQ(-10, st.carte.get_noeud(7).get_gain());
    EXPECT_EQ(9, st.carte.get_noeud(8).get_gain());
    EXPECT_EQ(-100, st.carte.get_noeud(9).get_gain());
    EXPECT_EQ(100, st.carte.get_noeud(10).get_gain());
}

TEST_F(ApiTestSanteny, TestIdNoeuds) {
    const auto& st = api->game_state();
    EXPECT_EQ(0, st.carte.get_noeud(0).get_id());
    EXPECT_EQ(1, st.carte.get_noeud(1).get_id());
    EXPECT_EQ(10, st.carte.get_noeud(10).get_id());
}

TEST_F(ApiTestSanteny, TestIdNoeudsAretes) {
    const auto& st = api->game_state();
    EXPECT_EQ(0, st.carte.get_noeud(st.carte.get_arete(0).get_noeuds().first).get_id());
    EXPECT_EQ(1, st.carte.get_noeud(st.carte.get_arete(0).get_noeuds().second).get_id());
    EXPECT_EQ(0, st.carte.get_noeud(st.carte.get_arete(1).get_noeuds().first).get_id());
    EXPECT_EQ(2, st.carte.get_noeud(st.carte.get_arete(1).get_noeuds().second).get_id());
    EXPECT_EQ(1, st.carte.get_noeud(st.carte.get_arete(2).get_noeuds().first).get_id());
    EXPECT_EQ(5, st.carte.get_noeud(st.carte.get_arete(2).get_noeuds().second).get_id());
}

// YAKA : propriétaires arêtes prises