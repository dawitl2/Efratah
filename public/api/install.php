<?php

declare(strict_types=1);

require __DIR__ . '/lib/bootstrap.php';

cms_security_headers(true);
header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed.']);
    exit;
}

try {
    $pdo = cms_db();
    $installed = cms_admin_count($pdo) > 0;

    if ($method === 'GET') {
        echo json_encode(['ok' => true, 'installed' => $installed]);
        exit;
    }

    if ($installed) {
        http_response_code(409);
        echo json_encode(['ok' => false, 'installed' => true, 'error' => 'Installation is already locked.']);
        exit;
    }

    $raw = file_get_contents('php://input');
    if (!is_string($raw) || strlen($raw) > 65536) {
        throw new RuntimeException('The setup request is invalid.');
    }
    $data = json_decode($raw ?: '{}', true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($data)) {
        throw new RuntimeException('The setup request is invalid.');
    }

    $token = (string)($data['installToken'] ?? '');
    $username = 'admin';
    $password = 'admin123';

    if (!hash_equals((string)cms_config()['install_token'], $token)) {
        http_response_code(403);
        throw new RuntimeException('The installation token is incorrect.');
    }
    $schema = file_get_contents(__DIR__ . '/lib/schema.sql');
    if (!is_string($schema) || trim($schema) === '') {
        throw new RuntimeException('The database schema file is missing.');
    }
    foreach (array_filter(array_map('trim', explode(';', $schema))) as $statementSql) {
        $pdo->exec($statementSql);
    }
    if (cms_admin_count($pdo) > 0) {
        http_response_code(409);
        throw new RuntimeException('An administrator already exists.');
    }

    $pdo->beginTransaction();
    $statement = $pdo->prepare('INSERT INTO cms_admins (username, password_hash, must_change_password) VALUES (?, ?, 1)');
    $statement->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
    $adminId = (int)$pdo->lastInsertId();
    cms_save_content($pdo, default_content(), $adminId);
    cms_audit($pdo, $adminId, 'initial_setup');
    $pdo->commit();

    echo json_encode([
        'ok' => true,
        'installed' => true,
        'message' => 'Installation complete. Sign in with admin / admin123, then choose a new password.',
    ]);
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if (http_response_code() < 400) {
        http_response_code(503);
    }
    error_log('EFRATAH installation error: ' . $exception->getMessage());
    echo json_encode(['ok' => false, 'error' => $exception->getMessage()]);
}
