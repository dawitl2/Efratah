<?php
declare(strict_types=1);

header('Location: /admin/account.php' . (!empty($_GET['required']) ? '?required=1' : ''));
exit;
