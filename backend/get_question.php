<?php
// ============================================
// get_question.php - Fetch Puzzle from API
// ============================================

header('Content-Type: application/json');

// Allow requests from the frontend (CORS for localhost)
header('Access-Control-Allow-Origin: *');

// External Banana API endpoint
$apiUrl = "https://marcconrad.com/uob/banana/api.php";

// Fetch data from the API
$response = file_get_contents($apiUrl);

// Handle failure (API down, no internet, etc.)
if ($response === false) {
    http_response_code(502);
    echo json_encode([
        "success" => false,
        "message" => "Failed to fetch question from Banana API. Please try again."
    ]);
    exit;
}

// Decode the API response to validate it is proper JSON
$data = json_decode($response, true);

if (json_last_error() !== JSON_ERROR_NONE || $data === null) {
    http_response_code(502);
    echo json_encode([
        "success" => false,
        "message" => "Invalid response from Banana API."
    ]);
    exit;
}

// Forward the API response directly to the frontend
echo json_encode($data);
?>
