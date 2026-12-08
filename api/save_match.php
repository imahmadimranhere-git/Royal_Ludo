<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!$data || empty($data['winner'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid match payload']);
    exit;
}

$record = [
    'winner' => htmlspecialchars(strip_tags($data['winner']), ENT_QUOTES, 'UTF-8'),
    'color' => htmlspecialchars(strip_tags($data['color'] ?? 'Red'), ENT_QUOTES, 'UTF-8'),
    'playersCount' => intval($data['playersCount'] ?? 2),
    'turns' => intval($data['turns'] ?? 0),
    'playedAt' => date('Y-m-d H:i:s')
];

$file = __DIR__ . '/../data/matches.json';
if (!is_dir(dirname($file))) {
    mkdir(dirname($file), 0777, true);
}

$existing = file_exists($file) ? json_decode(file_get_contents($file), true) : [];
if (!is_array($existing)) {
    $existing = [];
}

array_unshift($existing, $record);
$existing = array_slice($existing, 0, 50);

file_put_contents($file, json_encode($existing, JSON_PRETTY_PRINT));

echo json_encode(['status' => 'success', 'record' => $record]);
?>
