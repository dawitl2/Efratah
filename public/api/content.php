<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

cms_security_headers(false);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if (preg_match('#^https?://localhost(?::\d+)?$#', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}

try {
    $content = cms_content(cms_db());
    header('X-Efratah-CMS: database');
} catch (Throwable $exception) {
    error_log('EFRATAH CMS API fallback: ' . $exception->getMessage());
    $content = default_content();
    header('X-Efratah-CMS: fallback');
}

$json = json_encode($content, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
echo $json;
