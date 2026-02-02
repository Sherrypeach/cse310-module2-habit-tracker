# CSE 310 Module #2 – Web App: Habit Tracker (Express + SQLite)

This project is a simple **Habit Tracker** web application built with **Node.js**, **Express**, **EJS**, and **SQLite**.
It was created for **CSE 310 – Applied Programming** (BYU‑Idaho / BYU‑Pathway Worldwide).

## Video Demo (Required)
**Video Link (4–5 minutes, includes face + running demo + code walkthrough):**
- Paste your video link here: **<VIDEO_LINK_HERE>**

> Note: Your course instructions say the video **must include your face** (talking head) and a demo + walkthrough.

## Development Environment
- Node.js (LTS recommended)
- npm
- Visual Studio Code (recommended)

## Getting Started
1. Download/clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm start
   ```
4. Open in your browser:
   - http://localhost:3000

## How to Use
- Add a new habit (example: “Read 10 pages”)
- Click **Mark done** to complete a habit for today
- Click **Delete** to remove a habit

## Project Structure
- `server.js` – Express server + routes + validation
- `db.js` – SQLite database initialization + queries
- `views/index.ejs` – UI template (server-rendered)
- `public/styles.css` – Styling
- `habit-tracker.sqlite` – SQLite DB file (created automatically)

## Features Implemented
- Server-side routing with Express
- HTML forms and input validation
- Data persistence using SQLite
- Server-rendered views using EJS
- Simple UI styling without external frameworks

## Useful Websites
- Express documentation: https://expressjs.com/
- EJS documentation: https://ejs.co/
- sqlite3 for Node: https://www.npmjs.com/package/sqlite3

## Future Work
- Add a “streaks” page (show last 7 days)
- Allow editing habit names
- Add categories and filters
