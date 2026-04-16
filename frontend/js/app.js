// ============================================
// app.js  –  Landing page (index.html) logic
// Handles: tab switching, login, registration
// ============================================

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Show a feedback message inside the given element.
 * @param {string} id      - element id
 * @param {string} text    - message to display
 * @param {string} type    - 'error' | 'success'
 */
function showMsg(id, text, type) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = 'msg ' + type;
}

/** Hide a message element */
function hideMsg(id) {
  const el = document.getElementById(id);
  el.className = 'msg';
  el.textContent = '';
}

// ── Tab switching ─────────────────────────────────────────────────────────────

/**
 * Switch between 'login' and 'register' tabs.
 * @param {string} tab - 'login' | 'register'
 */
function switchTab(tab) {
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'register' && i === 1));
  });

  // Update panels
  document.getElementById('panel-login').classList.toggle('active',    tab === 'login');
  document.getElementById('panel-register').classList.toggle('active', tab === 'register');

  // Clear any old messages
  hideMsg('login-msg');
  hideMsg('reg-msg');
}

// ── Login ─────────────────────────────────────────────────────────────────────

/**
 * Send login credentials to backend.
 * On success → store username + set OTP pending flag → redirect to otp.html.
 *
 * CHANGED (2FA): Previously redirected straight to home.html.
 *                Now sets 'banana_pending_otp' in sessionStorage and
 *                redirects to otp.html instead.
 */
async function handleLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  // Client-side validation
  if (!username) { showMsg('login-msg', 'Please enter your username.', 'error'); return; }
  if (!password) { showMsg('login-msg', 'Please enter your password.', 'error'); return; }

  hideMsg('login-msg');

  // Build form data
  const body = new FormData();
  body.append('username', username);
  body.append('password', password);

  try {
    const res  = await fetch('../backend/login.php', { method: 'POST', body });
    const data = await res.json();

    if (data.success) {
      // Save username so home.html and other pages can read it
      localStorage.setItem('banana_username', data.username);

      showMsg('login-msg', '✅ ' + data.message, 'success');

      // ── 2FA: set pending flag, then go to OTP page ──
      sessionStorage.setItem('banana_pending_otp', '1');
      setTimeout(() => { window.location.href = 'otp.html'; }, 700);

    } else {
      showMsg('login-msg', '❌ ' + data.message, 'error');
    }
  } catch (err) {
    showMsg('login-msg', '⚠️ Could not reach the server. Is XAMPP running?', 'error');
    console.error('Login error:', err);
  }
}

// ── Register ──────────────────────────────────────────────────────────────────

/**
 * Send registration data to backend.
 */
async function handleRegister() {
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value;

  // Client-side validation
  if (!username)           { showMsg('reg-msg', 'Please choose a username.', 'error'); return; }
  if (username.length > 50){ showMsg('reg-msg', 'Username too long (max 50 chars).', 'error'); return; }
  if (!password)           { showMsg('reg-msg', 'Please create a password.', 'error'); return; }
  if (password.length < 6) { showMsg('reg-msg', 'Password must be at least 6 characters.', 'error'); return; }

  hideMsg('reg-msg');

  const body = new FormData();
  body.append('username', username);
  body.append('password', password);

  try {
    const res  = await fetch('../backend/register.php', { method: 'POST', body });
    const data = await res.json();

    if (data.success) {
      showMsg('reg-msg', '🎉 ' + data.message + ' You can now log in!', 'success');
      // Switch to login tab after a short pause
      setTimeout(() => {
        document.getElementById('reg-username').value = '';
        document.getElementById('reg-password').value = '';
        switchTab('login');
        document.getElementById('login-username').value = username;
      }, 1200);
    } else {
      showMsg('reg-msg', '❌ ' + data.message, 'error');
    }
  } catch (err) {
    showMsg('reg-msg', '⚠️ Could not reach the server. Is XAMPP running?', 'error');
    console.error('Register error:', err);
  }
}

// ── On load: redirect if already logged in ────────────────────────────────────
(function init() {
  const saved = localStorage.getItem('banana_username');
  if (saved) {
    // User already has a session; let them go straight to game
    // (optional: you could auto-redirect here)
  }
})();