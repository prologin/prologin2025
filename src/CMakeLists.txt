set(prologin2025_src
    action_capturer_arete.cc
    action_debug_arete.cc
    action_debug_position.cc
    api.cc
    arete.cc
    carte.cc
    carte_parser.cc
    contraction.cc
    entry.cc
    game_state.cc
    interface.cc
    noeud.cc
    rules.cc
)

add_library(
    prologin2025
    SHARED
        ${prologin2025_src}
  )

target_link_libraries(
    prologin2025
    PUBLIC
        Stechec2::Stechec2
    )

target_include_directories(
    prologin2025
    PUBLIC
        $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/>
        $<INSTALL_INTERFACE:/>
    )

add_subdirectory(tests)
