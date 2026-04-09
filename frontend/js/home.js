// ============================================
// home.js  –  Homepage logic (home.html)
// ============================================
// Responsibilities:
//   1. Guard: redirect to login if not logged in
//   2. Show username in nav
//   3. Fetch a blurred puzzle preview image
//   4. Fetch top-5 leaderboard and render mini rows
//   5. Typing animation for rotating brain-boost quotes
//   6. Logout handler
// ============================================

// ── Guard ─────────────────────────────────────────────────────────────────────
const username = localStorage.getItem('banana_username');
if (!username) {
  window.location.href = 'index.html';
}

// ── Show username in nav ──────────────────────────────────────────────────────
document.getElementById('navUsername').textContent = username;

// ── Navigate to game ──────────────────────────────────────────────────────────
function startGame() {
  window.location.href = 'game.html';
}

// ── Logout ────────────────────────────────────────────────────────────────────
async function handleLogout() {
  try {
    await fetch('../backend/logout.php');
  } catch (_) { /* ignore network errors on logout */ }
  localStorage.removeItem('banana_username');
  window.location.href = 'index.html';
}

// ── Preview image (blurred puzzle) ────────────────────────────────────────────
/**
 * Fetches one question from the backend and injects the image
 * as a blurred background inside the preview card.
 */
async function loadPreviewImage() {
  const card = document.getElementById('previewCard');
  try {
    const res  = await fetch('../backend/get_question.php');
    const data = await res.json();

    if (data.question) {
      const img     = document.createElement('img');
      img.src       = data.question;
      img.alt       = 'Puzzle preview';
      img.className = 'preview-img';
      // Insert behind the overlay once loaded to avoid flash
      img.onload = () => card.insertBefore(img, card.firstChild);
    }
  } catch (err) {
    // Preview is cosmetic — silently ignore failure
    console.warn('Preview image load failed:', err);
  }
}

// ── Mini leaderboard ──────────────────────────────────────────────────────────
const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };

/**
 * Fetches top-10 from backend and displays only the top 5
 * in the homepage mini panel.
 */
async function loadMiniLeaderboard() {
  const container = document.getElementById('lbMiniContent');
  try {
    const res  = await fetch('../backend/get_leaderboard.php');
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      container.innerHTML = `
        <p style="color:var(--text-muted);font-size:.9rem;text-align:center;padding:12px 0;">
          No scores yet — be the first! 🍌
        </p>`;
      return;
    }

    // Show only top 5
    const top5 = data.data.slice(0, 5);
    container.innerHTML = top5.map(entry => `
      <div class="lb-mini-row">
        <span class="lb-mini-rank">${MEDALS[entry.rank] || '#' + entry.rank}</span>
        <span class="lb-mini-name">${escapeHTML(entry.username)}</span>
        <span class="lb-mini-score">${entry.score} pts</span>
      </div>
    `).join('');

  } catch (err) {
    container.innerHTML = `
      <p style="color:var(--red);font-size:.85rem;text-align:center;padding:12px 0;">
        ⚠️ Could not load scores.
      </p>`;
    console.error('Mini leaderboard error:', err);
  }
}

/** Prevent XSS when injecting usernames into HTML */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Typing animation ──────────────────────────────────────────────────────────
const QUOTES = [
  "The more you use your brain, the more brain you will have to use.",
  "An investment in knowledge pays the best interest.",
  "The mind is not a vessel to be filled, but a fire to be kindled.",
  "Logic will get you from A to B. Imagination will take you everywhere.",
  "The difference between ordinary and extraordinary is practice.",
  "Every expert was once a beginner. Keep going!",
  "Puzzles are not just games — they are workouts for the brain.",
  "Intelligence is the ability to adapt to change.",
  "The secret of getting ahead is getting started.",
  "Sharpen your mind every day, and it will never grow dull.",
];

let quoteIndex = 0;
let charIndex  = 0;
let isDeleting = false;

const quoteContent = document.getElementById('quoteContent');

/**
 * Recursive typewriter animation.
 * Types forward → pauses → deletes → moves to next quote → repeat.
 */
function typeQuote() {
  const current = QUOTES[quoteIndex];

  if (!isDeleting) {
    // Typing forward
    charIndex++;
    quoteContent.textContent = current.slice(0, charIndex);

    if (charIndex === current.length) {
      // Pause at end before deleting
      isDeleting = true;
      setTimeout(typeQuote, 2800);
      return;
    }
    setTimeout(typeQuote, 42); // typing speed (ms per character)

  } else {
    // Deleting
    charIndex--;
    quoteContent.textContent = current.slice(0, charIndex);

    if (charIndex === 0) {
      // Move to next quote
      isDeleting  = false;
      quoteIndex  = (quoteIndex + 1) % QUOTES.length;
      setTimeout(typeQuote, 400); // brief pause before next quote starts
      return;
    }
    setTimeout(typeQuote, 22); // delete speed (faster than typing)
  }
}

// ── Initialise ────────────────────────────────────────────────────────────────
loadPreviewImage();
loadMiniLeaderboard();
typeQuote();
