import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.resolve(__dirname, "../../sudoku_games.db");

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    start_time TEXT,
    end_time TEXT,
    initial_board TEXT,
    current_board TEXT,
    status TEXT DEFAULT 'in_progress'
  );
  CREATE INDEX IF NOT EXISTS ix_games_id ON games (id);
  CREATE UNIQUE INDEX IF NOT EXISTS ix_games_name ON games (name);
`);

/**
 * Normalizes both SQLAlchemy naive UTC strings ("YYYY-MM-DD HH:MM:SS.ffffff")
 * and ISO-8601 strings into standard UTC ISO strings.
 */
export function parseUtcDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const str = String(value).trim();
  const normalized = str.includes("T") ? str : str.replace(" ", "T");
  const withZone = /([Zz]|[+-]\d{2}:\d{2})$/.test(normalized)
    ? normalized
    : `${normalized}Z`;
  const date = new Date(withZone);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function createNewGame(initialBoard) {
  const now = new Date().toISOString();
  const serialized = JSON.stringify(initialBoard);
  const stmt = db.prepare(`
    INSERT INTO games (start_time, initial_board, current_board, status)
    VALUES (?, ?, ?, 'in_progress')
  `);
  const result = stmt.run(now, serialized, serialized);
  return Number(result.lastInsertRowid);
}

export function saveGameState(gameId, currentBoard, name) {
  const existing = db
    .prepare("SELECT id FROM games WHERE name = ? AND id != ?")
    .get(name, gameId);

  if (existing) {
    return { success: false, message: "Name already taken" };
  }

  const game = db
    .prepare("SELECT id, status FROM games WHERE id = ?")
    .get(gameId);

  if (game && game.status === "in_progress") {
    db.prepare(
      "UPDATE games SET name = ?, current_board = ? WHERE id = ?"
    ).run(name, JSON.stringify(currentBoard), gameId);
    return { success: true, message: "Game saved" };
  }

  return { success: false, message: "Game not found or already completed" };
}

export function loadGameByName(name) {
  const game = db
    .prepare(
      "SELECT id, initial_board, current_board, status FROM games WHERE name = ?"
    )
    .get(name);

  if (!game) return null;

  return {
    id: game.id,
    initial_board: JSON.parse(game.initial_board),
    current_board: JSON.parse(game.current_board),
    status: game.status,
  };
}

export function finishGame(gameId, finalBoard) {
  const game = db
    .prepare("SELECT id, status FROM games WHERE id = ?")
    .get(gameId);

  if (game && game.status === "in_progress") {
    const now = new Date().toISOString();
    db.prepare(
      "UPDATE games SET current_board = ?, status = 'completed', end_time = ? WHERE id = ?"
    ).run(JSON.stringify(finalBoard), now, gameId);
    return true;
  }
  return false;
}

export function getAllSavesInfo() {
  const rows = db
    .prepare(
      "SELECT name, start_time, status FROM games WHERE name IS NOT NULL ORDER BY start_time DESC"
    )
    .all();

  return rows.map((row) => {
    const parsed = parseUtcDate(row.start_time);
    return {
      name: row.name,
      start_time: parsed ? parsed.toISOString() : row.start_time,
      status: row.status,
    };
  });
}

export function deleteGameByName(name) {
  const result = db.prepare("DELETE FROM games WHERE name = ?").run(name);
  return result.changes > 0;
}

export function getAllReports() {
  const rows = db
    .prepare(
      "SELECT id, name, start_time, end_time, status FROM games WHERE status = 'completed' ORDER BY end_time DESC"
    )
    .all();

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    start_time: parseUtcDate(row.start_time),
    end_time: parseUtcDate(row.end_time),
    status: row.status,
  }));
}

