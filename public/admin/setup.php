<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/_cms/bootstrap.php';

cms_security_headers(true);
cms_start_session();

$error = '';
$complete = false;

try {
    $pdo = cms_db();
    if (cms_admin_count($pdo) > 0) {
        http_response_code(404);
        exit('Setup is already disabled.');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
        cms_require_csrf();
        $token = (string)($_POST['setup_token'] ?? '');
        $username = trim((string)($_POST['username'] ?? ''));
        $password = (string)($_POST['password'] ?? '');
        $confirmation = (string)($_POST['password_confirmation'] ?? '');

        if (!hash_equals((string)cms_config()['setup_token'], $token)) {
            throw new RuntimeException('The setup token is not correct.');
        }
        if (!preg_match('/^[A-Za-z0-9._-]{4,80}$/', $username)) {
            throw new RuntimeException('Use 4–80 letters, numbers, dots, underscores or hyphens for the username.');
        }
        if (strlen($password) < 12 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
            throw new RuntimeException('Use at least 12 characters with both letters and numbers.');
        }
        if (!hash_equals($password, $confirmation)) {
            throw new RuntimeException('The two passwords do not match.');
        }

        $schema = file_get_contents(dirname(__DIR__) . '/_cms/schema.sql');
        if (!is_string($schema) || $schema === '') {
            throw new RuntimeException('The database schema file is missing.');
        }
        foreach (array_filter(array_map('trim', explode(';', $schema))) as $statementSql) {
            $pdo->exec($statementSql);
        }
        if (cms_admin_count($pdo) > 0) {
            throw new RuntimeException('An administrator already exists.');
        }
        $pdo->beginTransaction();
        $statement = $pdo->prepare('INSERT INTO cms_admins (username, password_hash) VALUES (?, ?)');
        $statement->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
        $adminId = (int)$pdo->lastInsertId();
        cms_save_content($pdo, default_content(), $adminId);
        cms_audit($pdo, $adminId, 'initial_setup');
        $pdo->commit();
        $complete = true;
    }
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $error = $exception->getMessage();
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>EFRATAH CMS setup</title>
  <link rel="stylesheet" href="/admin/assets/admin.css">
</head>
<body class="auth-page">
  <main class="auth-card">
    <p class="eyebrow">EFRATAH CMS</p>
    <?php if ($complete): ?>
      <h1>Setup complete.</h1>
      <p>The first administrator and the editable content have been created.</p>
      <a class="primary-button" href="/admin/">Continue to sign in</a>
      <p class="security-note">For defense in depth, delete <code>admin/setup.php</code> from Plesk after confirming the login works.</p>
    <?php else: ?>
      <h1>Create the first administrator.</h1>
      <p>This page works only while no administrator exists.</p>
      <?php if ($error): ?><div class="alert error"><?= cms_escape($error) ?></div><?php endif; ?>
      <form method="post" autocomplete="off">
        <input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>">
        <label>Setup token<input type="password" name="setup_token" required autocomplete="off"></label>
        <label>Admin username<input name="username" required minlength="4" maxlength="80" autocomplete="username"></label>
        <label>Admin password<input type="password" name="password" required minlength="12" autocomplete="new-password"></label>
        <label>Confirm password<input type="password" name="password_confirmation" required minlength="12" autocomplete="new-password"></label>
        <button class="primary-button" type="submit">Finish secure setup</button>
      </form>
    <?php endif; ?>
  </main>
</body>
</html>
