<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/_cms/bootstrap.php';

cms_security_headers(true);
$admin = cms_require_admin();
$pdo = cms_db();
$error = '';
$complete = false;

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        cms_require_csrf();
        $current = (string)($_POST['current_password'] ?? '');
        $password = (string)($_POST['new_password'] ?? '');
        $confirmation = (string)($_POST['password_confirmation'] ?? '');
        $statement = $pdo->prepare('SELECT password_hash FROM cms_admins WHERE id = ?');
        $statement->execute([(int)$admin['id']]);
        $hash = (string)$statement->fetchColumn();
        if (!password_verify($current, $hash)) {
            throw new RuntimeException('The current password is incorrect.');
        }
        if (strlen($password) < 12 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
            throw new RuntimeException('Use at least 12 characters with both letters and numbers.');
        }
        if (!hash_equals($password, $confirmation)) {
            throw new RuntimeException('The two new passwords do not match.');
        }
        $statement = $pdo->prepare('UPDATE cms_admins SET password_hash = ? WHERE id = ?');
        $statement->execute([password_hash($password, PASSWORD_DEFAULT), (int)$admin['id']]);
        cms_audit($pdo, (int)$admin['id'], 'password_change');
        session_regenerate_id(true);
        $complete = true;
    } catch (Throwable $exception) {
        $error = $exception->getMessage();
    }
}
?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Change password · EFRATAH CMS</title><link rel="stylesheet" href="/admin/assets/admin.css"></head>
<body class="auth-page"><main class="auth-card"><p class="eyebrow">EFRATAH CMS</p><h1>Change password.</h1>
<?php if ($complete): ?><div class="alert success">Password changed successfully.</div><a class="primary-button" href="/admin/">Return to dashboard</a>
<?php else: ?><?php if ($error): ?><div class="alert error"><?= cms_escape($error) ?></div><?php endif; ?><form method="post"><input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>"><label>Current password<input type="password" name="current_password" required autocomplete="current-password"></label><label>New password<input type="password" name="new_password" required minlength="12" autocomplete="new-password"></label><label>Confirm new password<input type="password" name="password_confirmation" required minlength="12" autocomplete="new-password"></label><button class="primary-button" type="submit">Update password</button><a class="text-link" href="/admin/">Cancel</a></form><?php endif; ?>
</main></body></html>
