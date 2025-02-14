#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

import glob
import os.path
import shutil

from wafgenerator import generator_player_install


def options(opt):
    ...


def configure(cfg):
    cfg.load('compiler_cxx')
    cfg.env.append_value('INCLUDES', ['lib', 'src'])


def _copy_assets(source_dir, build_dir):
    assets = [
        'maps/santeny.toml'
    ]
    for asset in assets:
        print(os.path)
        src_path = os.path.join(source_dir, asset)
        dst_path = os.path.join(build_dir, os.path.basename(asset))
        try:
            shutil.copyfile(src_path, dst_path)
        except IOError as exception:
            print(exception)


def build(bld):
    bld.shlib(
        source='''
            src/action_capturer_arete.cc
            src/action_debug_arete.cc
            src/action_debug_position.cc
            src/api.cc
            src/arete.cc
            src/carte.cc
            src/carte_parser.cc
            src/contraction.cc
            src/entry.cc
            src/game_state.cc
            src/interface.cc
            src/noeud.cc
            src/rules.cc
        ''',
        defines=['MODULE_COLOR=ANSI_COL_BROWN', 'MODULE_NAME="rules"'],
        target='prologin2025',
        use=['stechec2'],
    )
    if not os.environ.get("WSCRIPT_SKIP_TESTS"):
        source_dir = bld.path.abspath()
        build_dir = os.path.join(bld.out_dir, os.path.relpath(source_dir, bld.top_dir))
        os.makedirs(build_dir, exist_ok=True)
        _copy_assets(source_dir, build_dir)

    abs_pattern = os.path.join(bld.path.abspath(), 'src/tests/test-*.cc')
    for test_src in glob.glob(abs_pattern):

        test_name = os.path.split(test_src)[-1]
        test_name = test_name[len("test-"):-(len(".cc"))]

        # Waf requires a relative path for the source
        src_relpath = os.path.relpath(test_src, bld.path.abspath())

        bld.program(
            features='gtest',
            source=src_relpath,
            target='prologin2025-test-{}'.format(test_name),
            use=['prologin2025', 'stechec2-utils'],
            includes=['.'],
            defines=['MODULE_COLOR=ANSI_COL_PURPLE',
                     'MODULE_NAME="prologin2025"'],
        )

    bld.install_files('${PREFIX}/share/stechec2/prologin2025', [
        'prologin2025.yml',
    ])

    generator_player_install(bld, 'prologin2025')
