<?php
// ============================================
// save_score.php - Save Game Score to DB
// ============================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

include 'config.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

// Read and sanitize POST data
$username   = isset($_POST['username'])   ? trim($_POST['username'])       : '';
$score      = isset($_POST['score'])      ? (int) $_POST['score']          : 0;
$time_taken = isset($_POST['time_taken']) ? (int) $_POST['time_taken']     : 0;

// Basic validation
if (empty($username)) {
    echo json_encode(["success" => false, "message" => "Username is required."]);
    exit;
}

// ── Step 1: Check if user already exists ──────────────────────────────────────
$stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    // User exists – grab their id
    $stmt->bind_result($user_id);
    $stmt->fetch();
} else {
    // User does not exist – insert with a placeholder password
    // (accounts created via the game page have no real password)
    $stmt->close();
    $placeholder = password_hash(uniqid(), PASSWORD_DEFAULT);
    $insert = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
    $insert->bind_param("ss", $username, $placeholder);
    if (!$insert->execute()) {
        echo json_encode(["success" => false, "message" => "Failed to create user."]);
        exit;
    }
    $user_id = $conn->insert_id;
    $insert->close();
}

$stmt->close();

// ── Step 2: Insert the score record ───────────────────────────────────────────
$scoreStmt = $conn->prepare(
    "INSERT INTO scores (user_id, score, time_taken) VALUES (?, ?, ?)"
);
$scoreStmt->bind_param("iii", $user_id, $score, $time_taken);

if ($scoreStmt->execute()) {
    echo json_encode(["success" => true, "message" => "Score saved successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to save score."]);
}

$scoreStmt->close();
$conn->close();
?>
