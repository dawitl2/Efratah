<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/lib/bootstrap.php';

cms_security_headers(true);
cms_start_session();
$pdo = cms_db();
$error = '';
$complete = false;

if (cms_admin_count($pdo) === 0) {
    header('Location: /admin/setup/');
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        cms_require_csrf();
        $token = (string)($_POST['recovery_token'] ?? '');
        $username = cms_validate_username((string)($_POST['username'] ?? ''));
        $password = (string)($_POST['new_password'] ?? '');
        $confirmation = (string)($_POST['password_confirmation'] ?? '');

        if (!hash_equals((string)cms_config()['recovery_token'], $token)) {
            usleep(500000);
            throw new RuntimeException('The recovery token is incorrect.');
        }
        cms_validate_password($password);
        if (!hash_equals($password, $confirmation)) {
            throw new RuntimeException('The two new passwords do not match.');
        }

        $adminId = (int)$pdo->query('SELECT id FROM cms_admins ORDER BY id ASC LIMIT 1')->fetchColumn();
        if ($adminId < 1) {
            throw new RuntimeException('No administrator account exists. Run setup first.');
        }
        $pdo->beginTransaction();
        $statement = $pdo->prepare('UPDATE cms_admins SET username = ?, password_hash = ?, must_change_password = 0 WHERE id = ?');
        $statement->execute([$username, password_hash($password, PASSWORD_DEFAULT), $adminId]);
        $pdo->exec('DELETE FROM cms_login_attempts');
        cms_audit($pdo, $adminId, 'credential_recovery');
        $pdo->commit();
        $_SESSION = [];
        session_regenerate_id(true);
        $complete = true;
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        $error = $exception->getMessage();
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Recover account · EFRATAH CMS</title>
  <link rel="stylesheet" href="/admin/assets/admin.css?v=20260722-3">
</head>
<body class="auth-page">
  <main class="auth-card account-card">
    <p class="eyebrow">EFRATAH CMS</p>
    <h1>Recover access.</h1>
    <?php if ($complete): ?>
      <div class="alert success" role="status">Your username and password were reset. You can now sign in on any device.</div>
      <a class="primary-button" href="/admin/">Continue to sign in</a>
    <?php else: ?>
      <p>Use the private recovery token from <code>api/config.php</code> to create new credentials without deleting website content.</p>
      <?php if ($error): ?><div class="alert error" role="alert"><?= cms_escape($error) ?></div><?php endif; ?>
      <form method="post" autocomplete="off">
        <input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>">
        <label>Recovery token<input type="password" name="recovery_token" required autocomplete="off"></label>
        <label>New username<input name="username" minlength="3" maxlength="80" pattern="[A-Za-z0-9._-]+" required autocomplete="off"></label>
        <label>New password<input type="password" name="new_password" minlength="12" required autocomplete="new-password"></label>
        <label>Confirm new password<input type="password" name="password_confirmation" minlength="12" required autocomplete="new-password"></label>
        <button class="primary-button" type="submit">Reset credentials</button>
        <a class="text-link" href="/admin/">Return to sign in</a>
      </form>
    <?php endif; ?>
  </main>
</body>
</html>
