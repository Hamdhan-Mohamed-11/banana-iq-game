<?php
// ============================================
// get_leaderboard.php - Fetch Top 10 Scores
// ============================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include 'config.php';

// Join users and scores, order by highest score, limit to top 10
$query = "
    SELECT
        u.username,
        s.score,
        s.time_taken,
        s.created_at
    FROM scores s
    JOIN users u ON s.user_id = u.id
    ORDER BY s.score DESC, s.time_taken ASC
    LIMIT 10
";

$result = $conn->query($query);

if (!$result) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to fetch leaderboard."]);
    exit;
}

// Build the results array
$leaderboard = [];
$rank = 1;
while ($row = $result->fetch_assoc()) {
    $leaderboard[] = [
        "rank"       => $rank++,
        "username"   => $row['username'],
        "score"      => (int) $row['score'],
        "time_taken" => (int) $row['time_taken'],
        "date"       => $row['created_at']
    ];
}

echo json_encode(["success" => true, "data" => $leaderboard]);

$conn->close();
?>
