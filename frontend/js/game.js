// ============================================
// game.js  –  Core game logic for game.html
// ============================================
// Flow:
//   1. Guard: must be logged in (username in localStorage)
//   2. Load a question from the backend (→ Banana API)
//   3. Start a 30-second countdown timer
//   4. On submit (or timeout): check answer, calculate score, update streak
//   5. After 10 questions: save result to DB, redirect to result.html
// ============================================

// ── Constants ─────────────────────────────────────────────────────────────────
const TOTAL_QUESTIONS  = 10;   // number of puzzles per game
const TIME_PER_Q       = 30;   // seconds per question (updated from 15 → 30)
const BASE_SCORE       = 100;  // max points for a correct answer
const STREAK_BONUS     = 25;   // bonus points per streak level (×streak count)

// ── Game state ────────────────────────────────────────────────────────────────
let currentQuestion  = 0;   // 0-indexed question counter
let totalScore       = 0;   // accumulated score
let totalTime        = 0;   // total seconds used
let streak           = 0;   // current correct-answer streak
let bestStreak       = 0;   // highest streak achieved
let correctCount     = 0;   // number of correct answers
let correctAnswer    = null; // the answer expected for the current question
let timerInterval    = null; // reference to setInterval
let timeLeft         = TIME_PER_Q;
let questionLocked   = false; // prevents double-submission

// ── DOM references ────────────────────────────────────────────────────────────
const scoreDisplay    = document.getElementById('scoreDisplay');
const questionDisplay = document.getElementById('questionDisplay');
const streakDisplay   = document.getElementById('streakDisplay');
const timerDisplay    = document.getElementById('timerDisplay');
const progressBar     = document.getElementById('progressBar');
const imageWrap       = document.getElementById('imageWrap');
const answerInput     = document.getElementById('answerInput');
const feedback        = document.getElementById('feedback');
const streakBadge     = document.getElementById('streakBadge');
const bonusAmt        = document.getElementById('bonusAmt');

// ── Guard: require login ──────────────────────────────────────────────────────
const username = localStorage.getItem('banana_username');
if (!username) {
  alert('Please log in first!');
  window.location.href = 'index.html';
}

// ── Kick off the game ─────────────────────────────────────────────────────────
loadQuestion();

// ── Load a question ───────────────────────────────────────────────────────────
/**
 * Fetches one puzzle image + answer from the backend proxy.
 * The backend calls the Banana API and returns JSON with:
 *   { question: "<image URL>", solution: <digit 0-9> }
 */
async function loadQuestion() {
  // Reset state for this question
  questionLocked = false;
  timeLeft       = TIME_PER_Q;
  correctAnswer  = null;
  answerInput.value = '';
  feedback.textContent = '';
  feedback.className  = 'feedback';
  streakBadge.style.display = 'none';
  answerInput.disabled = false;

  // Update HUD
  questionDisplay.textContent = `${currentQuestion + 1}/${TOTAL_QUESTIONS}`;
  updateProgress();

  // Show spinner while loading
  imageWrap.innerHTML = '<div class="spinner"></div>';

  try {
    const res  = await fetch('../backend/get_question.php');
    const data = await res.json();

    if (!data.question || data.solution === undefined) {
      throw new Error('Unexpected API response format');
    }

    // Store the correct answer
    correctAnswer = parseInt(data.solution, 10);

    // Display the puzzle image
    imageWrap.innerHTML = `<img id="questionImage" src="${data.question}" alt="Banana puzzle" />`;

    // Start the countdown
    startTimer();
    answerInput.focus();

  } catch (err) {
    imageWrap.innerHTML = '<p style="color:var(--red);text-align:center;padding:20px;">⚠️ Failed to load question. Check your internet / XAMPP connection.</p>';
    console.error('Question fetch error:', err);
  }
}

// ── Timer ─────────────────────────────────────────────────────────────────────
/**
 * Start (or restart) the per-question countdown.
 */
function startTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      // Time's up – treat as wrong answer
      handleAnswer(null);
    }
  }, 1000);
}

function updateTimerDisplay() {
  timerDisplay.textContent = timeLeft;
  // Turn red and pulse when ≤ 5 seconds left
  timerDisplay.classList.toggle('danger', timeLeft <= 5);
}

// ── Handle answer submission ──────────────────────────────────────────────────
/**
 * Called when the player submits an answer or time runs out.
 * @param {number|null} playerAnswer - the digit entered, or null on timeout
 */
function handleAnswer(playerAnswer) {
  if (questionLocked) return;  // prevent duplicate calls
  questionLocked = true;

  clearInterval(timerInterval);
  answerInput.disabled = true;

  const timeTaken = TIME_PER_Q - timeLeft;  // seconds used on this question
  totalTime += timeTaken;

  const isCorrect = playerAnswer !== null && playerAnswer === correctAnswer;

  if (isCorrect) {
    // Time-based score: more points for faster answers
    // Formula: baseScore × (timeLeft / totalTime) capped between 10 and 100
    const timeBonus  = Math.round(BASE_SCORE * (timeLeft / TIME_PER_Q));
    const earnedBase = Math.max(10, timeBonus);  // minimum 10 pts for correct

    // Streak calculation
    streak++;
    if (streak > bestStreak) bestStreak = streak;
    correctCount++;

    const streakBonus = (streak > 1) ? STREAK_BONUS * (streak - 1) : 0;
    const earned      = earnedBase + streakBonus;

    totalScore += earned;

    // Update UI
    feedback.textContent = `✅ Correct! +${earned} pts`;
    feedback.className = 'feedback correct';
    scoreDisplay.textContent = totalScore;
    streakDisplay.textContent = `🔥 ${streak}`;

    if (streakBonus > 0) {
      bonusAmt.textContent = streakBonus;
      streakBadge.style.display = 'inline-flex';
    }
  } else {
    // Wrong answer or timeout
    streak = 0;
    streakDisplay.textContent = '🔥 0';

    const msg = playerAnswer === null
      ? `⏰ Time's up! Answer was ${correctAnswer}`
      : `❌ Wrong! Answer was ${correctAnswer}`;

    feedback.textContent = msg;
    feedback.className = 'feedback wrong';
  }

  // Move to next question after a short delay
  setTimeout(nextQuestion, 1600);
}

// ── Submit answer (called by button / Enter key) ──────────────────────────────
function submitAnswer() {
  if (questionLocked) return;

  const raw = answerInput.value.trim();
  if (raw === '') { return; }  // do nothing if empty

  const parsed = parseInt(raw, 10);

  // Validate: must be a single digit 0–9
  if (isNaN(parsed) || parsed < 0 || parsed > 9) {
    feedback.textContent = '⚠️ Please enter a digit between 0 and 9.';
    feedback.className = 'feedback wrong';
    return;
  }

  handleAnswer(parsed);
}

// ── Next question or end game ─────────────────────────────────────────────────
function nextQuestion() {
  currentQuestion++;

  if (currentQuestion >= TOTAL_QUESTIONS) {
    endGame();
  } else {
    loadQuestion();
  }
}

// ── Update progress bar ───────────────────────────────────────────────────────
function updateProgress() {
  const pct = ((currentQuestion + 1) / TOTAL_QUESTIONS) * 100;
  progressBar.style.width = pct + '%';
}

// ── End game: save result and redirect ────────────────────────────────────────
async function endGame() {
  // Save results to localStorage so result.html can read them
  localStorage.setItem('banana_score',      totalScore);
  localStorage.setItem('banana_time',       totalTime);
  localStorage.setItem('banana_correct',    correctCount);
  localStorage.setItem('banana_bestStreak', bestStreak);

  // Save to database
  try {
    const body = new FormData();
    body.append('username',   username);
    body.append('score',      totalScore);
    body.append('time_taken', totalTime);

    await fetch('../backend/save_score.php', { method: 'POST', body });
  } catch (err) {
    console.warn('Score save failed (will still show result):', err);
  }

  // Redirect to result page
  window.location.href = 'result.html';
}