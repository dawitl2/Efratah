<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/lib/bootstrap.php';

cms_security_headers(true);
cms_start_session();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    http_response_code(405);
    exit('Method not allowed.');
}
cms_require_csrf();
try {
    $adminId = isset($_SESSION['admin']['id']) ? (int)$_SESSION['admin']['id'] : null;
    cms_audit(cms_db(), $adminId, 'logout');
} catch (Throwable $exception) {
    error_log('EFRATAH CMS logout audit error: ' . $exception->getMessage());
}
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', (bool)$params['secure'], (bool)$params['httponly']);
}
session_destroy();
header('Location: /admin/');
