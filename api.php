<?php
// ============================================================
//  Creator OS — API for Hostinger (PHP + MySQL)
//  Upload this file to your public_html folder on Hostinger.
//
//  Before uploading, fill in the four constants below:
//    APP_SECRET  — a password you make up (must match index.html)
//    DB_HOST     — usually "localhost" on Hostinger
//    DB_NAME     — the database name you created in hPanel
//    DB_USER     — the database user you created in hPanel
//    DB_PASS     — the database user's password
// ============================================================

define('APP_SECRET', 'change-this-to-a-secret-password');  // <-- CHANGE THIS
define('DB_HOST',    'localhost');
define('DB_NAME',    'your_database_name');   // <-- CHANGE THIS
define('DB_USER',    'your_database_user');   // <-- CHANGE THIS
define('DB_PASS',    'your_database_password'); // <-- CHANGE THIS

// ---- CORS (same domain is fine; this helps during local testing) ----
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-COS-Secret');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

header('Content-Type: application/json');

// ---- Auth ----
$secret = $_SERVER['HTTP_X_COS_SECRET'] ?? '';
if ($secret !== APP_SECRET) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

// ---- DB connection ----
try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER, DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed']);
    exit;
}

$action = $_GET['action'] ?? '';

// ---- Load ----
if ($action === 'load' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT data FROM app_state LIMIT 1");
    $row  = $stmt->fetch(PDO::FETCH_ASSOC);
    echo $row ? $row['data'] : '{}';
    exit;
}

// ---- Save ----
if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = file_get_contents('php://input');
    json_decode($body);
    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON']);
        exit;
    }

    $count = (int) $pdo->query("SELECT COUNT(*) FROM app_state")->fetchColumn();
    if ($count > 0) {
        $stmt = $pdo->prepare("UPDATE app_state SET data = :data, updated_at = NOW()");
    } else {
        $stmt = $pdo->prepare("INSERT INTO app_state (data) VALUES (:data)");
    }
    $stmt->execute([':data' => $body]);
    echo json_encode(['success' => true]);
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Unknown action']);
