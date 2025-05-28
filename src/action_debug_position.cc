// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "actions.hh"

int ActionDebugPosition::check(const GameState& st) const
{
    if (st.tour == -1)
        return A_DEJA_JOUE;
    if (caillou_ != PAS_DE_CAILLOU && caillou_ != CAILLOU_BLEU &&
        caillou_ != CAILLOU_JAUNE && caillou_ != CAILLOU_ROUGE &&
        caillou_ != CAILLOU_VERT)
        return COULEUR_INVALIDE;
    if (pos_.x < X_MIN || pos_.x > X_MAX || pos_.y < Y_MIN || pos_.y > Y_MAX)
        return POSITION_INVALIDE;
    return OK;
}

void ActionDebugPosition::apply_on(GameState* st) const
{
    st->debug_pos(pos_, caillou_);
}
