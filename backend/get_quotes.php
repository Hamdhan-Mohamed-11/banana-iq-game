<?php
// ============================================
// get_quotes.php  –  Local Quotes API
// Returns a single randomly selected quote
// from a built-in array as JSON.
// ============================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // allow same-project fetch calls

// ── Quote library ────────────────────────────────────────────────────────────
$quotes = [
    "The more you use your brain, the more brain you will have to use.",
    "An investment in knowledge pays the best interest.",
    "The mind is not a vessel to be filled, but a fire to be kindled.",
    "Logic will get you from A to B. Imagination will take you everywhere.",
    "The difference between ordinary and extraordinary is practice.",
    "Every expert was once a beginner. Keep going!",
    "Puzzles are not just games — they are workouts for the brain.",
    "Intelligence is the ability to adapt to change.",
    "The secret of getting ahead is getting started.",
    "Sharpen your mind every day, and it will never grow dull.",
    "Curiosity is the engine of achievement.",
    "The brain is like a muscle — the more you challenge it, the stronger it gets.",
];

// ── Pick a random quote and return it ───────────────────────────────────────
$randomIndex = array_rand($quotes);

echo json_encode([
    'success' => true,
    'quote'   => $quotes[$randomIndex],
]);