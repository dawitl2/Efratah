# EFRATAH

EFRATAH is a statically exported Next.js website with a small PHP/MySQL content dashboard. It is designed for Ethio telecom Linux hosting and follows the same deployment model as Amha Tours:

- Next.js builds locally into `out/`.
- Everything inside `out/` is uploaded directly into Plesk `httpdocs`.
- PHP runs only the CMS and JSON API.
- The server configuration is `httpdocs/api/config.php`.
- The one-time installer is `https://efratah.et/admin/setup/`.

## Local frontend

Requirements: Node.js 20.9 or newer.

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Local CMS

The CMS requires MySQL and PHP with PDO MySQL enabled.

1. Create an empty MySQL database and a read/write database user.
2. Copy `public/api/config.example.php` to `public/api/config.php`.
3. Replace every `CHANGE_ME` value.
4. Run PHP from the `public` directory:

```powershell
php -S localhost:8080 -t public
```

5. Open `http://localhost:8080/admin/setup/`.

The public Next.js development site reads CMS content from `http://localhost:8080/api/content.php` when opened on port 3000.

## Configuration format

The real `api/config.php` uses the following shape:

```php
<?php

declare(strict_types=1);

return [
    'app_url' => 'https://efratah.et',
    'app_secret' => 'REPLACE_WITH_64_RANDOM_HEX_CHARACTERS',
    'install_token' => 'REPLACE_WITH_A_DIFFERENT_64_CHARACTER_VALUE',
    'database' => [
        'host' => 'REPLACE_WITH_PLESK_DATABASE_HOST',
        'port' => 3306,
        'name' => 'REPLACE_WITH_FULL_DATABASE_NAME',
        'user' => 'REPLACE_WITH_FULL_DATABASE_USERNAME',
        'password' => 'REPLACE_WITH_DATABASE_PASSWORD',
    ],
    'session_name' => 'efratah_admin',
    'session_timeout' => 1800,
    'max_upload_bytes' => 8388608,
];
```

Use the exact host and port from Plesk **Connection Info**. The code accepts either of these formats:

```php
'host' => 'mysql-db01.remote',
'port' => 31636,
```

or:

```php
'host' => 'mysql-db01.remote:31636',
'port' => 3306,
```

The combined host value takes precedence over the separate `port` value.

Generate the two secrets by running this PowerShell command twice:

```powershell
$bytes = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); -join ($bytes | ForEach-Object { $_.ToString("x2") })
```

Never reuse a database password as either application secret. Never commit or share `api/config.php`.

## Build and package

Run:

```powershell
npm run release:plesk
```

This performs linting, builds the static export, verifies the required PHP files, and creates:

```text
dist/efratah-plesk.zip
```

The ZIP contains the contents of `out/` at its top level. `index.html` is not wrapped inside an extra `out` directory.

## Clean Plesk installation

### 1. Back up first

Download a backup of the current `httpdocs` and any database content that matters. Never delete `logs` or `error_docs` from the domain home directory.

### 2. Create the database

In Plesk:

1. Open **Databases**.
2. Select **Add Database**.
3. Create the EFRATAH database.
4. Create a dedicated database user with a generated password.
5. Assign **Read and Write** access.
6. Record the exact database name, username, password, host, and port.
7. Open **Connection Info** and copy the values exactly.

Do not import `schema.sql`. The installer creates the tables.

If phpMyAdmin reports `Plugin 'mysql_native_password' is not loaded` immediately after the new user is created, stop. That account was provisioned incorrectly by the hosting server and the host must migrate it to `caching_sha2_password`. Rebuilding the website cannot repair a rejected MySQL account.

### 3. Clear and upload `httpdocs`

1. Open **Files > httpdocs**.
2. After confirming the backup exists, remove the old contents of `httpdocs`.
3. Upload `dist/efratah-plesk.zip` into `httpdocs`.
4. Select the archive and choose **Archive > Extract Files**.
5. Confirm `httpdocs/index.html` exists directly at that path.
6. Confirm `httpdocs/admin`, `httpdocs/api`, `httpdocs/images`, `httpdocs/uploads`, and `httpdocs/_next` exist.
7. Enable **Show hidden files** and confirm `.htaccess` files were extracted.
8. Delete the uploaded ZIP after successful extraction.

### 4. Create `api/config.php`

1. Open `httpdocs/api`.
2. Copy `config.example.php`.
3. Name the copy `config.php`.
4. Edit `config.php`.
5. Enter the new database and secret values.
6. Save.

Do not rename or edit `config.example.php`; retain it as a reference. The real configuration is `config.php`.

### 5. Run setup

Open:

```text
https://efratah.et/admin/setup/
```

Enter the `install_token` from `api/config.php`. The installer creates the tables, initial content, and this temporary dashboard account:

```text
Username: admin
Password: admin123
```

The installer then locks itself. Sign in at `/admin/` with the temporary account. The dashboard immediately requires a new password of at least 12 characters containing letters and numbers before any content can be edited.

### 6. Verify

Check:

```text
https://efratah.et/
https://efratah.et/api/content.php
https://efratah.et/admin/
https://efratah.et/admin/setup/
```

The API should return JSON. The admin page should accept the dashboard credentials. The setup page should report that setup is locked.

Upload one test image and save one harmless text change. Refresh the public page to confirm the CMS update appears.

## Production file structure

```text
httpdocs/
├── index.html
├── .htaccess
├── admin/
│   ├── index.php
│   ├── password.php
│   ├── logout.php
│   ├── setup/
│   └── assets/
├── api/
│   ├── .htaccess
│   ├── config.example.php
│   ├── config.php
│   ├── content.php
│   ├── install.php
│   └── lib/
├── uploads/
├── images/
├── _next/
├── sitemap.xml
└── robots.txt
```

## Security notes

- `api/config.php` is denied from direct web access by `api/.htaccess`.
- Passwords are stored with `password_hash`, never as plain text.
- Admin forms use CSRF protection and secure session cookies.
- Login attempts are rate limited.
- Uploads accept validated JPG, PNG and WebP files only.
- Keep a unique database password, application secret, installation token and dashboard password.
- Rotate any credential that has been pasted into chat, email, screenshots or tickets.
