/**
 * CSE 310 – Applied Programming (Web Apps Module)
 * Module #2 Project: Habit Tracker (Express + SQLite + EJS)
 *
 * What this app does:
 * - Shows a dashboard of habits
 * - Lets you add habits
 * - Lets you mark a habit as done for "today"
 * - Lets you delete habits
 *
 * This file focuses on the web server, routing, and input validation.
 */

const path = require("path");
const express = require("express");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// ----- Middleware -----
// Parse form data
app.use(express.urlencoded({ extended: false }));

// Serve static assets (CSS)
app.use(express.static(path.join(__dirname, "public")));

// Use EJS for server-rendered pages
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ----- Helper functions -----

/**
 * Returns today's date in YYYY-MM-DD format (local time).
 * We store dates as strings to keep the project simple.
 */
function getTodayISODate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Very small validation for habit names.
 * - must exist
 * - must not be too long
 */
function validateHabitName(name) {
  if (!name) return "Habit name is required.";
  const trimmed = name.trim();
  if (trimmed.length < 2) return "Habit name must be at least 2 characters.";
  if (trimmed.length > 40) return "Habit name must be 40 characters or less.";
  return null;
}

// ----- Routes -----

/**
 * Home (Dashboard)
 * Displays habits and their completion status for today.
 */
app.get("/", async (req, res) => {
  try {
    const today = getTodayISODate();
    const habits = await db.getHabitsWithTodayStatus(today);

    // Render the dashboard page
    res.render("index", { today, habits, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error loading dashboard.");
  }
});

/**
 * Create a new habit
 */
app.post("/habits", async (req, res) => {
  const name = req.body.name;
  const validationError = validateHabitName(name);

  if (validationError) {
    // If invalid, re-render dashboard with error message
    const today = getTodayISODate();
    const habits = await db.getHabitsWithTodayStatus(today);
    return res.status(400).render("index", { today, habits, error: validationError });
  }

  try {
    await db.createHabit(name.trim());
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error creating habit.");
  }
});

/**
 * Mark habit as done for today.
 * Using POST keeps it simple and avoids accidental completion from links.
 */
app.post("/habits/:id/done", async (req, res) => {
  try {
    const habitId = Number(req.params.id);
    if (!Number.isInteger(habitId) || habitId <= 0) {
      return res.status(400).send("Invalid habit id.");
    }

    const today = getTodayISODate();
    await db.markHabitDone(habitId, today);

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error marking habit done.");
  }
});

/**
 * Delete a habit
 */
app.post("/habits/:id/delete", async (req, res) => {
  try {
    const habitId = Number(req.params.id);
    if (!Number.isInteger(habitId) || habitId <= 0) {
      return res.status(400).send("Invalid habit id.");
    }

    await db.deleteHabit(habitId);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error deleting habit.");
  }
});

// ----- Start server -----
db.initialize()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Habit Tracker running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });
