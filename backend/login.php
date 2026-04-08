<?php
// ============================================
// login.php - Handle Player Login
// ============================================

session_start();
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

if (empty($username) || empty($password)) {
    echo json_encode(["success" => false, "message" => "Username and password are required."]);
    exit;
}

// Look up the user by username
$stmt = $conn->prepare("SELECT id, password FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows === 0) {
    // No such user
    echo json_encode(["success" => false, "message" => "Invalid credentials."]);
    $stmt->close();
    exit;
}

$stmt->bind_result($user_id, $hashed_password);
$stmt->fetch();
$stmt->close();

// Verify the password against the stored hash
if (!password_verify($password, $hashed_password)) {
    echo json_encode(["success" => false, "message" => "Invalid credentials."]);
    exit;
}

// Credentials are valid – store session data
$_SESSION['user_id']  = $user_id;
$_SESSION['username'] = $username;

echo json_encode([
    "success"  => true,
    "message"  => "Login successful",
    "username" => $username
]);

$conn->close();
?>
