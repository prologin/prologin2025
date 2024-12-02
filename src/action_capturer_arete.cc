// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#include "actions.hh"

// Ray-casting algorithm
bool is_noeud_in_polygon(const Noeud& p, const std::vector<Noeud>& polygon) {
    int crossings = 0;
    ssize_t n = polygon.size();
    auto [px, py] = p.get_coord();

    for (ssize_t i = 0; i < n; ++i) {
        const Noeud& a = polygon[i];
        const Noeud& b = polygon[(i + 1) % n];

        auto [ax, ay] = a.get_coord();
        auto [bx, by] = b.get_coord();

        if ((ay > py) != (by > py)) {
            double intersectionX = ax + (py - ay) * (bx - ax) / (by - ay);

            if (intersectionX >= px) {
                crossings++;
            }
        }
    }

    return (crossings % 2) != 0;
}

int ActionCapturerArete::check(const GameState& st) const
{
    // FIXME
    return 0;
}

void ActionCapturerArete::apply_on(GameState* st) const
{
    // FIXME
}
