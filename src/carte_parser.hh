// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2025 Association Prologin <association@prologin.org>

#pragma once

#include <filesystem>
#include <fstream>
#include <utility>
#include "carte.hh"

class CarteParser {
   public:
    CarteParser(std::filesystem::path path) : mapfile_(std::move(path)) {}

    [[nodiscard]] Carte Parse();

   private:
    std::filesystem::path mapfile_;
};
