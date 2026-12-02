cmake_minimum_required(VERSION 3.15)
project(sudoku_core)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(
    sudoku_cli
    src/board.cpp
    src/solver.cpp
    src/generator.cpp
    cli/main.cpp
)

target_include_directories(
    sudoku_cli
    PRIVATE
    include
)
