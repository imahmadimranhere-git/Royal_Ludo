<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$file = __DIR__ . '/../data/matches.json';
if (!file_exists($file)) {
    echo json_encode(['status' => 'success', 'records' => []]);
    exit;
}

$records = json_decode(file_get_contents($file), true);
if (!is_array($records)) {
    $records = [];
}

echo json_encode([
    'status' => 'success',
    'totalMatches' => count($records),
    'records' => $records
]);
?>
