<?php
/** 发信（Resend HTTP API）与验证码：不依赖邮件扩展，PHP 5.6 起可用 */

function mail_key() {
    $k = setting('resend_key', '');
    return trim((string)$k);
}

function mail_from() {
    $f = setting('mail_from', '');
    if ($f === '') $f = '龙龙视障导航 <noreply@lq520.cn>';
    return $f;
}

function mail_log($kind, $to, $subject, $ok, $err = '') {
    q('INSERT INTO ' . tp('mail_log') . ' (ts,kind,to_addr,subject,ok,err) VALUES(?,?,?,?,?,?)',
        array(date('Y-m-d H:i:s'), $kind, $to, $subject, $ok ? 1 : 0, mb_substr((string)$err, 0, 200, 'UTF-8')));
}

/** 发一封邮件：成功返回空字符串，失败返回错误原因（给页面显示，不含密钥） */
function send_mail($to, $subject, $html) {
    $key = mail_key();
    if ($key === '') { mail_log('send', $to, $subject, 0, '没配发信密钥'); return '本站还没有配置发信服务，联系管理员处理。'; }
    $body = json_encode(array('from' => mail_from(), 'to' => array($to), 'subject' => $subject, 'html' => $html));
    if (!function_exists('curl_init')) { mail_log('send', $to, $subject, 0, '服务器没有 curl'); return '服务器缺少发信组件。'; }
    $ch = curl_init('https://api.resend.com/emails');
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json', 'Authorization: Bearer ' . $key));
    $res = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $errs = curl_error($ch);
    curl_close($ch);
    if ($res === false) { mail_log('send', $to, $subject, 0, $errs); return '发信失败，网络不通，稍后再试。'; }
    if ($code >= 300) { mail_log('send', $to, $subject, 0, 'HTTP ' . $code); return '发信失败（返回 ' . $code . '），稍后再试或联系管理员。'; }
    mail_log('send', $to, $subject, 1, '');
    return '';
}

/** 生成并保存一次性验证码（同目标同类型旧的作废） */
function code_make($kind, $target, $len = 6, $ttl = 1800) {
    $code = '';
    for ($i = 0; $i < $len; $i++) $code .= (string)mt_rand(0, 9);
    q('DELETE FROM ' . tp('codes') . ' WHERE kind=? AND target=?', array($kind, $target));
    q('INSERT INTO ' . tp('codes') . ' (kind,target,code,ts) VALUES(?,?,?,?)', array($kind, $target, $code, time()));
    return $code;
}

/** 校验验证码：通过则删除（一次性），超时、错码都返回 false */
function code_check($kind, $target, $code, $ttl = 1800) {
    $r = one('SELECT * FROM ' . tp('codes') . ' WHERE kind=? AND target=?', array($kind, $target));
    if (!$r) return false;
    if (time() - (int)$r['ts'] > $ttl) return false;
    if (!hash_equals((string)$r['code'], (string)$code)) return false;
    q('DELETE FROM ' . tp('codes') . ' WHERE id=?', array((int)$r['id']));
    return true;
}

/* 多久才能重发一次（秒） */
function code_wait($kind, $target, $wait = 60) {
    $r = one('SELECT ts FROM ' . tp('codes') . ' WHERE kind=? AND target=?', array($kind, $target));
    if (!$r) return 0;
    $left = (int)$r['ts'] + $wait - time();
    return $left > 0 ? $left : 0;
}

function mail_html($title, $line1, $code) {
    return '<div style="font-family:sans-serif;font-size:16px;line-height:1.8">'
        . '<h2 style="margin:0 0 12px">' . e($title) . '</h2>'
        . '<p>' . e($line1) . '</p>'
        . '<p style="font-size:30px;letter-spacing:6px;font-weight:bold;margin:16px 0">' . e($code) . '</p>'
        . '<p style="color:#666">验证码 30 分钟内有效。如果不是你本人操作，忽略这封邮件就行。</p></div>';
}
