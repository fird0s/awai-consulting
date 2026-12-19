<?php
/**
 * Membuat soal captcha sederhana untuk form kontak.
 * Jawabannya disimpan di session dan diverifikasi oleh contact.php.
 */

declare(strict_types=1);

session_start();

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

$a = random_int(1, 9);
$b = random_int(1, 9);

$_SESSION['captcha'] = [
    'answer' => $a + $b,
    'time'   => time(),
];

echo json_encode([
    'ok'       => true,
    'question' => $a . ' + ' . $b . ' = ?',
], JSON_UNESCAPED_UNICODE);
