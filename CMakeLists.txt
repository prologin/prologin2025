cmake_minimum_required(VERSION 3.23)
project(prologin2025 LANGUAGES CXX)

set(game_src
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
)

find_package(Stechec2 REQUIRED)

if (BUILD_TESTING)
  find_package(GTest REQUIRED)
  include(CTest)
  include(GoogleTest)
  add_subdirectory(src/tests)
endif()

add_library(
    ${PROJECT_NAME}
    SHARED
        ${game_src}
  )

target_compile_definitions(${PROJECT_NAME}
    PUBLIC
        MODULE_COLOR=ANSI_COL_YELLOW
        MODULE_NAME="rules"
)

target_link_libraries(
    ${PROJECT_NAME}
    PUBLIC
        Stechec2::Stechec2
    )

target_include_directories(
    ${PROJECT_NAME}
    PUBLIC
        $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/>
        $<INSTALL_INTERFACE:/>
    )

install(TARGETS ${PROJECT_NAME} DESTINATION lib)
install(FILES ${PROJECT_NAME}.yml DESTINATION share/stechec2/${PROJECT_NAME})

