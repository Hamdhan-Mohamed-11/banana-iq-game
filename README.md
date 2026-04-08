# 🍌 Banana IQ Challenge

A full-stack browser game where players solve visual math puzzles under time pressure to earn an estimated IQ rating. Built with vanilla HTML/CSS/JS on the frontend and PHP + MySQL on the backend, running on XAMPP.

---

## Features

- 🔐 **Register & Login** — secure accounts with hashed passwords
- 🧩 **10 live puzzles per game** — fetched in real time from the Banana API
- ⏱️ **15-second countdown** per question — answer faster for more points
- 🔥 **Streak bonus system** — consecutive correct answers multiply rewards
- 🧠 **IQ level result** — Beginner / Average / Smart / Genius
- 🏆 **Leaderboard** — top 10 scores stored in MySQL
- 📱 **Fully responsive** — works on desktop and mobile

---

## Technologies Used

| Layer     | Technology          |
|-----------|---------------------|
| Frontend  | HTML5, CSS3, JavaScript (ES6+) |
| Backend   | PHP 8 (XAMPP)       |
| Database  | MySQL (via mysqli)  |
| API       | [Banana API](https://marcconrad.com/uob/banana/api.php) |

---

## How to Run (XAMPP)

### 1. Install XAMPP
Download from [https://www.apachefriends.org](https://www.apachefriends.org) and install it.

### 2. Place the project in htdocs
```
C:\xampp\htdocs\banana-iq-game\
```

### 3. Start Apache & MySQL
Open the XAMPP Control Panel and click **Start** next to both **Apache** and **MySQL**.

### 4. Create the database
1. Open your browser and go to `http://localhost/phpmyadmin`
2. Click **New** in the left sidebar to create a database
3. Or simply open the **SQL** tab and paste + run the contents of `database/schema.sql`

### 5. Play!
Open your browser and navigate to:
```
http://localhost/banana-iq-game/frontend/index.html
```

---

## Project Structure

```
banana-iq-game/
├── frontend/
│   ├── index.html          ← Landing / login / register page
│   ├── game.html           ← Main game screen
│   ├── result.html         ← Score & IQ result page
│   ├── leaderboard.html    ← Top 10 leaderboard
│   ├── css/
│   │   └── style.css       ← All styling (responsive, card UI)
│   └── js/
│       ├── app.js          ← Login & register logic
│       ├── game.js         ← Core game loop
│       ├── result.js       ← Result display & IQ calculation
│       └── leaderboard.js  ← Leaderboard fetch & render
├── backend/
│   ├── config.php          ← MySQL connection
│   ├── get_question.php    ← Proxies Banana API
│   ├── save_score.php      ← Saves score to DB
│   ├── get_leaderboard.php ← Returns top 10 scores
│   ├── login.php           ← Authenticates users
│   ├── register.php        ← Creates new accounts
│   └── logout.php          ← Destroys session
├── database/
│   └── schema.sql          ← DB + table definitions
└── README.md
```

---

## Core Concepts Explained

### 🎯 Event-Driven Programming
The entire game is built around browser events:
- **Click events** on Submit and tab buttons trigger game actions
- **`setInterval`** drives the per-question countdown timer
- **`keydown` (Enter)** lets players submit answers from the keyboard
- Async `fetch` responses trigger UI updates when data arrives

### 🌐 Interoperability
The game integrates with an **external third-party API** (the Banana API at `marcconrad.com`) to retrieve fresh puzzle images and answers in real time. The PHP backend acts as a transparent proxy, meaning the frontend only ever talks to our own server — this also avoids CORS issues. The JSON contract between frontend and backend is kept consistent across all files.

### 👤 Virtual Identity
Each player creates a **username + password** account. The username is stored in:
- **MySQL** (persistent, server-side) — links all scores to one identity
- **`localStorage`** (browser-side) — keeps the session alive across page navigations without requiring cookies
- **PHP `$_SESSION`** — secures login state server-side during a session

### 🗂️ Version Control
This project is structured for **Git version control**:
- One clear folder per concern (`frontend/`, `backend/`, `database/`)
- No compiled or generated files committed (add `vendor/`, `node_modules/` to `.gitignore` if added later)
- Recommended workflow:
  ```
  git init
  git add .
  git commit -m "Initial commit – Banana IQ Challenge"
  git remote add origin <your-repo-url>
  git push -u origin main
  ```

---

## Scoring System

| Condition                  | Points                              |
|----------------------------|-------------------------------------|
| Correct answer             | 10 – 100 pts (based on time left)   |
| Streak bonus (≥ 2 in a row)| +25 pts × (streak – 1)              |
| Wrong answer or timeout    | 0 pts, streak resets to 0           |

## IQ Levels

| Score Range | Level    |
|-------------|----------|
| 800 – 1000+ | 🧠 Genius   |
| 500 – 799   | ⭐ Smart    |
| 250 – 499   | 👍 Average  |
| 0   – 249   | 🌱 Beginner |

---

## Credits

- Puzzle images & answers: [Banana API by Marc Conrad](https://marcconrad.com/uob/banana/)
- Fonts: [Google Fonts](https://fonts.google.com) — Fredoka One + Nunito
