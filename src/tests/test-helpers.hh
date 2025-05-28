// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <filesystem>
#include <fstream>

#include <gtest/gtest.h>

#include <rules/player.hh>

#include "../api.hh"
#include "../game_state.hh"
#include "../rules.hh"

namespace {
template <typename... Ts>
rules::Players make_players(Ts&&... ids) {
    rules::Players players;
    (players.add(
         std::make_shared<rules::Player>(std::forward<Ts>(ids), rules::PLAYER)),
     ...);
    return players;
}

}  // namespace

class ApiTestSanteny : public ::testing::Test {
   public:
   protected:
    constexpr static int PLAYER_ID_1 = 0;
    constexpr static int PLAYER_ID_2 = 1;

    void SetUp() override {
        utils::Logger::get().level() = utils::Logger::DEBUG_LEVEL;
        const auto players = make_players(PLAYER_ID_1, PLAYER_ID_2);
        auto maps = resolve_maps_path() / "santeny.toml";

        if (!std::filesystem::exists(maps)) {
            throw std::runtime_error(std::filesystem::absolute(maps).string() + " doesn't exists");
        }

        auto st = std::make_unique<GameState>(players, maps);
        st->tour = 0;
        api = std::make_unique<Api>(std::move(st), players[0]);
    }

    std::unique_ptr<Api> api;
private:
    std::filesystem::path resolve_maps_path() {
        // MAPS_DIR is environnement variable set by cmake/ctest
        const char *maps_dir = getenv("MAPS_DIR");
        if (maps_dir == nullptr) {
            return std::filesystem::current_path();
        }
        return maps_dir;
    }
};
