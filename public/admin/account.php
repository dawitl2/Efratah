<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/lib/bootstrap.php';

cms_security_headers(true);
$admin = cms_require_admin(true);
$pdo = cms_db();
$error = '';
$notice = '';

$statement = $pdo->prepare('SELECT id, username, password_hash, must_change_password FROM cms_admins WHERE id = ? LIMIT 1');
$statement->execute([(int)$admin['id']]);
$record = $statement->fetch();
if (!is_array($record)) {
    cms_start_session();
    $_SESSION = [];
    session_destroy();
    header('Location: /admin/');
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        cms_require_csrf();
        $currentPassword = (string)($_POST['current_password'] ?? '');
        $username = cms_validate_username((string)($_POST['username'] ?? ''));
        $newPassword = (string)($_POST['new_password'] ?? '');
        $confirmation = (string)($_POST['password_confirmation'] ?? '');

        if (!password_verify($currentPassword, (string)$record['password_hash'])) {
            throw new RuntimeException('The current password is incorrect.');
        }
        if ($newPassword === '' && !empty($record['must_change_password'])) {
            throw new RuntimeException('You must replace the temporary password before using the dashboard.');
        }
        if ($newPassword !== '') {
            cms_validate_password($newPassword);
            if (!hash_equals($newPassword, $confirmation)) {
                throw new RuntimeException('The two new passwords do not match.');
            }
        }
        if (strcasecmp($username, (string)$record['username']) !== 0) {
            $duplicate = $pdo->prepare('SELECT COUNT(*) FROM cms_admins WHERE username = ? AND id <> ?');
            $duplicate->execute([$username, (int)$record['id']]);
            if ((int)$duplicate->fetchColumn() > 0) {
                throw new RuntimeException('That username is already in use.');
            }
        }

        if ($newPassword !== '') {
            $update = $pdo->prepare('UPDATE cms_admins SET username = ?, password_hash = ?, must_change_password = 0 WHERE id = ?');
            $update->execute([$username, password_hash($newPassword, PASSWORD_DEFAULT), (int)$record['id']]);
        } else {
            $update = $pdo->prepare('UPDATE cms_admins SET username = ? WHERE id = ?');
            $update->execute([$username, (int)$record['id']]);
        }

        $_SESSION['admin']['username'] = $username;
        $_SESSION['admin']['must_change_password'] = false;
        cms_audit($pdo, (int)$record['id'], $newPassword !== '' ? 'account_credentials_update' : 'account_username_update');
        session_regenerate_id(true);
        $record['username'] = $username;
        $record['must_change_password'] = 0;
        $notice = 'Your account credentials were updated successfully.';
    } catch (Throwable $exception) {
        $error = $exception->getMessage();
    }
}

$mustChange = !empty($record['must_change_password']);
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Account · EFRATAH CMS</title>
  <link rel="stylesheet" href="/admin/assets/admin.css?v=20260722-3">
</head>
<body class="auth-page">
  <main class="auth-card account-card">
    <p class="eyebrow">EFRATAH CMS</p>
    <h1><?= $mustChange ? 'Secure your account.' : 'Account settings.' ?></h1>
    <p><?= $mustChange ? 'Choose your private username and password before entering the dashboard.' : 'Change your username, password, or both. Your current password is always required.' ?></p>
    <?php if ($notice): ?><div class="alert success" role="status"><?= cms_escape($notice) ?></div><?php endif; ?>
    <?php if ($error): ?><div class="alert error" role="alert"><?= cms_escape($error) ?></div><?php endif; ?>
    <form method="post">
      <input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>">
      <label>Username<input name="username" value="<?= cms_escape((string)$record['username']) ?>" minlength="3" maxlength="80" pattern="[A-Za-z0-9._-]+" required autocomplete="username"></label>
      <label>Current password<input type="password" name="current_password" required autocomplete="current-password"></label>
      <label>New password <?= $mustChange ? '' : '<small>Leave blank to keep the existing password</small>' ?><input type="password" name="new_password" <?= $mustChange ? 'required' : '' ?> minlength="12" autocomplete="new-password"></label>
      <label>Confirm new password<input type="password" name="password_confirmation" <?= $mustChange ? 'required' : '' ?> minlength="12" autocomplete="new-password"></label>
      <button class="primary-button" type="submit"><?= $mustChange ? 'Save credentials' : 'Update account' ?></button>
      <?php if (!$mustChange): ?><a class="text-link" href="/admin/">Return to dashboard</a><?php endif; ?>
    </form>
  </main>
</body>
</html>
