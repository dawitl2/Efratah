<?php

declare(strict_types=1);

// Copy this file to config.php on the server and replace every CHANGE_ME value.
// api/config.php is ignored by Git and blocked from direct web access.
return [
    'app_url' => 'https://efratah.et',
    'app_secret' => 'CHANGE_ME_TO_A_RANDOM_64_CHARACTER_SECRET',
    'install_token' => 'CHANGE_ME_TO_A_DIFFERENT_RANDOM_INSTALL_TOKEN',
    'recovery_token' => 'CHANGE_ME_TO_A_PRIVATE_CREDENTIAL_RECOVERY_TOKEN',
    'database' => [
        // Use the exact values shown by Plesk under Database > Connection Info.
        // A combined value such as mysql-db01.remote:31636 is also accepted.
        'host' => 'CHANGE_ME_DATABASE_HOST',
        'port' => 3306,
        'name' => 'CHANGE_ME_DATABASE_NAME',
        'user' => 'CHANGE_ME_DATABASE_USER',
        'password' => 'CHANGE_ME_DATABASE_PASSWORD',
    ],
    'session_name' => 'efratah_admin',
    'session_timeout' => 1800,
    'max_upload_bytes' => 8388608,
];
