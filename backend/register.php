<?php
// ============================================
// register.php - Handle New Player Registration
// ============================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

include 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

$username = isset($_POST['username']) ? trim($_POST['username']) : '';
$password = isset($_POST['password']) ? $_POST['password']      : '';

// Basic validation
if (empty($username) || empty($password)) {
    echo json_encode(["success" => false, "message" => "Username and password are required."]);
    exit;
}

if (strlen($username) > 50) {
    echo json_encode(["success" => false, "message" => "Username must be 50 characters or fewer."]);
    exit;
}

// Check if username is already taken
$check = $conn->prepare("SELECT id FROM users WHERE username = ?");
$check->bind_param("s", $username);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Username already taken."]);
    $check->close();
    exit;
}
$check->close();

// Hash the password before storing
$hashed = password_hash($password, PASSWORD_DEFAULT);

// Insert the new user
$insert = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
$insert->bind_param("ss", $username, $hashed);

if ($insert->execute()) {
    echo json_encode(["success" => true, "message" => "User registered successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Registration failed. Please try again."]);
}

$insert->close();
$conn->close();
?>
