import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLI_FILENAME = process.platform === "win32" ? "sudoku_cli.exe" : "sudoku_cli";
const CLI_PATH = path.resolve(__dirname, "../../cpp_module", CLI_FILENAME);

/**
 * Checks whether the compiled C++ CLI binary is available.
 */
export function getSolverStatus() {
  return fs.existsSync(CLI_PATH);
}

function runCli(args, stdinText = null) {
  return new Promise((resolve, reject) => {
    if (!getSolverStatus()) {
      reject(new Error(`C++ CLI binary not found at ${CLI_PATH}`));
      return;
    }

    const child = spawn(CLI_PATH, args, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", (err) => {
      reject(err);
    });

    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr.trim() || `sudoku_cli exited with code ${code}`));
        return;
      }
      resolve(stdout.trim());
    });

    if (stdinText !== null) {
      child.stdin.write(stdinText);
    }
    child.stdin.end();
  });
}

/**
 * Calls the C++ CLI to generate a new Sudoku puzzle.
 */
export async function generateNewPuzzle(difficulty) {
  if (!getSolverStatus()) {
    return null;
  }
  try {
    const output = await runCli(["generate", String(difficulty || "easy")]);
    return JSON.parse(output);
  } catch (err) {
    console.error("generateNewPuzzle error:", err.message);
    return null;
  }
}

/**
 * Calls the C++ CLI to solve a Sudoku board.
 */
export async function solvePuzzle(board) {
  if (!getSolverStatus()) {
    return null;
  }
  try {
    const output = await runCli(["solve"], JSON.stringify(board));
    return JSON.parse(output);
  } catch (err) {
    console.error("solvePuzzle error:", err.message);
    return null;
  }
}

/**
 * Calls the C++ CLI to count solutions (capped at 2) for a Sudoku board.
 */
export async function countPuzzleSolutions(board) {
  if (!getSolverStatus()) {
    return 0;
  }
  try {
    const output = await runCli(["count"], JSON.stringify(board));
    const count = Number.parseInt(output, 10);
    return Number.isNaN(count) ? 0 : count;
  } catch (err) {
    console.error("countPuzzleSolutions error:", err.message);
    return 0;
  }
}

