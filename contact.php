<?php
/**
 * Form kontak Awai Consulting - kirim pesan ke email.
 * Butuh hosting dengan PHP dan fungsi mail() aktif.
 */

declare(strict_types=1);

session_start();

/* ---------------------------------------------------------------- Konfigurasi */
$RECIPIENT  = 'firdauskoder@gmail.com';
$FROM_EMAIL = 'kontak@awaiconsulting.id'; // sebaiknya alamat di domain yang kamu miliki
$SITE_NAME  = 'Awai Consulting';

/* ---------------------------------------------------------------------- Helper */
function respond(int $status, bool $ok, string $message): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function post(string $key): string
{
    return trim((string) ($_POST[$key] ?? ''));
}

function text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
}

/* -------------------------------------------------------------------- Validasi */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Metode tidak diizinkan.');
}

$name     = post('name');
$contact  = post('wa');
$service  = post('service');
$message  = post('message');
$honeypot = post('website');

// Kolom jebakan spam: harus selalu kosong.
if ($honeypot !== '') {
    respond(400, false, 'Permintaan ditolak.');
}

$errors = [];
if ($name === '' || text_length($name) > 100) {
    $errors[] = 'Nama wajib diisi (maks. 100 karakter).';
}
if ($contact === '' || text_length($contact) > 60) {
    $errors[] = 'Nomor kontak wajib diisi (maks. 60 karakter).';
}
if ($service === '' || text_length($service) > 100) {
    $errors[] = 'Layanan wajib dipilih.';
}
if ($message === '' || text_length($message) > 5000) {
    $errors[] = 'Pesan wajib diisi (maks. 5000 karakter).';
}

// Captcha: jawaban disimpan di session oleh captcha.php (berlaku 10 menit).
$captchaAnswer = $_SESSION['captcha'] ?? null;
unset($_SESSION['captcha']);
$captchaInput = post('captcha');
if (!$captchaAnswer || (time() - (int) $captchaAnswer['time']) > 600) {
    $errors[] = 'Verifikasi kedaluwarsa. Muat ulang halaman lalu coba lagi.';
} elseif (!is_numeric($captchaInput) || (int) $captchaInput !== (int) $captchaAnswer['answer']) {
    $errors[] = 'Jawaban verifikasi salah.';
}

// Cegah header injection.
foreach ([$name, $contact, $service] as $value) {
    if (preg_match('/[\r\n]/', $value)) {
        $errors[] = 'Input tidak valid.';
    }
}

if ($errors) {
    respond(422, false, implode(' ', array_unique($errors)));
}

/* ----------------------------------------------------------------------- Email */
// Kalau pengirim mengisi alamat email di kolom kontak, pakai sebagai Reply-To.
$replyTo = filter_var($contact, FILTER_VALIDATE_EMAIL) ? $contact : $FROM_EMAIL;

$subject = 'Pesan baru dari website - ' . $service;
if (function_exists('mb_encode_mimeheader')) {
    $subject = mb_encode_mimeheader($subject, 'UTF-8');
}

$body = "Nama         : {$name}\n"
      . "Nomor kontak : {$contact}\n"
      . "Layanan      : {$service}\n"
      . "Dikirim      : " . date('Y-m-d H:i:s') . "\n"
      . "IP           : " . ($_SERVER['REMOTE_ADDR'] ?? '-') . "\n"
      . "\nPesan:\n{$message}\n";

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    "From: {$SITE_NAME} <{$FROM_EMAIL}>",
    "Reply-To: {$replyTo}",
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($RECIPIENT, $subject, $body, implode("\r\n", $headers));

if (!$sent) {
    respond(500, false, 'Email gagal dikirim. Coba lagi atau hubungi kami lewat kontak lain.');
}

respond(200, true, 'Pesan berhasil dikirim.');
