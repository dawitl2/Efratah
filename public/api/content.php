<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/_cms/bootstrap.php';

cms_security_headers(false);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');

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
} catch (Throwable $exception) {
    error_log('EFRATAH CMS API fallback: ' . $exception->getMessage());
    $content = default_content();
}

$json = json_encode($content, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
$etag = '"' . hash('sha256', $json) . '"';
header('ETag: ' . $etag);
if (trim((string)($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')) === $etag) {
    http_response_code(304);
    exit;
}
echo $json;
