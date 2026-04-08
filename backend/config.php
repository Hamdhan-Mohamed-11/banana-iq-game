<?php
// ============================================
// config.php - Database Connection
// ============================================

$host     = "localhost";
$user     = "root";
$password = "";           // Default XAMPP password is empty
$database = "banana_game";

// Create connection using mysqli
$conn = new mysqli($host, $user, $password, $database);

// Check for connection error
if ($conn->connect_error) {
    // Return a JSON error and stop execution
    header('Content-Type: application/json');
    http_response_code(500);
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed: " . $conn->connect_error
    ]));
}

// Set character encoding to UTF-8 for safety
$conn->set_charset("utf8mb4");
?>
