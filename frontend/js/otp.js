// ============================================
// otp.js  –  OTP verification page logic
// Simulates 2FA: checks if entered code = "1234"
// ============================================

const CORRECT_OTP = '1234';

// ── Guard: user must have just logged in ─────────────────────────────────────
// We expect 'banana_pending_otp' flag set by app.js after login.
// If it's missing the user hasn't logged in at all — send them back.
(function guard() {
  const pending = sessionStorage.getItem('banana_pending_otp');
  if (!pending) {
    window.location.href = 'index.html';
  }
})();

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Show a feedback message in the OTP panel.
 * @param {string} text - message to display
 * @param {string} type - 'error' | 'success'
 */
function showOTPMsg(text, type) {
  const el = document.getElementById('otp-msg');
  el.textContent = text;
  el.className = 'msg ' + type;
}

function hideOTPMsg() {
  const el = document.getElementById('otp-msg');
  el.className = 'msg';
  el.textContent = '';
}

/**
 * Briefly shake the input to signal a wrong code.
 */
function shakeInput() {
  const input = document.getElementById('otp-input');
  input.classList.remove('shake');
  // Force reflow so the animation restarts even on repeated wrong attempts
  void input.offsetWidth;
  input.classList.add('shake');
}

// ── Main handler ──────────────────────────────────────────────────────────────

/**
 * Validate the entered OTP and act accordingly.
 * Called by the Verify button and on Enter keypress.
 */
function handleOTP() {
  const entered = document.getElementById('otp-input').value.trim();

  if (!entered) {
    showOTPMsg('⚠️ Please enter the OTP code.', 'error');
    return;
  }

  if (entered === CORRECT_OTP) {
    showOTPMsg('✅ Verified! Redirecting…', 'success');

    // Clear the pending flag — OTP has been consumed
    sessionStorage.removeItem('banana_pending_otp');

    // Short delay so the user sees the success message, then go home
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 700);

  } else {
    shakeInput();
    showOTPMsg('❌ Incorrect OTP. Please try again.', 'error');
    document.getElementById('otp-input').value = '';
    document.getElementById('otp-input').focus();
  }
}

/**
 * Called when the user clicks "Back to Login".
 * Cleans up the pending flag so the guard doesn't block index.html.
 */
function handleCancel() {
  sessionStorage.removeItem('banana_pending_otp');
  // Also clear the username that was tentatively stored by app.js
  localStorage.removeItem('banana_username');
}

// ── Allow pressing Enter to submit ────────────────────────────────────────────
document.getElementById('otp-input').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') handleOTP();
});

// ── Auto-focus the input on load ──────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('otp-input').focus();
});