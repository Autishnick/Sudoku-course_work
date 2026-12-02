import { Router } from "express";
import * as gameManager from "../core/gameManager.js";
import * as database from "../services/database.js";
import { createPdfReport } from "../services/pdfGenerator.js";
import { formatReportAsHtml } from "../services/reportGenerator.js";

const router = Router();

function isValidBoard(board) {
  if (!Array.isArray(board) || board.length !== 9) return false;
  return board.every(
    (row) =>
      Array.isArray(row) &&
      row.length === 9 &&
      row.every((cell) => Number.isInteger(cell) && cell >= 0 && cell <= 9)
  );
}

router.get("/status", (req, res) => {
  const status = gameManager.getSolverStatus();
  if (!status) {
    return res
      .status(500)
      .json({ detail: "C++ 'sudoku_solver' module not loaded" });
  }
  return res.json({ cpp_module_loaded: true });
});

router.post("/generate", async (req, res) => {
  const { difficulty } = req.body ?? {};
  if (typeof difficulty !== "string" || !difficulty.trim()) {
    return res.status(422).json({ detail: "Invalid difficulty" });
  }

  const puzzle = await gameManager.generateNewPuzzle(difficulty);
  if (!puzzle) {
    return res
      .status(500)
      .json({ detail: "Failed to generate puzzle. C++ module error." });
  }

  const solution = await gameManager.solvePuzzle(puzzle);
  if (!solution) {
    return res
      .status(500)
      .json({ detail: "Generated puzzle has no solution. C++ module error." });
  }

  const gameId = database.createNewGame(puzzle);
  return res.json({ game_id: gameId, puzzle, solution });
});

router.post("/solve", async (req, res) => {
  const { board } = req.body ?? {};
  if (!isValidBoard(board)) {
    return res.status(422).json({ detail: "Invalid board format" });
  }

  const solution = await gameManager.solvePuzzle(board);
  if (!solution) {
    return res.status(500).json({
      detail: "Failed to solve puzzle. C++ module error or no solution.",
    });
  }
  return res.json({ solution });
});

router.post("/save", (req, res) => {
  const { game_id, current_board, name } = req.body ?? {};
  if (
    !Number.isInteger(game_id) ||
    !isValidBoard(current_board) ||
    typeof name !== "string"
  ) {
    return res.status(422).json({ detail: "Invalid save request payload" });
  }

  const { success, message } = database.saveGameState(
    game_id,
    current_board,
    name
  );
  if (!success) {
    return res.status(404).json({ detail: message });
  }
  return res.json({ message: "Game saved successfully" });
});

router.get("/load_by_name/:name", async (req, res) => {
  const { name } = req.params;
  const gameData = database.loadGameByName(name);

  if (!gameData) {
    return res.status(404).json({ detail: "Game not found with that name" });
  }

  const solution = await gameManager.solvePuzzle(gameData.initial_board);
  if (!solution) {
    return res.status(500).json({
      detail: "Could not solve the initial board to get solution.",
    });
  }

  return res.json({ ...gameData, solution });
});

router.post("/finish", (req, res) => {
  const { game_id, final_board } = req.body ?? {};
  if (!Number.isInteger(game_id) || !isValidBoard(final_board)) {
    return res.status(422).json({ detail: "Invalid finish request payload" });
  }

  const success = database.finishGame(game_id, final_board);
  if (!success) {
    return res
      .status(404)
      .json({ detail: "Game not found or already completed" });
  }
  return res.json({ message: "Game completed and logged for reporting." });
});

router.get("/saves", (req, res) => {
  const gamesInfo = database.getAllSavesInfo();
  return res.json({ saves: gamesInfo });
});

router.delete("/delete/:name", (req, res) => {
  const { name } = req.params;
  const success = database.deleteGameByName(name);
  if (!success) {
    return res.status(404).json({ detail: "Game not found with that name" });
  }
  return res.json({ message: "Game deleted successfully" });
});

router.get("/report/html", (req, res) => {
  const gamesList = database.getAllReports();
  const htmlContent = formatReportAsHtml(gamesList);
  res.type("text/html; charset=utf-8").send(htmlContent);
});

router.get("/report/pdf", async (req, res, next) => {
  try {
    const games = database.getAllReports();
    const pdfBuffer = await createPdfReport(games);
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=sudoku_report.pdf",
    });
    return res.send(pdfBuffer);
  } catch (err) {
    return next(err);
  }
});

router.post("/start_custom_game", async (req, res) => {
  const { board } = req.body ?? {};
  if (!isValidBoard(board)) {
    return res.status(422).json({ detail: "Invalid board format" });
  }

  const solution = await gameManager.solvePuzzle(board);
  if (!solution) {
    return res.status(400).json({ detail: "This puzzle is unsolvable." });
  }

  const solutionCount = await gameManager.countPuzzleSolutions(board);
  if (solutionCount > 1) {
    return res.status(400).json({
      detail: "This puzzle has multiple solutions. Please provide more clues.",
    });
  }

  const gameId = database.createNewGame(board);
  return res.json({ game_id: gameId, puzzle: board, solution });
});

export default router;

