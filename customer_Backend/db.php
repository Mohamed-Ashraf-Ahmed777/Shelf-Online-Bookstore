<?php
// Shared setup: session, database connection and helpers. Include it in every endpoint.
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

// XAMPP defaults.
const DB_DSN  = 'mysql:host=127.0.0.1;dbname=bookstore;charset=utf8mb4';
const DB_USER = 'root';
const DB_PASS = '';

function respond(array $data, int $code = 200): never {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $message, int $code = 400): never {
    respond(['success' => false, 'message' => $message], $code);
}
function ok(array $data = []): never {
    respond(['success' => true] + $data);
}

set_exception_handler(function (Throwable $e) {
    error_log((string) $e);
    // SQLSTATE 45000 = a message raised by one of the database triggers
    if ($e instanceof PDOException && ($e->errorInfo[0] ?? '') === '45000') {
        fail($e->errorInfo[2], 409);
    }
    fail('Server error', 500);
});

function db(): PDO {
    static $pdo = null;
    return $pdo ??= new PDO(DB_DSN, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
}
function query(string $sql, array $params = []): PDOStatement {
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st;
}


function input(): array {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Use POST', 405);
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) fail('Send JSON', 415);
    $data = json_decode(file_get_contents('php://input') ?: '{}', true);
    if (!is_array($data)) fail('Invalid JSON');
    return $data;
}
function field(array $data, string $key, int $max = 255): string {
    $value = $data[$key] ?? '';
    $value = is_scalar($value) ? trim((string) $value) : '';
    if ($value === '') fail("$key is required");
    if (mb_strlen($value) > $max) fail("$key is too long");
    return $value;
}
function require_login(): int {
    if (empty($_SESSION['account_id'])) fail('Please log in', 401);
    return (int) $_SESSION['account_id'];
}
function require_customer(): int {
    $id = require_login();
    if ($_SESSION['role'] !== 'Customer') fail('Customers only', 403);
    return $id;
}
