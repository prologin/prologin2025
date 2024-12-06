#include "../game_state.hh"
#include "test-helpers.hh"


TEST_F(ApiTestSanteny, TestPriseAreteValide)
{
    auto& st = api->game_state();
    st.joueur_actuel = JOUEUR_1;
    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), PERSONNE);
    ASSERT_EQ(api->capturer_arete(0), OK);
    ASSERT_EQ(st.carte.get_arete(0).get_proprietaire(), JOUEUR_1);
}

//YAKA : prendre une arete libre (vérifier prise), prendre une arete prise (vérifier qu'elle n'a pas été prise)
//YAKA : prendre une deuxième arete, prendre un cycle simple (rien dedans)
//YAKA : prendre un cycle avec des noeuds dedans
//YAKA : vérifier prendre 1 arete puis 1 arete de couleurs correctes
//YAKA : vérifier prendre 1 arete puis 1 arete de couleurs incorectes