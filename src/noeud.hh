// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2025 Association Prologin <association@prologin.org>

#pragma once

#include <memory>
#include <vector>


class Noeud {
    std::unique_ptr<Noeud> representant;
    std::vector<std::unique_ptr<Noeud>> next;

public:
    Noeud(int id);
};