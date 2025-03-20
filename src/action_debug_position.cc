// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "actions.hh"

int ActionDebugPosition::check(const GameState& st) const {
    return OK;
}

void ActionDebugPosition::apply_on(GameState* st) const {
    st->debug_pos(pos_, caillou_);
}
