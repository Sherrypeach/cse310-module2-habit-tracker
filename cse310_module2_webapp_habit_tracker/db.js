/**
 * Database helpers (SQLite)
 * This file focuses on data persistence and queries.
 *
 * Tables:
 * - habits(id, name, created_at)
 * - completions(id, habit_id, date)
 *
 * A completion row means a habit is "done" on a specific date.
 */

const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// Store the DB file inside the project folder so it's easy to submit and run.
const DB_PATH = path.join(__dirname, "habit-tracker.sqlite");

let db;

/**
 * Opens a SQLite connection.
 */
function openConnection() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

/**
 * Runs a SQL statement (no results).
 */
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this); // includes lastID and changes
    });
  });
}

/**
 * Runs a SQL query and returns all rows.
 */
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

/**
 * Creates tables if needed.
 */
async function initialize() {
  await openConnection();

  // Enable foreign keys in SQLite
  await run("PRAGMA foreign_keys = ON;");

  await run(`
    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      UNIQUE(habit_id, date),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
    );
  `);
}

/**
 * Adds a habit.
 */
async function createHabit(name) {
  const createdAt = new Date().toISOString();
  await run("INSERT INTO habits (name, created_at) VALUES (?, ?);", [name, createdAt]);
}

/**
 * Deletes a habit and any completions.
 * Because we used ON DELETE CASCADE, completions are removed automatically.
 */
async function deleteHabit(habitId) {
  await run("DELETE FROM habits WHERE id = ?;", [habitId]);
}

/**
 * Marks a habit as done for a date.
 * The UNIQUE constraint prevents duplicates.
 */
async function markHabitDone(habitId, date) {
  await run("INSERT OR IGNORE INTO completions (habit_id, date) VALUES (?, ?);", [habitId, date]);
}

/**
 * Returns habits plus a boolean is_done_for_today field.
 * This uses a LEFT JOIN to check if a completion exists for today.
 */
async function getHabitsWithTodayStatus(today) {
  const rows = await all(
    `
    SELECT
      h.id,
      h.name,
      h.created_at,
      CASE WHEN c.id IS NULL THEN 0 ELSE 1 END AS is_done
    FROM habits h
    LEFT JOIN completions c
      ON c.habit_id = h.id
     AND c.date = ?
    ORDER BY h.id DESC;
    `,
    [today]
  );

  // Convert numeric 0/1 to boolean for easier use in the view.
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    createdAt: r.created_at,
    isDone: r.is_done === 1
  }));
}

module.exports = {
  initialize,
  createHabit,
  deleteHabit,
  markHabitDone,
  getHabitsWithTodayStatus
};
