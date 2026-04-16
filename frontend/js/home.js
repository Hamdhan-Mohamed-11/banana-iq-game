// ============================================
// home.js  –  Homepage logic (home.html)
// ============================================
// Responsibilities:
//   1. Guard: redirect to login if not logged in
//   2. Show username in nav
//   3. Fetch a blurred puzzle preview image
//   4. Fetch top-5 leaderboard and render mini rows
//   5. Typing animation for rotating brain-boost quotes
//      CHANGED: quotes now fetched from get_quotes.php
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

// Fallback quotes used if the API is unreachable
const FALLBACK_QUOTES = [
  "The more you use your brain, the more brain you will have to use.",
  "An investment in knowledge pays the best interest.",
  "Puzzles are not just games — they are workouts for the brain.",
];

let quotePool  = [];   // filled by fetchQuote() calls
let quoteIndex = 0;
let charIndex  = 0;
let isDeleting = false;
let typingTimer = null;

const quoteContent = document.getElementById('quoteContent');

/**
 * Fetch one quote from the local backend API.
 * On success, appends it to quotePool.
 * Falls back gracefully if the backend is unreachable.
 *
 * CHANGED: replaces the old hardcoded QUOTES array.
 */
async function fetchQuote() {
  try {
    const res  = await fetch('../backend/get_quotes.php');
    const data = await res.json();
    if (data.success && data.quote) {
      quotePool.push(data.quote);
    }
  } catch (err) {
    // Silently ignore — fallback quotes handle offline scenarios
    console.warn('Quotes API unreachable, using fallback.', err);
  }
}

/**
 * Recursive typewriter animation.
 * Types forward → pauses → deletes → fetches next quote → repeat.
 */
function typeQuote() {
  // If the pool is empty, use fallback quotes
  const pool    = quotePool.length > 0 ? quotePool : FALLBACK_QUOTES;
  const current = pool[quoteIndex % pool.length];

  if (!isDeleting) {
    charIndex++;
    quoteContent.textContent = current.slice(0, charIndex);

    if (charIndex === current.length) {
      isDeleting = true;
      typingTimer = setTimeout(typeQuote, 2800);
      return;
    }
    typingTimer = setTimeout(typeQuote, 42);

  } else {
    charIndex--;
    quoteContent.textContent = current.slice(0, charIndex);

    if (charIndex === 0) {
      isDeleting = false;
      quoteIndex++;

      // Pre-fetch the next quote while the brief pause plays
      fetchQuote();

      typingTimer = setTimeout(typeQuote, 400);
      return;
    }
    typingTimer = setTimeout(typeQuote, 22);
  }
}

/**
 * Bootstrap the quote animation:
 * pre-load two quotes, then start typing.
 */
async function initQuotes() {
  // Pre-fetch two quotes so there's something in the pool right away
  await Promise.all([fetchQuote(), fetchQuote()]);
  typeQuote();
}

// ── Initialise ────────────────────────────────────────────────────────────────
loadPreviewImage();
loadMiniLeaderboard();
initQuotes();