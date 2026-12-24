<?php
/** 开发用路由（php -S 127.0.0.1:8080 -t . router.php） */
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$file = __DIR__ . $path;
if ($path !== '/' && file_exists($file) && is_file($file) && !preg_match('~\.php$~', $path)) {
    return false; // 交给内置服务器处理静态文件
}
if ($path !== '/' && preg_match('~\.php$~', $path) && file_exists($file)) {
    return false; // 直接执行 php 文件（如 /install.php、/admin 不行，admin 走 index）
}
require __DIR__ . '/index.php';
