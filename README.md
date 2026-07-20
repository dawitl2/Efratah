# EFRATAH website and CMS

EFRATAH is a personal-brand and Ethiopian cultural-storytelling website. The public site is built with Next.js and exported as static files. A small PHP/MySQL content-management system (CMS) powers the private dashboard at `/admin/`.

The production domain configured in the project is **https://efratah.et**.

## What is included

- Responsive public website: Home, Story, Journey, three journey chapters, and Collaborate.
- Image galleries with keyboard, touch, backdrop-click, and close-button controls.
- Private PHP dashboard at `https://efratah.et/admin/`.
- Editable public text, links, social/contact details, SEO titles/descriptions, existing journey content, and images.
- Secure first-admin setup and password-change flow.
- MySQL storage with one database, suitable for Ethio telecom Linux Bronze hosting.
- Static export to `out/`, ready for manual upload through Plesk.

The dashboard intentionally does not add or remove page routes. It edits the existing pages and the three existing journey chapters. Adding a fourth journey route still requires a code change and a new build.

## Hosting compatibility

Ethio telecom currently lists the **Linux Bronze** package at **ETB 650 per year** with 5 GB storage, 50 GB bandwidth, one MySQL database, five email accounts, five subdomains, one website, Plesk, and free SSL. This project uses exactly one MySQL database and does not require a Node.js server in production.

Official references:

- [Ethio telecom domain and hosting packages](https://www.ethiotelecom.et/domain-name-webhosting-email-services/)
- [Ethio telecom Linux hosting order page](https://myportal.ethiotelecom.et/cart.php?gid=2)
- [Plesk PHP settings](https://docs.plesk.com/en-US/obsidian/administrator-guide/website-management/websites-and-domains/hosting-settings/web-scripting-settings/php-settings.70742/)
- [Plesk hosting settings and document root](https://docs.plesk.com/en-US/obsidian/quick-start-guide/plesk-functionality-explained/managing-web-hosting.74401/)

## Requirements on this computer

- Node.js 20.9 or newer
- npm
- PHP 8.1 or newer for the local dashboard
- MySQL 8 or MariaDB 10.4 or newer for the local dashboard

The public frontend can be developed without PHP or MySQL. It will use its built-in fallback content.

## Run the public site locally

Open PowerShell in this project folder:

```powershell
cd C:\Users\enkud\Desktop\Projects\efratah
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To stop it, return to that PowerShell window and press `Ctrl+C`. If PowerShell asks `Terminate batch job (Y/N)?`, type `Y` and press Enter.

## Run the dashboard locally

The dashboard needs a local MySQL database and a private configuration file.

### 1. Create the local database

If MySQL is installed and running, use MySQL Workbench or run:

```powershell
mysql -u root -p -e "CREATE DATABASE efratah_local CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Enter the local MySQL root password when prompted. Using a separate local database user is better than using `root` long-term.

### 2. Create the private configuration

At the project root, create a folder named `private`. Inside it, create `efratah-config.php`.

Copy this exact template and replace every value beginning with `REPLACE_`:

```php
<?php
return [
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => 'efratah_local',
    'db_user' => 'REPLACE_LOCAL_MYSQL_USER',
    'db_password' => 'REPLACE_LOCAL_MYSQL_PASSWORD',
    'setup_token' => 'REPLACE_WITH_AT_LEAST_32_RANDOM_CHARACTERS',
    'session_name' => 'efratah_admin',
    'session_timeout' => 1800,
    'max_upload_bytes' => 8388608,
];
```

Generate a strong setup token in PowerShell:

```powershell
$tokenBytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Fill($tokenBytes)
[Convert]::ToHexString($tokenBytes).ToLower()
```

Copy the printed 64-character value into `setup_token`. Never commit or upload this configuration into `httpdocs`.

### 3. Start both local servers

Terminal 1 — public frontend:

```powershell
cd C:\Users\enkud\Desktop\Projects\efratah
npm run dev
```

Terminal 2 — PHP CMS and API:

```powershell
cd C:\Users\enkud\Desktop\Projects\efratah
php -S localhost:8080 -t public
```

Open the one-time setup page:

- [http://localhost:8080/admin/setup.php](http://localhost:8080/admin/setup.php)

Enter the setup token from the private configuration, choose a non-obvious username, and create a password with at least 12 characters containing letters and numbers.

Then use:

- Dashboard: [http://localhost:8080/admin/](http://localhost:8080/admin/)
- Public site: [http://localhost:3000](http://localhost:3000)

The public site automatically reads local CMS content from port 8080 when it is opened on port 3000.

To stop everything, press `Ctrl+C` once in each of the two PowerShell windows. MySQL may remain running as a Windows service; it is safe to leave it running. If you want to stop that service, use Windows Services and stop the service named `MySQL80` only if no other local project is using it.

## Build the manual-upload release

Run:

```powershell
cd C:\Users\enkud\Desktop\Projects\efratah
npm install
npm run lint
npm run build
```

The upload-ready website will be in:

```text
C:\Users\enkud\Desktop\Projects\efratah\out
```

Create a ZIP file containing the **contents** of `out`:

```powershell
Compress-Archive -Path .\out\* -DestinationPath .\efratah-release.zip -Force
```

Before uploading, open the ZIP and confirm it contains `index.html`, `.htaccess`, `admin`, `api`, `_cms`, `_next`, `images`, and `uploads` at the top level. Do not upload the parent `out` folder as a nested folder inside `httpdocs`.

## Deploy manually to Ethio telecom Plesk

No deployment or Git push is performed by this project. Follow these steps manually.

### 1. Enter Plesk

1. Sign in to the [Ethio telecom hosting portal](https://myportal.ethiotelecom.et/clientarea.php).
2. Open **Services** or **My Services**.
3. Select the active **Linux Bronze** hosting service for `efratah.et`.
4. Choose **Login to Plesk** or **Manage Hosting**.

The exact wording can vary slightly with the portal version.

### 2. Confirm the domain and PHP

1. In Plesk, open **Websites & Domains**.
2. Confirm that the site is `efratah.et` and its document root is `httpdocs`.
3. Open **PHP** or **Hosting & DNS → Hosting**.
4. Enable PHP support.
5. Select PHP **8.2 or 8.3** if available. PHP 8.1 is the minimum.
6. Choose **PHP-FPM served by Apache** or **FastCGI** when Plesk offers a handler choice.

### 3. Create the one MySQL database

1. Open **Databases**.
2. Click **Add Database**.
3. Suggested database name: `efratah_cms`.
4. Associate it with `efratah.et` if Plesk asks.
5. Create a new database user. Suggested user name: `efratah_admin_db`.
6. Let Plesk generate a long random password and save it in a password manager.
7. Record the exact database name, database username, password, host, and port shown by Plesk. Plesk may prefix the names automatically; use the full prefixed values.

Do not import `schema.sql` manually. The secure setup page creates the tables.

### 4. Create the private production configuration

This file must sit outside the public `httpdocs` directory.

1. Open **Files** or **File Manager**.
2. Go to the domain home directory—the directory that contains `httpdocs`.
3. Create a sibling directory named `private` if it does not already exist.
4. Inside `private`, create `efratah-config.php`.
5. Paste the following and replace every `REPLACE_...` value with the exact values from Plesk:

```php
<?php
return [
    'db_host' => 'REPLACE_PLESK_DATABASE_HOST',
    'db_port' => 3306,
    'db_name' => 'REPLACE_FULL_PLESK_DATABASE_NAME',
    'db_user' => 'REPLACE_FULL_PLESK_DATABASE_USER',
    'db_password' => 'REPLACE_PLESK_DATABASE_PASSWORD',
    'setup_token' => 'REPLACE_WITH_AT_LEAST_32_RANDOM_CHARACTERS',
    'session_name' => 'efratah_admin',
    'session_timeout' => 1800,
    'max_upload_bytes' => 8388608,
];
```

For most Plesk MySQL installations, the database host is `localhost`. Use the value shown in Plesk if it is different. Generate the setup token with the PowerShell command shown earlier; do not reuse the database password.

Recommended permissions:

- `private` directory: `750`
- `private/efratah-config.php`: `640`
- `httpdocs/uploads`: `755`
- normal directories: `755`
- normal files: `644`

Plesk usually assigns the correct owner automatically. Do not use `777`.

### 5. Upload the release

1. Download a backup of the current `httpdocs` before changing it.
2. Open `httpdocs` in Plesk File Manager.
3. Remove only the old public-site files after the backup is complete. Do not remove the sibling `private` directory.
4. Upload `efratah-release.zip` into `httpdocs`.
5. Select the archive and choose **Extract Files**.
6. Confirm that `httpdocs/index.html`, `httpdocs/admin/index.php`, and `httpdocs/api/content.php` exist directly at those paths.
7. Confirm that `.htaccess` files were included. Plesk may hide dotfiles unless **Show hidden files** is enabled.

### 6. Secure the domain with SSL

1. In **Websites & Domains**, open **SSL/TLS Certificates** or **SSL It!**.
2. Issue the free certificate for `efratah.et` and `www.efratah.et` if the `www` DNS record exists.
3. After the certificate is valid, open **Hosting Settings** and enable **Permanent SEO-safe 301 redirect from HTTP to HTTPS**.

Do not enable the HTTPS redirect before the certificate is valid.

### 7. Run the one-time CMS setup

Open:

```text
https://efratah.et/admin/setup.php
```

1. Enter the production `setup_token` from `private/efratah-config.php`.
2. Choose a unique dashboard username. Avoid simply using `admin`.
3. Create and save a strong password with at least 12 characters.
4. Continue to the dashboard and confirm the login works.
5. In Plesk File Manager, delete `httpdocs/admin/setup.php`.

Even if the file is not deleted, setup disables itself after the first administrator exists. Deleting it is an additional security measure.

### 8. Final production checks

Open each address:

- `https://efratah.et/`
- `https://efratah.et/story/`
- `https://efratah.et/journey/`
- `https://efratah.et/journey/arba-minch/`
- `https://efratah.et/journey/entoto-maryam/`
- `https://efratah.et/journey/wenchi-crater-lake/`
- `https://efratah.et/collaborate/`
- `https://efratah.et/api/content.php`
- `https://efratah.et/admin/`

The API address should show JSON. The admin address should show the login screen, not PHP source code.

## Use the dashboard

1. Sign in at `https://efratah.et/admin/`.
2. Expand the content groups and edit the required fields.
3. For an image, either paste a public image path/URL or choose a JPG, PNG, or WebP file. The upload limit is 8 MB.
4. Click **Save website changes** once at the bottom.
5. Open or refresh the public page. Changes should appear immediately.

Route keys such as `arba-minch` are read-only to prevent broken URLs. Uploaded files receive random names, and PHP execution is blocked inside the upload directory.

## Security included

- Passwords stored with PHP `password_hash`, never as plain text.
- Prepared PDO queries.
- CSRF protection on setup, login, save, password change, and logout.
- Session ID regeneration after login.
- HTTP-only, SameSite=Strict session cookies; Secure cookies under HTTPS.
- Thirty-minute idle session timeout.
- Login throttling after five failed attempts in 15 minutes.
- Generic failed-login messages.
- Audit log for setup, login, content edits, password changes, and logout.
- File type and size validation using server-side MIME inspection.
- Random upload filenames and blocked PHP execution in `uploads`.
- Security headers and no caching on private dashboard pages.
- Database credentials stored outside the public web root.

Operational rules:

- Keep the private configuration out of `httpdocs`, ZIP files, screenshots, email, and Git.
- Use a password manager and a unique dashboard password.
- Keep HTTPS enabled.
- Delete `admin/setup.php` after first setup and after every future full-file upload.
- Do not set file or directory permissions to `777`.
- Keep PHP on a currently supported version offered by Ethio telecom/Plesk.

## Backups

Before a major edit or upload:

1. In Plesk **Databases**, select the CMS database and choose **Export Dump**.
2. In File Manager, download `httpdocs/uploads`.
3. Download `private/efratah-config.php` to an encrypted or otherwise protected location.

To restore, import the database dump, restore the uploads directory, and restore the private configuration with the same database details.

## Updating the code later

1. Make and test code/design changes locally.
2. Run `npm run lint` and `npm run build`.
3. Back up production.
4. Upload the new contents of `out` into `httpdocs`.
5. Do not delete the production database, the sibling `private` directory, or existing `httpdocs/uploads` images.
6. Delete the newly uploaded `admin/setup.php` again.

Dashboard content remains in MySQL, so rebuilding the frontend does not erase it.

## Troubleshooting

### Public site works, but dashboard shows a configuration error

Confirm this exact production path exists as a sibling to `httpdocs`:

```text
private/efratah-config.php
```

Confirm the file returns a PHP array and contains the full Plesk-prefixed database name and username.

### Database connection fails

- Recheck the database host in Plesk; try `localhost` only when Plesk lists it.
- Re-copy the full database/user names and password.
- Confirm the database user is assigned to the database.
- Confirm PHP has the `pdo_mysql` extension. Plesk PHP normally includes it.

### PHP downloads or appears as text

PHP is disabled for the domain. Enable PHP in **Websites & Domains → PHP** or **Hosting Settings**. Do not continue until `/admin/` is executed by PHP.

### Public pages show built-in text instead of dashboard edits

Open `/api/content.php`. If it shows an error, fix the CMS configuration or database connection. If it shows JSON, hard-refresh the page with `Ctrl+F5`.

### Uploaded image fails

- Use JPG, PNG, or WebP.
- Keep the file below 8 MB.
- Confirm `httpdocs/uploads` exists and is writable by the website user, normally permission `755`.
- In Plesk PHP settings, confirm `upload_max_filesize` and `post_max_size` are at least `8M` and `10M` respectively.

### “Too many unsuccessful attempts”

Wait 15 minutes, then try again. Do not keep retrying during the lockout window.

### Forgot the dashboard password

Use phpMyAdmin only as a last resort. Generate a new password hash locally:

```powershell
php -r "echo password_hash('REPLACE_WITH_A_NEW_LONG_PASSWORD', PASSWORD_DEFAULT), PHP_EOL;"
```

Then in Plesk phpMyAdmin update the correct `cms_admins.password_hash` row with the printed hash. Never place the plain password in the database.

## Important directories

```text
app/                    Next.js pages and global styles
components/             Public-site UI components
data/                   Built-in fallback content
public/admin/            Private PHP dashboard
public/api/              Public read-only content endpoint
public/_cms/             CMS backend, schema, and default content
public/uploads/          Dashboard-uploaded images
private/                 Local secret configuration; never commit or publish
out/                     Generated manual-upload release
```
