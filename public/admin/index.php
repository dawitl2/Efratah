<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/lib/bootstrap.php';

cms_security_headers(true);
cms_start_session();

$error = '';
$notice = (string)($_SESSION['notice'] ?? '');
unset($_SESSION['notice']);
$editableSections = [
    'brand' => 'Brand',
    'contact' => 'Contact & social',
    'seo' => 'Search & sharing',
    'home' => 'Home page',
    'story' => 'My story',
    'journey_page' => 'Journey landing',
    'journeys' => 'Journey entries',
    'collaborate' => 'Collaborate page',
    'partnerships' => 'Partnership services',
];
$activeSection = (string)($_POST['editor_section'] ?? $_GET['section'] ?? 'home');
if (!array_key_exists($activeSection, $editableSections)) {
    $activeSection = 'home';
}

try {
    $pdo = cms_db();
    if (cms_admin_count($pdo) === 0) {
        header('Location: /admin/setup/');
        exit;
    }

    if (empty($_SESSION['admin'])) {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
            cms_require_csrf();
            $username = trim((string)($_POST['username'] ?? ''));
            $password = (string)($_POST['password'] ?? '');
            if (cms_login_is_rate_limited($pdo)) {
                http_response_code(429);
                throw new RuntimeException('Too many unsuccessful attempts. Wait 15 minutes and try again.');
            }
            $statement = $pdo->prepare('SELECT id, username, password_hash, must_change_password FROM cms_admins WHERE username = ? LIMIT 1');
            $statement->execute([$username]);
            $record = $statement->fetch();
            $valid = is_array($record) && password_verify($password, (string)$record['password_hash']);
            cms_record_login($pdo, $username, $valid);
            if (!$valid) {
                usleep(350000);
                throw new RuntimeException('The username or password is incorrect.');
            }
            session_regenerate_id(true);
            $_SESSION['admin'] = [
                'id' => (int)$record['id'],
                'username' => (string)$record['username'],
                'must_change_password' => (bool)$record['must_change_password'],
            ];
            $_SESSION['last_activity'] = time();
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
            cms_audit($pdo, (int)$record['id'], 'login');
            header('Location: ' . (!empty($record['must_change_password']) ? '/admin/account.php?required=1' : '/admin/'));
            exit;
        }
    } else {
        $admin = cms_require_admin();
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
            cms_require_csrf();
            if ((string)($_POST['action'] ?? '') !== 'save_content') {
                throw new RuntimeException('Unknown dashboard action.');
            }
            if (!array_key_exists($activeSection, $editableSections)) {
                throw new RuntimeException('The requested website section is not editable.');
            }
            $submitted = $_POST['content'] ?? null;
            if (!is_array($submitted) || !isset($submitted[$activeSection]) || !is_array($submitted[$activeSection])) {
                throw new RuntimeException('No content was received for this section.');
            }
            $template = default_content();
            $content = cms_content($pdo);
            $content[$activeSection] = cms_normalize_content($submitted[$activeSection], $template[$activeSection]);
            $uploadPaths = $_POST['upload_paths'] ?? [];
            $files = $_FILES['asset_uploads'] ?? null;
            if (is_array($uploadPaths) && is_array($files) && isset($files['name']) && is_array($files['name'])) {
                foreach ($files['name'] as $token => $unusedName) {
                    $errorCode = (int)($files['error'][$token] ?? UPLOAD_ERR_NO_FILE);
                    if ($errorCode === UPLOAD_ERR_NO_FILE) {
                        continue;
                    }
                    $file = [
                        'name' => $files['name'][$token] ?? '',
                        'type' => $files['type'][$token] ?? '',
                        'tmp_name' => $files['tmp_name'][$token] ?? '',
                        'error' => $errorCode,
                        'size' => $files['size'][$token] ?? 0,
                    ];
                    $stored = cms_store_upload($file);
                    $path = (string)($uploadPaths[$token] ?? '');
                    if (!cms_set_path($content, $path, $stored)) {
                        throw new RuntimeException('An uploaded image could not be assigned to its field.');
                    }
                }
            }
            $pdo->beginTransaction();
            cms_save_content($pdo, $content, (int)$admin['id']);
            cms_audit($pdo, (int)$admin['id'], 'content_update');
            $pdo->commit();
            $_SESSION['notice'] = $editableSections[$activeSection] . ' saved. Refresh the public site to see it.';
            header('Location: /admin/?section=' . rawurlencode($activeSection));
            exit;
        }
    }
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $error = $exception->getMessage();
}

$loggedIn = !empty($_SESSION['admin']);
$content = $loggedIn && isset($pdo) && $pdo instanceof PDO ? cms_content($pdo) : [];
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= $loggedIn ? 'Dashboard' : 'Sign in' ?> · EFRATAH CMS</title>
  <link rel="stylesheet" href="/admin/assets/admin.css?v=20260722-3">
</head>
<body class="<?= $loggedIn ? 'dashboard-page' : 'auth-page' ?>">
<?php if (!$loggedIn): ?>
  <main class="auth-card">
    <p class="eyebrow">EFRATAH CMS</p>
    <h1>Welcome back.</h1>
    <p>Sign in to edit the public website.</p>
    <?php if ($error): ?><div class="alert error" role="alert"><?= cms_escape($error) ?></div><?php endif; ?>
    <form method="post">
      <input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>">
      <label>Username<input name="username" required autocomplete="username" autofocus></label>
      <label>Password<input type="password" name="password" required autocomplete="current-password"></label>
      <button class="primary-button" type="submit">Sign in securely</button>
      <a class="text-link" href="/admin/recover.php">Forgot username or password?</a>
    </form>
  </main>
<?php else: ?>
  <header class="dashboard-header">
    <div class="dashboard-brand">
      <span class="brand-mark" aria-hidden="true">E</span>
      <div><p class="eyebrow">EFRATAH CMS</p><h1>Content manager</h1></div>
    </div>
    <nav aria-label="Account actions">
      <a class="header-action" href="/" target="_blank" rel="noreferrer">View website <span aria-hidden="true">↗</span></a>
      <a class="header-action" href="/admin/account.php">Account</a>
      <form action="/admin/logout.php" method="post"><input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>"><button class="header-action sign-out-action" type="submit">Sign out</button></form>
    </nav>
  </header>
  <main class="dashboard-shell">
    <aside class="dashboard-sidebar">
      <div class="sidebar-account">
        <span class="account-avatar" aria-hidden="true"><?= cms_escape(strtoupper(substr((string)$_SESSION['admin']['username'], 0, 1))) ?></span>
        <span><small>Signed in as</small><strong><?= cms_escape((string)$_SESSION['admin']['username']) ?></strong></span>
      </div>
      <p class="navigation-label">Website sections</p>
      <nav class="section-navigation" aria-label="Website sections">
        <?php foreach ($editableSections as $sectionKey => $sectionLabel): ?>
          <a href="/admin/?section=<?= rawurlencode($sectionKey) ?>" <?= $sectionKey === $activeSection ? 'class="active" aria-current="page"' : '' ?>><span class="nav-marker" aria-hidden="true"></span><span><?= cms_escape($sectionLabel) ?></span></a>
        <?php endforeach; ?>
      </nav>
      <div class="sidebar-note">
        <span class="lock-mark" aria-hidden="true">✓</span>
        <div><strong>Protected settings</strong>
        <p>The footer and page addresses are locked so they cannot be changed accidentally.</p>
        </div>
      </div>
    </aside>
    <section class="editor-panel">
      <?php if ($notice): ?><div class="alert success" role="status"><?= cms_escape($notice) ?></div><?php endif; ?>
      <?php if ($error): ?><div class="alert error" role="alert"><?= cms_escape($error) ?></div><?php endif; ?>
      <div class="editor-section-heading">
        <div>
          <p class="eyebrow">Editing section</p>
          <h2><?= cms_escape($editableSections[$activeSection]) ?></h2>
          <p>Edit the fields below, then save before opening another section.</p>
        </div>
        <span class="section-status">Draft changes are local until saved</span>
      </div>
      <form method="post" enctype="multipart/form-data" action="/admin/?section=<?= rawurlencode($activeSection) ?>">
        <input type="hidden" name="csrf" value="<?= cms_escape(cms_csrf_token()) ?>">
        <input type="hidden" name="action" value="save_content">
        <input type="hidden" name="editor_section" value="<?= cms_escape($activeSection) ?>">
        <div class="editor-section-card">
          <?php cms_render_editor_fields($content[$activeSection], 'content[' . $activeSection . ']', $activeSection); ?>
        </div>
        <div class="sticky-save"><button class="primary-button" type="submit">Save <?= cms_escape($editableSections[$activeSection]) ?></button><span>Only this section will be updated.</span></div>
      </form>
    </section>
  </main>
<?php endif; ?>
</body>
</html>
