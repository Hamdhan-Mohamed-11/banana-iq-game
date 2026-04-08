// ============================================
// leaderboard.js  –  Leaderboard page logic
// ============================================
// Fetches top-10 scores from backend and
// renders them in a styled table.
// ============================================

const lbContent = document.getElementById('lbContent');

// Medal emojis for top 3 ranks
const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };

/**
 * Fetch leaderboard data and populate the table.
 */
async function loadLeaderboard() {
  try {
    const res  = await fetch('../backend/get_leaderboard.php');
    const data = await res.json();

    if (!data.success) {
      throw new Error(data.message || 'Failed to load leaderboard');
    }

    if (data.data.length === 0) {
      lbContent.innerHTML = '<p class="empty-state">🍌 No scores yet — be the first to play!</p>';
      return;
    }

    // Build HTML table
    let rows = data.data.map(entry => {
      const medal = MEDALS[entry.rank] || `#${entry.rank}`;
      return `
        <tr>
          <td><span class="rank-medal">${medal}</span></td>
          <td>${escapeHTML(entry.username)}</td>
          <td class="lb-score">${entry.score}</td>
          <td style="color:var(--text-muted);font-size:.85rem;">${entry.time_taken}s</td>
        </tr>`;
    }).join('');

    lbContent.innerHTML = `
      <table class="lb-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Score</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;

  } catch (err) {
    lbContent.innerHTML = `<p class="empty-state" style="color:var(--red);">
      ⚠️ Could not load leaderboard.<br>
      <small>Is XAMPP running?</small>
    </p>`;
    console.error('Leaderboard error:', err);
  }
}

/**
 * Sanitise user-generated text before injecting into HTML.
 * Prevents XSS attacks.
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Load on page ready
loadLeaderboard();
