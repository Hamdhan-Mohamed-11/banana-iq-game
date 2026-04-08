<?php
// ============================================
// logout.php - Destroy Player Session
// ============================================

session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Clear all session variables
$_SESSION = [];

// Destroy the session cookie if it exists
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(), '',
        time() - 42000,
        $params["path"],
        $params["domain"],
        $params["secure"],
        $params["httponly"]
    );
}

// Destroy the session
session_destroy();

echo json_encode([
    "success" => true,
    "message" => "Logged out successfully."
]);
?>
