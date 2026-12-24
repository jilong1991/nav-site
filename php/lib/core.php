<?php
/**
 * 龙龙视障导航 PHP 版 —— 核心函数库
 * 目标兼容：PHP 5.6 及以上（不使用 ?? / <=> / 标量类型声明 / 箭头函数 / random_bytes）
 */

if (!defined('NAV_ROOT')) define('NAV_ROOT', dirname(__DIR__));

date_default_timezone_set('Asia/Shanghai');
if (!headers_sent()) header_remove('X-Powered-By');

/* ---------- 数据库 ---------- */

function nav_cfg() {
    static $cfg = null;
    if ($cfg === null) {
        $f = NAV_ROOT . '/config.php';
        if (!file_exists($f)) { header('Location: /install.php'); exit; }
        $cfg = require $f;
    }
    return $cfg;
}

function db() {
    static $pdo = null;
    if ($pdo === null) {
        $c = nav_cfg();
        $dsn = 'mysql:host=' . $c['host'] . ';port=' . $c['port'] . ';dbname=' . $c['name'] . ';charset=utf8mb4';
        $pdo = new PDO($dsn, $c['user'], $c['pass'], array(
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ));
    }
    return $pdo;
}

function tp($t) { $c = nav_cfg(); return $c['prefix'] . $t; }

function q($sql, $args) {
    $st = db()->prepare($sql);
    $st->execute($args);
    return $st;
}
function one($sql, $args) { return q($sql, $args)->fetch(); }
function all($sql, $args) { return q($sql, $args)->fetchAll(); }
function val($sql, $args) { $r = q($sql, $args)->fetch(PDO::FETCH_NUM); return $r ? $r[0] : null; }

/* ---------- 出错兜底 ---------- */

function nav_fatal($ex) {
    error_log('[nav] ' . $ex->getMessage());
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: text/html; charset=utf-8');
        echo '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>站点暂时不可用</title>'
            . '<style>body{background:#121212;color:#eee;font:18px/1.8 sans-serif;padding:24px}</style></head><body>'
            . '<h1>站点暂时不可用</h1><p>数据库或程序出了点问题，请稍后再试。</p>'
            . '<p><a href="/" style="color:#7fd1a8">回首页</a></p></body></html>';
    }
    exit;
}
set_exception_handler('nav_fatal');

/* ---------- 小工具 ---------- */

function e($s) {
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

function today() { return date('Y-m-d'); }

function now_cn() {
    return date('Y-m-d H:i:s');
}

function redir($to) { header('Location: ' . $to); exit; }

function post($k, $d) { return isset($_POST[$k]) ? trim((string)$_POST[$k]) : $d; }
function get($k, $d) { return isset($_GET[$k]) ? trim((string)$_GET[$k]) : $d; }

/** 只接受 http/https 且有主机名，其它返回空串 */
function ok_url($url) {
    $url = trim($url);
    if ($url === '') return '';
    if (!preg_match('~^https?://~i', $url)) $url = 'http://' . $url;
    $p = parse_url($url);
    if (empty($p['host']) || empty($p['scheme'])) return '';
    $scheme = strtolower($p['scheme']);
    if ($scheme !== 'http' && $scheme !== 'https') return '';
    if (strpos($url, "\r") !== false || strpos($url, "\n") !== false) return '';
    return $url;
}

function rand_hex($n) {
    if (function_exists('random_bytes')) {
        return bin2hex(random_bytes($n));
    }
    if (function_exists('openssl_random_pseudo_bytes')) {
        $b = openssl_random_pseudo_bytes($n);
        if ($b !== false && strlen($b) > 0) return bin2hex($b);
    }
    $s = '';
    for ($i = 0; $i < $n * 2; $i++) $s .= dechex(mt_rand(0, 15));
    return $s;
}

function num_code($n) {
    $s = '';
    for ($i = 0; $i < $n; $i++) $s .= (string)mt_rand(0, 9);
    return $s;
}

/** 提示消息走 session，避免被 URL 伪造 */
function flash_set($msg, $type) {
    boot_session();
    $_SESSION['flash'] = array('m' => (string)$msg, 't' => (string)$type);
}
function flash_take() {
    boot_session();
    if (empty($_SESSION['flash'])) return null;
    $f = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $f;
}

/* ---------- 设置 ---------- */

function settings_all() {
    global $__nav_settings;
    if ($__nav_settings === null) {
        $__nav_settings = array();
        $rows = all('SELECT k,v FROM ' . tp('settings'), array());
        foreach ($rows as $r) $__nav_settings[$r['k']] = $r['v'];
    }
    return $__nav_settings;
}
function setting($k, $d) {
    $s = settings_all();
    return isset($s[$k]) && $s[$k] !== '' ? $s[$k] : $d;
}
function setting_set($k, $v) {
    global $__nav_settings;
    q('INSERT INTO ' . tp('settings') . ' (k,v) VALUES(?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', array($k, $v));
    if ($__nav_settings !== null) $__nav_settings[$k] = $v;
}

/* ---------- 会话与登录 ---------- */

function boot_session() {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params(0, '/', '', $https, true);
    @ini_set('session.cookie_samesite', 'Lax'); /* PHP 7.3+ 生效，5.6 忽略 */
    session_start();
    /* PHP 5.6 不支持 session.cookie_samesite，用补发 Cookie 头的方式补上 */
    if (PHP_VERSION_ID < 70300 && !headers_sent()) {
        $p = session_get_cookie_params();
        $c = session_name() . '=' . session_id() . '; path=' . $p['path'] . '; HttpOnly; SameSite=Lax';
        if ($p['secure']) $c .= '; Secure';
        header('Set-Cookie: ' . $c, false);
    }
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = rand_hex(16);
}

function csrf() { boot_session(); return $_SESSION['csrf']; }
function csrf_field() { return '<input type="hidden" name="_csrf" value="' . e(csrf()) . '">'; }
function csrf_check() {
    boot_session();
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') return true;
    $t = isset($_POST['_csrf']) ? (string)$_POST['_csrf'] : '';
    if ($t !== '' && $t === $_SESSION['csrf']) return true;
    http_response_code(419);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>页面已过期</title>'
        . '<style>body{background:#121212;color:#eee;font:18px/1.8 sans-serif;padding:24px}</style></head><body>'
        . '<h2>页面过期了</h2><p>这个表单的验证码失效了，请返回上一页刷新后重新提交。</p>'
        . '<p><a href="/" style="color:#7fd1a8">回首页</a> · <a href="/login" style="color:#7fd1a8">登录</a></p></body></html>';
    exit;
}

function me() {
    boot_session();
    global $__nav_me_cache;
    if (empty($_SESSION['uid'])) return null;
    $uid = (int)$_SESSION['uid'];
    if ($__nav_me_cache === null || (int)$__nav_me_cache['id'] !== $uid) {
        $u = one('SELECT * FROM ' . tp('users') . ' WHERE id=? AND disabled=0', array($uid));
        $__nav_me_cache = $u ? $u : false;
    }
    return $__nav_me_cache ? $__nav_me_cache : null;
}

function is_admin() {
    $u = me();
    return $u && (int)$u['id'] === (int)setting('admin_uid', 0);
}

function login_user($u) {
    boot_session();
    global $__nav_me_cache;
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$u['id'];
    $__nav_me_cache = $u;
}

function logout_user() {
    boot_session();
    global $__nav_me_cache;
    $_SESSION = array();
    $__nav_me_cache = null;
    session_destroy();
}

/* ---------- 密码（PHP 5.5+ password_hash，旧 sha256 仍可验证） ---------- */

function pass_make($plain) {
    if (function_exists('password_hash')) {
        $h = password_hash($plain, PASSWORD_DEFAULT);
        if ($h !== false) return array('salt' => 'ph', 'pass' => $h);
    }
    $salt = substr(rand_hex(8), 0, 16);
    return array('salt' => $salt, 'pass' => hash('sha256', $salt . '|' . $plain));
}

function pass_ok($u, $plain) {
    if (empty($u) || empty($u['pass'])) return false;
    if (strpos((string)$u['pass'], '$2') === 0 && function_exists('password_verify')) {
        return password_verify($plain, (string)$u['pass']);
    }
    return hash_equals((string)$u['pass'], hash('sha256', (string)$u['salt'] . '|' . $plain));
}

/* ---------- 登录失败限速（10 分钟内同一 IP 最多 8 次） ---------- */

function login_ip() { return isset($_SERVER['REMOTE_ADDR']) ? (string)$_SERVER['REMOTE_ADDR'] : '0.0.0.0'; }

function login_locked() {
    $n = (int)val('SELECT count(*) FROM ' . tp('codes') . " WHERE kind='logfail' AND target=? AND ts>?",
        array(login_ip(), time() - 600));
    return $n >= 8;
}

function login_fail_clear() {
    q('DELETE FROM ' . tp('codes') . ' WHERE kind=\'logfail\' AND target=?', array(login_ip()));
}

function login_fail_note() {
    q('INSERT INTO ' . tp('codes') . ' (kind,target,code,ts) VALUES(\'logfail\',?,\'\',?)', array(login_ip(), time()));
    q('DELETE FROM ' . tp('codes') . ' WHERE kind=\'logfail\' AND ts<?', array(time() - 86400));
}

/* ---------- 用户名 slug（唯一，不重复） ---------- */

function slug_make($name, $fallback_prefix) {
    $s = strtolower(preg_replace('~[^a-zA-Z0-9]+~', '', (string)$name));
    if ($s === '') $s = $fallback_prefix . mt_rand(1000, 9999);
    $s = substr($s, 0, 30);
    $base = $s; $i = 1;
    while (one('SELECT id FROM ' . tp('users') . ' WHERE slug=?', array($s))) {
        $s = $base . $i; $i++;
        if ($i > 50) { $s = $fallback_prefix . mt_rand(10000, 99999); break; }
    }
    return $s;
}

/* ---------- 数据速取 ---------- */

function sites_visible() {
    return all('SELECT id,name,url,cat,`desc`,sort,clicks,visible FROM ' . tp('sites') . ' WHERE visible=1 ORDER BY sort ASC, id ASC', array());
}

function groups_all() {
    return all('SELECT name,sort FROM ' . tp('groups') . ' ORDER BY sort ASC, name ASC', array());
}

function group_by_cat($sites, $groups) {
    $out = array();
    foreach ($groups as $g) $out[$g['name']] = array();
    foreach ($sites as $s) {
        if (!isset($out[$s['cat']])) $out[$s['cat']] = array();
        $out[$s['cat']][] = $s;
    }
    return $out;
}

function count_sites() { return (int)val('SELECT count(*) FROM ' . tp('sites'), array()); }

/** 只统计真正的页面访问（静态资源、跳转、接口不算） */
function bump_visit() {
    q('INSERT INTO ' . tp('stats') . ' (day,visits) VALUES(?,1) ON DUPLICATE KEY UPDATE visits=visits+1', array(today()));
}
