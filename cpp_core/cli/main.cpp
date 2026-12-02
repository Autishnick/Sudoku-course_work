#include <cctype>
#include <iostream>
#include <string>
#include <vector>

#include "board.h"
#include "generator.h"
#include "solver.h"

namespace {

void print_board_json(const Board& board) {
    std::cout << '[';
    for (int r = 0; r < N; ++r) {
        if (r > 0) std::cout << ',';
        std::cout << '[';
        for (int c = 0; c < N; ++c) {
            if (c > 0) std::cout << ',';
            std::cout << board[r][c];
        }
        std::cout << ']';
    }
    std::cout << "]\n";
}

bool read_board_from_stdin(Board& board) {
    std::string input(
        (std::istreambuf_iterator<char>(std::cin)),
        std::istreambuf_iterator<char>()
    );

    std::vector<int> values;
    values.reserve(N * N);

    for (std::size_t i = 0; i < input.size(); ++i) {
        unsigned char ch = static_cast<unsigned char>(input[i]);
        if (ch == '-') {
            return false;
        }
        if (std::isdigit(ch)) {
            int val = ch - '0';
            if (i + 1 < input.size() && std::isdigit(static_cast<unsigned char>(input[i + 1]))) {
                return false;
            }
            values.push_back(val);
        }
    }

    if (values.size() != N * N) {
        return false;
    }

    board.assign(N, std::vector<int>(N, 0));
    for (int r = 0; r < N; ++r) {
        for (int c = 0; c < N; ++c) {
            board[r][c] = values[r * N + c];
        }
    }
    return true;
}

}  // namespace

int main(int argc, char* argv[]) {
    if (argc < 2) {
        std::cerr << "Usage: sudoku_cli <generate <difficulty> | solve | count>\n";
        return 1;
    }

    std::string command = argv[1];

    if (command == "generate") {
        std::string difficulty = (argc >= 3) ? argv[2] : "easy";
        Board puzzle = generate_puzzle_function(difficulty);
        print_board_json(puzzle);
        return 0;
    }

    if (command == "solve") {
        Board board;
        if (!read_board_from_stdin(board)) {
            std::cerr << "Invalid board input\n";
            return 1;
        }
        if (solve_puzzle_function(board)) {
            print_board_json(board);
        } else {
            std::cout << "null\n";
        }
        return 0;
    }

    if (command == "count") {
        Board board;
        if (!read_board_from_stdin(board)) {
            std::cerr << "Invalid board input\n";
            return 1;
        }
        std::cout << count_solutions(board) << '\n';
        return 0;
    }

    std::cerr << "Unknown command: " << command << '\n';
    return 1;
}

