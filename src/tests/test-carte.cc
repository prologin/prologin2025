#include "../game_state.hh"
#include "test-helpers.hh"

TEST_F(ApiTestSanteny, TestTaille)
{
    const auto& st = api->game_state();
    EXPECT_EQ(18, st.carte.get_noeuds().size());
    EXPECT_EQ(10, st.carte.get_aretes().size());
}