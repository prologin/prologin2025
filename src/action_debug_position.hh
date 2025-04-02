// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#pragma once

#include <rules/action.hh>

#include "actions.hh"
#include "constant.hh"
#include "game_state.hh"

class ActionDebugPosition : public rules::Action<GameState>
{
public:
    ActionDebugPosition(position pos, caillou_debug caillou, int player_id)
        : pos_(pos)
        , caillou_(caillou)
        , player_id_(player_id)
    {
    }
    ActionDebugPosition() = default; // for register_action()

    int check(const GameState& st) const override;
    void apply_on(GameState* st) const override;

    void handle_buffer(utils::Buffer& buf) override
    {
        buf.handle(pos_);
        buf.handle(caillou_);
        buf.handle(player_id_);
    }

    uint32_t player_id() const override { return player_id_; };
    uint32_t id() const override { return ID_ACTION_DEBUG_POSITION; }

private:
    position pos_;
    caillou_debug caillou_;
    int player_id_;
};

