// ============================================
// result.js  –  Result page logic
// ============================================
// Reads game data from localStorage and displays:
//   • Final score (animated count-up)
//   • IQ level badge
//   • Correct answers / time used / best streak
// ============================================

// ── Read stored results ───────────────────────────────────────────────────────
const finalScore  = parseInt(localStorage.getItem('banana_score')      || '0', 10);
const totalTime   = parseInt(localStorage.getItem('banana_time')       || '0', 10);
const correct     = parseInt(localStorage.getItem('banana_correct')    || '0', 10);
const bestStreak  = parseInt(localStorage.getItem('banana_bestStreak') || '0', 10);
const username    = localStorage.getItem('banana_username') || 'Player';

// ── DOM references ────────────────────────────────────────────────────────────
const finalScoreEl  = document.getElementById('finalScore');
const iqBadgeEl     = document.getElementById('iqBadge');
const statCorrectEl = document.getElementById('statCorrect');
const statTimeEl    = document.getElementById('statTime');
const statStreakEl  = document.getElementById('statStreak');
const saveStatusEl  = document.getElementById('saveStatus');
const usernameEl    = document.getElementById('usernameDisplay');

// ── IQ level calculation ──────────────────────────────────────────────────────
/**
 * Map a score (0–1000+) to an IQ label.
 * Thresholds are based on 10 questions × 100 base pts = 1000 max.
 *
 * @param {number} score
 * @returns {{ label: string, cssClass: string, emoji: string }}
 */
function calcIQ(score) {
  if (score >= 800) return { label: 'Genius',   cssClass: 'genius',   emoji: '🧠' };
  if (score >= 500) return { label: 'Smart',    cssClass: 'smart',    emoji: '⭐' };
  if (score >= 250) return { label: 'Average',  cssClass: 'average',  emoji: '👍' };
  return              { label: 'Beginner', cssClass: 'beginner', emoji: '🌱' };
}

// ── Score count-up animation ──────────────────────────────────────────────────
/**
 * Animates a number counting up from 0 to the target value.
 * @param {HTMLElement} el    - target element
 * @param {number}      target - final value
 * @param {number}      duration - ms
 */
function animateCount(el, target, duration = 1200) {
  const start     = performance.now();
  const startVal  = 0;

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(startVal + eased * (target - startVal));

    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// ── Render results ────────────────────────────────────────────────────────────
function render() {
  // Username
  usernameEl.textContent = username;

  // Animated score
  animateCount(finalScoreEl, finalScore);

  // IQ badge
  const iq = calcIQ(finalScore);
  iqBadgeEl.textContent = `${iq.emoji} ${iq.label}`;
  iqBadgeEl.className   = `iq-badge ${iq.cssClass}`;

  // Stats
  statCorrectEl.textContent = `${correct}/10`;
  statTimeEl.textContent    = `${totalTime}s`;
  statStreakEl.textContent   = `x${bestStreak}`;
}

render();

// ── Button actions ────────────────────────────────────────────────────────────
function playAgain() {
  // Clear previous game results (keep username)
  localStorage.removeItem('banana_score');
  localStorage.removeItem('banana_time');
  localStorage.removeItem('banana_correct');
  localStorage.removeItem('banana_bestStreak');
  window.location.href = 'game.html';
}

function goLeaderboard() {
  window.location.href = 'leaderboard.html';
}
