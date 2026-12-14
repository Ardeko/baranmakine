<?php
/**
 * Baran Makine — iletişim formu uç noktası
 * --------------------------------------------------------------
 * Statik site, PHP destekli (Apache) hosting'e yüklendiğinde çalışır.
 * Gelen formu doğrular, basit bot/spam korumaları uygular ve e-posta gönderir.
 * Yanıt: JSON {"ok":true} veya {"ok":false,"error":"..."}
 *
 * Ayarlar: aşağıdaki sabitleri ihtiyaca göre düzenleyin.
 */

const TO_EMAIL   = 'info@kuyumcuelaletleri.com';
const FROM_EMAIL = 'noreply@kuyumcuelaletleri.com';   // alan adınıza ait bir adres olmalı (SPF)
const SITE_NAME  = 'Baran Makine';
const MAX_PER_HOUR_PER_IP = 6;
const MIN_FILL_SECONDS = 3;                             // botlar formu anında gönderir

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'method']);
}

// Aynı kökten gelmeyen istekleri reddet (basit CSRF koruması)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host   = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== preg_replace('/:\d+$/', '', $host)) {
    respond(403, ['ok' => false, 'error' => 'origin']);
}

/** Tek satırlık alan: kontrol karakterlerini ve satır sonlarını temizle (header injection'a karşı) */
function clean_line($v, int $max): string {
    $v = is_string($v) ? $v : '';
    $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v);
    $v = trim(preg_replace('/\s+/u', ' ', $v));
    return mb_substr($v, 0, $max, 'UTF-8');
}
function clean_text($v, int $max): string {
    $v = is_string($v) ? $v : '';
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $v);
    return mb_substr(trim($v), 0, $max, 'UTF-8');
}

// Bal küpü doluysa bot kabul et, ama başarılı gibi davran
if (!empty($_POST['website'])) {
    respond(200, ['ok' => true]);
}
$elapsed = (int)($_POST['elapsed'] ?? 0);
if ($elapsed < MIN_FILL_SECONDS) {
    respond(429, ['ok' => false, 'error' => 'too-fast']);
}

$name    = clean_line($_POST['name'] ?? '', 80);
$company = clean_line($_POST['company'] ?? '', 100);
$phone   = clean_line($_POST['phone'] ?? '', 30);
$email   = clean_line($_POST['email'] ?? '', 120);
$product = clean_line($_POST['product'] ?? '', 160);
$locale  = ($_POST['locale'] ?? 'tr') === 'en' ? 'en' : 'tr';
$message = clean_text($_POST['message'] ?? '', 4000);
$consent = ($_POST['consent'] ?? '') === 'on';

if ($name === '' || $message === '' || !$consent) {
    respond(422, ['ok' => false, 'error' => 'required']);
}
if ($phone === '' && $email === '') {
    respond(422, ['ok' => false, 'error' => 'contact']);
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, ['ok' => false, 'error' => 'email']);
}
// Mesajda çok fazla bağlantı varsa spam say
if (preg_match_all('#https?://#i', $message) > 3) {
    respond(422, ['ok' => false, 'error' => 'spam']);
}

// IP başına saatlik sınır (geçici dizinde basit sayaç)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bucket = sys_get_temp_dir() . '/bm_form_' . hash('sha256', $ip . date('YmdH'));
$count = is_file($bucket) ? (int)file_get_contents($bucket) : 0;
if ($count >= MAX_PER_HOUR_PER_IP) {
    respond(429, ['ok' => false, 'error' => 'rate']);
}
@file_put_contents($bucket, (string)($count + 1), LOCK_EX);

$subjectText = sprintf('[%s] %s — %s', SITE_NAME, $product !== '' ? $product : 'Web formu', $name);
$subject = '=?UTF-8?B?' . base64_encode($subjectText) . '?=';

$lines = [
    'Web sitesi iletişim formundan yeni mesaj',
    str_repeat('-', 44),
    'Ad Soyad : ' . $name,
    'Firma    : ' . ($company !== '' ? $company : '-'),
    'Telefon  : ' . ($phone !== '' ? $phone : '-'),
    'E-posta  : ' . ($email !== '' ? $email : '-'),
    'Makine   : ' . ($product !== '' ? $product : '-'),
    'Dil      : ' . strtoupper($locale),
    str_repeat('-', 44),
    '',
    $message,
    '',
    str_repeat('-', 44),
    'Tarih: ' . date('d.m.Y H:i') . '  ·  IP: ' . $ip,
    'KVKK onayı: verildi',
];
$body = implode("\n", $lines);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: =?UTF-8?B?' . base64_encode(SITE_NAME . ' Web') . '?= <' . FROM_EMAIL . '>',
    'X-Mailer: BaranMakine-Web',
];
if ($email !== '') {
    $headers[] = 'Reply-To: ' . $email;
}

$sent = @mail(TO_EMAIL, $subject, $body, implode("\r\n", $headers), '-f' . FROM_EMAIL);

if (!$sent) {
    respond(500, ['ok' => false, 'error' => 'mail']);
}
respond(200, ['ok' => true]);
