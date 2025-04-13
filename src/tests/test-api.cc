#include "test-helpers.hh"

TEST_F(ApiTestSanteny, TestApiMoiAdversaire)
{
    ASSERT_EQ(api->moi(), 1);
    ASSERT_EQ(api->adversaire(), 2);
}

TEST_F(ApiTestSanteny, TestApiInfoNoeudValide)
{
    ASSERT_EQ(api->info_noeud(0).id_noeud, 0);
    ASSERT_EQ(api->info_noeud(0).pos.x, 1);
    ASSERT_EQ(api->info_noeud(0).pos.y, 3);
    ASSERT_EQ(api->info_noeud(0).couleur_noeud, 0);
    ASSERT_EQ(api->info_noeud(0).id_repr, 0);
    ASSERT_EQ(api->info_noeud(0).gain, 5);

    ASSERT_EQ(api->info_noeud(1).id_noeud, 1);
    ASSERT_EQ(api->info_noeud(1).pos.x, 3);
    ASSERT_EQ(api->info_noeud(1).pos.y, 3);
    ASSERT_EQ(api->info_noeud(1).couleur_noeud, 1);
    ASSERT_EQ(api->info_noeud(1).id_repr, 1);
    ASSERT_EQ(api->info_noeud(1).gain, -5);

    ASSERT_EQ(api->info_noeud(2).id_noeud, 2);
    ASSERT_EQ(api->info_noeud(2).pos.x, 0);
    ASSERT_EQ(api->info_noeud(2).pos.y, 2);
    ASSERT_EQ(api->info_noeud(2).couleur_noeud, 0);
    ASSERT_EQ(api->info_noeud(2).id_repr, 2);
    ASSERT_EQ(api->info_noeud(2).gain, 0);

    ASSERT_EQ(api->info_noeud(10).id_noeud, 10);
    ASSERT_EQ(api->info_noeud(10).pos.x, 1);
    ASSERT_EQ(api->info_noeud(10).pos.y, -2);
    ASSERT_EQ(api->info_noeud(10).couleur_noeud, 1);
    ASSERT_EQ(api->info_noeud(10).id_repr, 10);
    ASSERT_EQ(api->info_noeud(10).gain, 100);
}

TEST_F(ApiTestSanteny, TestApiInfoNoeudInvalide)
{
    ASSERT_EQ(api->info_noeud(-1).id_noeud, -1);
    ASSERT_EQ(api->info_noeud(-1).pos.x, 0);
    ASSERT_EQ(api->info_noeud(-1).pos.y, 0);
    ASSERT_EQ(api->info_noeud(-1).couleur_noeud, -1);
    ASSERT_EQ(api->info_noeud(-1).id_repr, -1);
    ASSERT_EQ(api->info_noeud(-1).gain, 0);

    ASSERT_EQ(api->info_noeud(11).id_noeud, -1);
    ASSERT_EQ(api->info_noeud(11).pos.x, 0);
    ASSERT_EQ(api->info_noeud(11).pos.y, 0);
    ASSERT_EQ(api->info_noeud(11).couleur_noeud, -1);
    ASSERT_EQ(api->info_noeud(11).id_repr, -1);
    ASSERT_EQ(api->info_noeud(11).gain, 0);
}

TEST_F(ApiTestSanteny, TestApiInfoAreteValide)
{
    ASSERT_EQ(api->info_arete(0).id_arete, 0);
    ASSERT_EQ(api->info_arete(0).bout_0, 0);
    ASSERT_EQ(api->info_arete(0).bout_1, 1);
    ASSERT_EQ(api->info_arete(0).couleur_arete, 1);

    ASSERT_EQ(api->info_arete(1).id_arete, 1);
    EXPECT_EQ(api->info_arete(1).bout_0, 0);
    EXPECT_EQ(api->info_arete(1).bout_1, 2);
    EXPECT_EQ(api->info_arete(1).couleur_arete, 0);

    ASSERT_EQ(api->info_arete(2).id_arete, 2);
    EXPECT_EQ(api->info_arete(2).bout_0, 1);
    EXPECT_EQ(api->info_arete(2).bout_1, 5);
    EXPECT_EQ(api->info_arete(2).couleur_arete, 0);

    ASSERT_EQ(api->info_arete(17).id_arete, 17);
    EXPECT_EQ(api->info_arete(17).bout_0, 9);
    EXPECT_EQ(api->info_arete(17).bout_1, 10);
    EXPECT_EQ(api->info_arete(17).couleur_arete, 1);
}

TEST_F(ApiTestSanteny, TestApiInfoAreteInvalide)
{
    ASSERT_EQ(api->info_arete(-1).id_arete, -1);
    ASSERT_EQ(api->info_arete(-1).bout_0, -1);
    ASSERT_EQ(api->info_arete(-1).bout_1, -1);
    ASSERT_EQ(api->info_arete(-1).couleur_arete, -1);

    ASSERT_EQ(api->info_arete(18).id_arete, -1);
    ASSERT_EQ(api->info_arete(18).bout_0, -1);
    ASSERT_EQ(api->info_arete(18).bout_1, -1);
    ASSERT_EQ(api->info_arete(18).couleur_arete, -1);
}

TEST_F(ApiTestSanteny, TestApiInfoCarte)
{
    ASSERT_EQ(api->info_carte().noeuds.size(), 11);
    ASSERT_EQ(api->info_carte().aretes.size(), 18);

    ASSERT_EQ(api->info_carte().aretes[0].id_arete, 0);
    ASSERT_EQ(api->info_carte().aretes[0].bout_0, 0);
    ASSERT_EQ(api->info_carte().aretes[0].bout_1, 1);
    ASSERT_EQ(api->info_carte().aretes[0].couleur_arete, 1);

    ASSERT_EQ(api->info_carte().noeuds[0].id_noeud, 0);
    ASSERT_EQ(api->info_carte().noeuds[0].pos.x, 1);
    ASSERT_EQ(api->info_carte().noeuds[0].pos.y, 3);
    ASSERT_EQ(api->info_carte().noeuds[0].couleur_noeud, 0);
    ASSERT_EQ(api->info_carte().noeuds[0].id_repr, 0);
    ASSERT_EQ(api->info_carte().noeuds[0].gain, 5);
}

TEST_F(ApiTestSanteny, TestApiScore)
{
    EXPECT_EQ(api->score(0), -1);
    EXPECT_EQ(api->score(1), 0);
    EXPECT_EQ(api->score(2), 0);
    EXPECT_EQ(api->score(3), -1);
}

TEST_F(ApiTestSanteny, TestApiDebugPosition)
{
    position pos;
    pos = {0, 0};
    EXPECT_EQ(api->debug_position(pos, CAILLOU_BLEU), OK);
    EXPECT_EQ(api->debug_position(pos, CAILLOU_JAUNE), OK);
    EXPECT_EQ(api->debug_position(pos, CAILLOU_ROUGE), OK);
    EXPECT_EQ(api->debug_position(pos, CAILLOU_VERT), OK);
    EXPECT_EQ(api->debug_position(pos, PAS_DE_CAILLOU), OK);

    // TODO ?
}

TEST_F(ApiTestSanteny, TestApiDebugArete)
{
    EXPECT_EQ(api->debug_arete(1, CAILLOU_BLEU), OK);
    EXPECT_EQ(api->debug_arete(1, CAILLOU_JAUNE), OK);
    EXPECT_EQ(api->debug_arete(1, CAILLOU_ROUGE), OK);
    EXPECT_EQ(api->debug_arete(1, CAILLOU_VERT), OK);
    EXPECT_EQ(api->debug_arete(1, PAS_DE_CAILLOU), OK);

    // TODO ?
}

TEST_F(ApiTestSanteny, TestApiConstanteK)
{
    EXPECT_EQ(api->constante_k(), 36);
    EXPECT_EQ(api->constante_k(), 13);
    EXPECT_EQ(api->constante_k(), 35);
    EXPECT_EQ(api->constante_k(), 16);
    EXPECT_EQ(api->constante_k(), 42);
    EXPECT_EQ(api->constante_k(), 2);
    EXPECT_EQ(api->constante_k(), 32);
    EXPECT_EQ(api->constante_k(), 21);
    EXPECT_EQ(api->constante_k(), 30);
    EXPECT_EQ(api->constante_k(), 23);
    for (int i = 0; i < 1000; i++)
        {
            ASSERT_TRUE(api->constante_k() >= 0);
            ASSERT_TRUE(api->constante_k() <= 42);
        }
}

TEST_F(ApiTestSanteny, TestApiTour)
{
    EXPECT_EQ(api->tour_actuel(), -1);
}

TEST_F(ApiTestSanteny, TestApiHistorique)
{
    EXPECT_EQ(api->historique().size(), 0);
    EXPECT_EQ(api->debug_arete(1, CAILLOU_JAUNE), OK);
    EXPECT_EQ(api->historique().size(), 0);
    EXPECT_EQ(api->capturer_arete(0), OK);
    EXPECT_EQ(api->historique().size(), 1);
    EXPECT_EQ(api->capturer_arete(0), A_DEJA_JOUE);
    EXPECT_EQ(api->historique().size(), 1);
}

TEST_F(ApiTestSanteny, TestApiCapturerArete)
{
    EXPECT_EQ(api->capturer_arete(18), ARETE_INVALIDE);
    EXPECT_EQ(api->capturer_arete(-1), ARETE_INVALIDE);
    EXPECT_EQ(api->capturer_arete(0), OK);
    EXPECT_EQ(api->game_state().couleurs_a_jouer.first, -1);
    EXPECT_EQ(api->game_state().couleurs_a_jouer.second, -1);
}

TEST_F(ApiTestSanteny, TestApiEstUnCycle)
{
    // petit
    std::vector c1{2, 4, 6, 5};
    EXPECT_TRUE(api->est_un_cycle(c1));
    std::vector c2{2, 4, 5, 6};
    EXPECT_FALSE(api->est_un_cycle(c2));

    // grand
    std::vector c3{2, 0, 1, 8, 10, 6, 4};
    EXPECT_TRUE(api->est_un_cycle(c3));
    std::vector c4{2, 1, 0, 8, 10, 6, 4};
    EXPECT_FALSE(api->est_un_cycle(c4));
}

TEST_F(ApiTestSanteny, TestApiDansCycle)
{
    std::vector c1{2, 4, 6, 5};
    EXPECT_TRUE(api->dans_cycle(2, c1));
    EXPECT_TRUE(api->dans_cycle(4, c1));
    EXPECT_TRUE(api->dans_cycle(5, c1));
    EXPECT_FALSE(api->dans_cycle(7, c1));

    std::vector c2{2, 4, 5, 6};
    EXPECT_FALSE(api->dans_cycle(2, c2));

    std::vector c3{2, 0, 1, 8, 10, 6, 4};
    EXPECT_TRUE(api->dans_cycle(2, c3));
    EXPECT_TRUE(api->dans_cycle(4, c3));
    EXPECT_TRUE(api->dans_cycle(5, c3));
    EXPECT_FALSE(api->dans_cycle(9, c3));

    std::vector c4{2, 1, 0, 8, 10, 6, 4};
    EXPECT_FALSE(api->dans_cycle(5, c4));
}

TEST_F(ApiTestSanteny, TestApiDehorsCycle)
{
    std::vector c1{2, 4, 6, 5};
    EXPECT_FALSE(api->dehors_cycle(2, c1));
    EXPECT_FALSE(api->dehors_cycle(4, c1));
    EXPECT_FALSE(api->dehors_cycle(5, c1));
    EXPECT_TRUE(api->dehors_cycle(7, c1));

    std::vector c2{2, 4, 5, 6};
    EXPECT_TRUE(api->dehors_cycle(2, c2));

    std::vector c3{2, 0, 1, 8, 10, 6, 4};
    EXPECT_FALSE(api->dehors_cycle(2, c3));
    EXPECT_FALSE(api->dehors_cycle(4, c3));
    EXPECT_FALSE(api->dehors_cycle(5, c3));
    EXPECT_TRUE(api->dehors_cycle(9, c3));

    std::vector c4{2, 1, 0, 8, 10, 6, 4};
    EXPECT_TRUE(api->dehors_cycle(5, c4));
}

TEST_F(ApiTestSanteny, TestApiAretesLibres)
{
    EXPECT_EQ(api->aretes_libres().size(), 18);
}

TEST_F(ApiTestSanteny, TestApiAretesAJouer)
{
    EXPECT_EQ(api->aretes_a_jouer({0, 0}).size(), 5);
    int a;
    a = api->aretes_a_jouer({0, 0})[0].id_arete;
    EXPECT_EQ(a, 1);
    a = api->aretes_a_jouer({0, 0})[1].id_arete;
    EXPECT_EQ(a, 2);
    a = api->aretes_a_jouer({0, 0})[4].id_arete;
    EXPECT_EQ(a, 14);

    EXPECT_EQ(api->aretes_a_jouer({0, 1}).size(), 14);
}

TEST_F(ApiTestSanteny, TestApiAretesDuNoeud)
{
    EXPECT_EQ(api->aretes_du_noeud(0).size(), 2);
    EXPECT_EQ(api->aretes_du_noeud(0)[0].id_arete, 0);
    EXPECT_EQ(api->aretes_du_noeud(0)[1].id_arete, 1);
    EXPECT_EQ(api->aretes_du_noeud(5).size(), 5);
}

TEST_F(ApiTestSanteny, TestApiAretesLibres)
{
    EXPECT_EQ(api->aretes_libres().size(), 18);
}

TEST_F(ApiTestSanteny, TestApiAretesAJouer)
{
    EXPECT_EQ(api->aretes_a_jouer({0, 0}).size(), 5);
    int a;
    a = api->aretes_a_jouer({0, 0})[0].id_arete;
    EXPECT_EQ(a, 1);
    a = api->aretes_a_jouer({0, 0})[1].id_arete;
    EXPECT_EQ(a, 2);
    a = api->aretes_a_jouer({0, 0})[4].id_arete;
    EXPECT_EQ(a, 14);

    EXPECT_EQ(api->aretes_a_jouer({0, 1}).size(), 14);
}

TEST_F(ApiTestSanteny, TestApiAretesDuNoeud)
{
    EXPECT_EQ(api->aretes_du_noeud(0).size(), 2);
    EXPECT_EQ(api->aretes_du_noeud(0)[0].id_arete, 0);
    EXPECT_EQ(api->aretes_du_noeud(0)[1].id_arete, 1);
    EXPECT_EQ(api->aretes_du_noeud(5).size(), 5);
}

TEST_F(ApiTestSanteny, TestApiTour)
{
    EXPECT_EQ(api->tour_actuel(), -1);
}

TEST_F(ApiTestSanteny, TestApiHistorique)
{
    EXPECT_EQ(api->historique().size(), 0);
    EXPECT_EQ(api->debug_arete(1, CAILLOU_JAUNE), OK);
    EXPECT_EQ(api->historique().size(), 0);
    EXPECT_EQ(api->capturer_arete(0), OK);
    EXPECT_EQ(api->historique().size(), 1);
    EXPECT_EQ(api->capturer_arete(0), A_DEJA_JOUE);
    EXPECT_EQ(api->historique().size(), 1);
}

TEST_F(ApiTestSanteny, TestApiCapturerArete) {}

// TODO tester invalide
// TODO tester info_noeud apres fusion
// TODO tester les aretes libres dans un cas plus complexe (avec des couleurs
// (pas -1, -1))
