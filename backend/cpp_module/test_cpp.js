import assert from "node:assert/strict";
import {
  countPuzzleSolutions,
  generateNewPuzzle,
  getSolverStatus,
  solvePuzzle,
} from "../src/core/gameManager.js";

console.log("--- C++ CLI Module Check ---");
assert.equal(getSolverStatus(), true, "C++ CLI binary should exist");

const testBoard = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const solved = await solvePuzzle(testBoard);
assert.ok(Array.isArray(solved) && solved.length === 9, "Solved board should be 9x9");
console.log("Solved board row 0:", solved[0]);

const count = await countPuzzleSolutions(testBoard);
assert.equal(count, 1, "Classic test board should have exactly 1 solution");
console.log("Solution count:", count);

const easyPuzzle = await generateNewPuzzle("easy");
assert.ok(Array.isArray(easyPuzzle) && easyPuzzle.length === 9, "Generated puzzle should be 9x9");
console.log("Generated easy puzzle row 0:", easyPuzzle[0]);

console.log("--- Test Complete ---");

