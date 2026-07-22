<?php
declare(strict_types=1);

require_once __DIR__ . '/default-content.php';

function cms_config(): array
{
    static $config;
    if (is_array($config)) {
        return $config;
    }

    $path = dirname(__DIR__) . '/config.php';
    if (!is_file($path)) {
        throw new RuntimeException('The application is not configured yet. Copy api/config.example.php to api/config.php.');
    }

    $loaded = require $path;
    if (!is_array($loaded)) {
        throw new RuntimeException('api/config.php must return a configuration array.');
    }

    foreach (['app_url', 'app_secret', 'install_token', 'recovery_token', 'database'] as $required) {
        if (!array_key_exists($required, $loaded)) {
            throw new RuntimeException('Configuration value is missing: ' . $required);
        }
    }
    if (!is_array($loaded['database'])) {
        throw new RuntimeException('The database configuration must be an array.');
    }
    foreach (['host', 'name', 'user', 'password'] as $required) {
        $value = $loaded['database'][$required] ?? '';
        if (!is_string($value) || trim($value) === '' || str_contains($value, 'CHANGE_ME')) {
            throw new RuntimeException('Database configuration value is missing: ' . $required);
        }
    }
    foreach (['app_url', 'app_secret', 'install_token', 'recovery_token'] as $required) {
        $value = $loaded[$required];
        if (!is_string($value) || trim($value) === '' || str_contains($value, 'CHANGE_ME')) {
            throw new RuntimeException('Configuration value is incomplete: ' . $required);
        }
    }
    if (strlen((string)$loaded['app_secret']) < 32 || strlen((string)$loaded['install_token']) < 32 || strlen((string)$loaded['recovery_token']) < 32) {
        throw new RuntimeException('app_secret, install_token and recovery_token must each contain at least 32 characters.');
    }

    $config = $loaded;
    return $config;
}

function cms_db(): PDO
{
    static $pdo;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $database = cms_config()['database'];
    $host = trim((string)$database['host']);
    $port = (int)($database['port'] ?? 3306);
    if (preg_match('/^([^:]+):(\d+)$/', $host, $matches)) {
        $host = $matches[1];
        $port = (int)$matches[2];
    }
    if ($port < 1 || $port > 65535) {
        throw new RuntimeException('The database port must be between 1 and 65535.');
    }
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $host, $port, $database['name']);
    $pdo = new PDO($dsn, $database['user'], $database['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function cms_is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

function cms_security_headers(bool $admin = false): void
{
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    header('X-Frame-Options: DENY');
    if ($admin) {
        header("Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
    }
}

function cms_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $config = cms_config();
    session_name((string)($config['session_name'] ?? 'efratah_admin'));
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/admin',
        'secure' => cms_is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_start();
}

function cms_csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf'];
}

function cms_require_csrf(): void
{
    $submitted = (string)($_POST['csrf'] ?? '');
    if ($submitted === '' || !hash_equals(cms_csrf_token(), $submitted)) {
        http_response_code(403);
        exit('Invalid or expired form token. Please return to the dashboard and try again.');
    }
}

function cms_admin_count(PDO $pdo): int
{
    try {
        return (int)$pdo->query('SELECT COUNT(*) FROM cms_admins')->fetchColumn();
    } catch (PDOException $exception) {
        if ($exception->getCode() === '42S02') {
            return 0;
        }
        throw $exception;
    }
}

function cms_require_admin(bool $allowPasswordChange = false): array
{
    cms_start_session();
    $admin = $_SESSION['admin'] ?? null;
    $timeout = (int)(cms_config()['session_timeout'] ?? 1800);
    $lastActivity = (int)($_SESSION['last_activity'] ?? 0);
    if (!is_array($admin) || !$lastActivity || (time() - $lastActivity) > $timeout) {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', (bool)$params['secure'], (bool)$params['httponly']);
        }
        session_destroy();
        header('Location: /admin/');
        exit;
    }
    $_SESSION['last_activity'] = time();
    if (!empty($admin['must_change_password']) && !$allowPasswordChange) {
        header('Location: /admin/password.php?required=1');
        exit;
    }
    return $admin;
}

function cms_ip_hash(): string
{
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    return hash_hmac('sha256', $ip, (string)cms_config()['app_secret']);
}

function cms_login_is_rate_limited(PDO $pdo): bool
{
    $statement = $pdo->prepare('SELECT COUNT(*) FROM cms_login_attempts WHERE ip_hash = ? AND successful = 0 AND attempted_at >= (NOW() - INTERVAL 15 MINUTE)');
    $statement->execute([cms_ip_hash()]);
    return (int)$statement->fetchColumn() >= 5;
}

function cms_record_login(PDO $pdo, string $username, bool $successful): void
{
    $ipHash = cms_ip_hash();
    if ($successful) {
        $clear = $pdo->prepare('DELETE FROM cms_login_attempts WHERE ip_hash = ? AND successful = 0');
        $clear->execute([$ipHash]);
    }
    $statement = $pdo->prepare('INSERT INTO cms_login_attempts (ip_hash, username, successful) VALUES (?, ?, ?)');
    $statement->execute([$ipHash, cms_truncate($username, 80), $successful ? 1 : 0]);
    if (random_int(1, 20) === 1) {
        $pdo->exec('DELETE FROM cms_login_attempts WHERE attempted_at < (NOW() - INTERVAL 30 DAY)');
    }
}

function cms_validate_username(string $username): string
{
    $username = trim($username);
    $length = cms_text_length($username);
    if ($length < 3 || $length > 80) {
        throw new RuntimeException('The username must contain between 3 and 80 characters.');
    }
    if (!preg_match('/^[A-Za-z0-9._-]+$/', $username)) {
        throw new RuntimeException('Use only letters, numbers, dots, hyphens and underscores in the username.');
    }
    return $username;
}

function cms_validate_password(string $password): void
{
    if (strlen($password) < 12 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
        throw new RuntimeException('Use at least 12 characters with both letters and numbers.');
    }
}

function cms_audit(PDO $pdo, ?int $adminId, string $action): void
{
    $statement = $pdo->prepare('INSERT INTO cms_audit_log (admin_id, action, ip_hash) VALUES (?, ?, ?)');
    $statement->execute([$adminId, cms_truncate($action, 80), cms_ip_hash()]);
}

function cms_content(PDO $pdo): array
{
    try {
        $statement = $pdo->query('SELECT content_json FROM cms_content WHERE id = 1');
        $json = $statement->fetchColumn();
        if (is_string($json) && $json !== '') {
            $decoded = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
            if (is_array($decoded)) {
                return cms_normalize_content($decoded, default_content());
            }
        }
    } catch (PDOException $exception) {
        if ($exception->getCode() !== '42S02') {
            throw $exception;
        }
    } catch (JsonException $exception) {
        error_log('EFRATAH CMS content JSON error: ' . $exception->getMessage());
    }
    return default_content();
}

function cms_save_content(PDO $pdo, array $content, int $adminId): void
{
    $normalized = cms_normalize_content($content, default_content());
    $json = json_encode($normalized, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    $statement = $pdo->prepare('INSERT INTO cms_content (id, content_json, updated_by) VALUES (1, ?, ?) ON DUPLICATE KEY UPDATE content_json = VALUES(content_json), updated_by = VALUES(updated_by), updated_at = CURRENT_TIMESTAMP');
    $statement->execute([$json, $adminId]);
}

function cms_blank_content($template)
{
    if (!is_array($template)) {
        return '';
    }
    $blank = [];
    foreach ($template as $key => $value) {
        $blank[$key] = cms_blank_content($value);
    }
    return $blank;
}

function cms_normalize_content($input, $template, string $path = '')
{
    if (is_array($template)) {
        if (!is_array($input)) {
            return $template;
        }
        if (array_is_list($template) && isset($template[0]) && is_array($template[0]) && array_is_list($input)) {
            $maximum = preg_match('/^journeys\.\d+\.images$/', $path) ? 5 : ($path === 'journeys' ? 30 : count($template));
            $normalizedList = [];
            foreach (array_slice($input, 0, $maximum) as $index => $item) {
                $itemTemplate = $template[$index] ?? cms_blank_content($template[0]);
                $itemPath = $path === '' ? (string)$index : $path . '.' . $index;
                $normalizedList[] = cms_normalize_content($item, $itemTemplate, $itemPath);
            }
            return $normalizedList;
        }
        $normalized = [];
        foreach ($template as $key => $templateValue) {
            $itemPath = $path === '' ? (string)$key : $path . '.' . $key;
            $normalized[$key] = array_key_exists($key, $input)
                ? cms_normalize_content($input[$key], $templateValue, $itemPath)
                : $templateValue;
        }
        return $normalized;
    }
    if (!is_scalar($input)) {
        return (string)$template;
    }
    $value = trim((string)$input);
    return cms_truncate($value, 12000);
}

function cms_truncate(string $value, int $length): string
{
    return function_exists('mb_substr') ? mb_substr($value, 0, $length) : substr($value, 0, $length);
}

function cms_text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
}

function cms_set_path(array &$content, string $path, string $value): bool
{
    $segments = array_values(array_filter(explode('.', $path), static fn($segment) => $segment !== ''));
    if (!$segments) {
        return false;
    }
    $cursor =& $content;
    foreach ($segments as $index => $segment) {
        $key = ctype_digit($segment) ? (int)$segment : $segment;
        if (!array_key_exists($key, $cursor)) {
            return false;
        }
        if ($index === count($segments) - 1) {
            if (is_array($cursor[$key])) {
                return false;
            }
            $cursor[$key] = $value;
            return true;
        }
        if (!is_array($cursor[$key])) {
            return false;
        }
        $cursor =& $cursor[$key];
    }
    return false;
}

function cms_store_upload(array $file): string
{
    $config = cms_config();
    $maximum = (int)($config['max_upload_bytes'] ?? 8388608);
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('The image upload did not complete.');
    }
    if ((int)$file['size'] < 1 || (int)$file['size'] > $maximum) {
        throw new RuntimeException('The image must be smaller than ' . round($maximum / 1048576) . ' MB.');
    }
    $temporary = (string)$file['tmp_name'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($temporary);
    $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!isset($extensions[$mime])) {
        throw new RuntimeException('Only JPG, PNG and WebP images are allowed.');
    }
    $directory = dirname(__DIR__, 2) . '/uploads';
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        throw new RuntimeException('The uploads directory could not be created.');
    }
    $filename = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
    if (!move_uploaded_file($temporary, $directory . '/' . $filename)) {
        throw new RuntimeException('The uploaded image could not be saved.');
    }
    return '/uploads/' . $filename;
}

function cms_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function cms_label(string $key): string
{
    return ucwords(str_replace('_', ' ', $key));
}

function cms_is_image_value(string $key, string $value): bool
{
    return in_array($key, ['image', 'src', 'cover', 'person_image', 'background_image', 'portrait_image'], true)
        || (bool)preg_match('/\.(?:jpe?g|png|webp)(?:\?.*)?$/i', $value);
}

function cms_image_preview_url(string $value): ?string
{
    $value = trim($value);
    if ($value === '') {
        return null;
    }
    if (str_starts_with($value, '/images/') || str_starts_with($value, '/uploads/')) {
        return $value;
    }
    $appUrl = rtrim((string)cms_config()['app_url'], '/');
    if (str_starts_with($value, $appUrl . '/images/') || str_starts_with($value, $appUrl . '/uploads/')) {
        return $value;
    }
    return null;
}

function cms_render_editor_fields(array $values, string $name = 'content', string $path = '', int $depth = 0, array $readonlyKeys = ['slug']): void
{
    static $uploadIndex = 0;
    foreach ($values as $key => $value) {
        $keyString = (string)$key;
        $fieldName = $name . '[' . $keyString . ']';
        $fieldPath = $path === '' ? $keyString : $path . '.' . $keyString;
        $label = is_int($key) ? 'Item ' . ($key + 1) : cms_label($keyString);
        if (is_array($value)) {
            if (preg_match('/^journeys\.(\d+)$/', $fieldPath, $matches)) {
                $journeyIndex = (int)$matches[1];
                $placeName = trim((string)($value['name'] ?? '')) ?: 'Untitled place';
                $region = trim((string)($value['region'] ?? '')) ?: 'No region entered';
                echo '<details class="journey-editor-item"' . ($journeyIndex === 0 ? ' open' : '') . '><summary><span class="journey-summary-number">' . str_pad((string)($journeyIndex + 1), 2, '0', STR_PAD_LEFT) . '</span><span><strong>' . cms_escape($placeName) . '</strong><small>' . cms_escape($region) . '</small></span><span class="summary-toggle" aria-hidden="true"></span></summary><div class="journey-editor-content">';
                cms_render_editor_fields($value, $fieldName, $fieldPath, $depth + 1, $readonlyKeys);
                echo '<div class="journey-item-actions"><button class="danger-button" type="submit" name="action" value="delete_journey:' . $journeyIndex . '" formnovalidate data-confirm="Remove this place and its gallery?">Remove place</button></div></div></details>';
                continue;
            }
            if (preg_match('/^journeys\.(\d+)\.images\.(\d+)$/', $fieldPath, $matches)) {
                $journeyIndex = (int)$matches[1];
                $imageIndex = (int)$matches[2];
                echo '<details class="gallery-editor-item"><summary><span>Gallery image ' . ($imageIndex + 1) . '</span><span class="summary-toggle" aria-hidden="true"></span></summary><div class="gallery-editor-content">';
                cms_render_editor_fields($value, $fieldName, $fieldPath, $depth + 1, $readonlyKeys);
                echo '<button class="danger-button compact" type="submit" name="action" value="delete_journey_image:' . $journeyIndex . ':' . $imageIndex . '" formnovalidate>Remove image</button></div></details>';
                continue;
            }
            echo '<fieldset class="editor-group depth-' . $depth . '"><legend>' . cms_escape($label) . '</legend>';
            cms_render_editor_fields($value, $fieldName, $fieldPath, $depth + 1, $readonlyKeys);
            echo '</fieldset>';
            continue;
        }
        $stringValue = (string)$value;
        $readonly = in_array($keyString, $readonlyKeys, true);
        $type = filter_var($stringValue, FILTER_VALIDATE_URL) ? 'url' : 'text';
        $isLong = cms_text_length($stringValue) > 90 || in_array($keyString, ['body', 'intro', 'summary', 'context', 'reflection', 'description', 'text'], true);
        echo '<label class="editor-field"><span>' . cms_escape($label) . ($readonly ? ' <small>route key — read only</small>' : '') . '</span>';
        if ($isLong) {
            echo '<textarea name="' . cms_escape($fieldName) . '" rows="4"' . ($readonly ? ' readonly' : '') . '>' . cms_escape($stringValue) . '</textarea>';
        } else {
            echo '<input type="' . $type . '" name="' . cms_escape($fieldName) . '" value="' . cms_escape($stringValue) . '"' . ($readonly ? ' readonly' : '') . '>';
        }
        if (!$readonly && cms_is_image_value($keyString, $stringValue)) {
            $token = 'upload_' . $uploadIndex++;
            $previewUrl = cms_image_preview_url($stringValue);
            if ($previewUrl !== null) {
                echo '<span class="image-preview" role="button" tabindex="0" data-lightbox-src="' . cms_escape($previewUrl) . '" data-lightbox-alt="Current ' . cms_escape($label) . '"><img src="' . cms_escape($previewUrl) . '" alt="Current ' . cms_escape($label) . ' preview" loading="lazy"><small>Click to preview</small></span>';
            }
            echo '<span class="upload-row"><input type="file" name="asset_uploads[' . $token . ']" accept="image/jpeg,image/png,image/webp"><input type="hidden" name="upload_paths[' . $token . ']" value="' . cms_escape($fieldPath) . '"><small>Optional replacement: JPG, PNG or WebP, maximum 8 MB.</small></span>';
        }
        echo '</label>';
    }
    if ($path === 'journeys') {
        echo '<div class="collection-action"><button class="secondary-button" type="submit" name="action" value="add_journey" formnovalidate><span aria-hidden="true">+</span> Add a new place</button><small>New places are added at the end of the journey list.</small></div>';
    } elseif (preg_match('/^journeys\.(\d+)\.images$/', $path, $matches)) {
        $journeyIndex = (int)$matches[1];
        if (count($values) < 5) {
            echo '<div class="collection-action compact"><button class="secondary-button" type="submit" name="action" value="add_journey_image:' . $journeyIndex . '" formnovalidate><span aria-hidden="true">+</span> Add gallery image</button><small>' . count($values) . ' of 5 image slots used.</small></div>';
        } else {
            echo '<p class="collection-limit">Maximum of five gallery images reached.</p>';
        }
    }
}
