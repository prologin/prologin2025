#include "test-helpers.hh"

TEST_F(ApiTestSanteny, TestApiMoiAdversaire)
{
    ASSERT_EQ(api->moi(), 0);
    ASSERT_EQ(api->adversaire(), 1);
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

  //TODO ?
}

TEST_F(ApiTestSanteny, TestApiDebugArete)
{
  EXPECT_EQ(api->debug_arete(1, CAILLOU_BLEU), OK);
  EXPECT_EQ(api->debug_arete(1, CAILLOU_JAUNE), OK);
  EXPECT_EQ(api->debug_arete(1, CAILLOU_ROUGE), OK);
  EXPECT_EQ(api->debug_arete(1, CAILLOU_VERT), OK);
  EXPECT_EQ(api->debug_arete(1, PAS_DE_CAILLOU), OK);

  //TODO ?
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
  for (int i = 0; i < 1000 ; i++)
  {
    ASSERT_TRUE(api->constante_k() >= 0);
    ASSERT_TRUE(api->constante_k() <= 42);
  }
}


//TODO historique
//TODO capturer arete
//TODO tester invalide
//TODO tester info_noeud apres fusion