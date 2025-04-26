set(tests_prologin2025_src
    test-api.cc
    test-capture-arete.cc
    test-carte.cc
    test-contraction.cc
    test-dump.cc
)

include_directories(..)

add_executable(
  tests_prologin2025
  ${tests_prologin2025_src}
  )

target_link_libraries(
  tests_prologin2025
  PRIVATE
    GTest::gtest_main
    prologin2025
  )

target_include_directories(
    tests_prologin2025
    PUBLIC
        $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/>
        $<INSTALL_INTERFACE:/>
    )

gtest_discover_tests(tests_prologin2025
  PROPERTIES ENVIRONMENT
    MAPS_DIR=${PROJECT_SOURCE_DIR}/maps
)
