<?php
/**
 * 安装向导（PHP 5.6+）
 * 步骤：1 环境检测 → 2 数据库 → 3 站点信息与管理员 → 4 初始化 → 完成（自动删除本文件）
 */
error_reporting(E_ALL);
ini_set('display_errors', '0');
date_default_timezone_set('Asia/Shanghai');
if (!headers_sent()) header_remove('X-Powered-By');
session_start();

$ROOT = dirname(__FILE__);
require_once $ROOT . '/lib/dl.php';
$LOCK = $ROOT . '/install.lock';
$CFG  = $ROOT . '/config.php';

if (file_exists($LOCK)) {
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>已安装</title>'
        . '<style>body{background:#121212;color:#fff;font:18px/1.8 "Microsoft YaHei",sans-serif;padding:24px}</style></head><body>'
        . '<h1>已经安装过了</h1><p>检测到 install.lock，安装程序已锁定。要重装，请先备份数据，手动删除 install.lock 与 config.php。</p>'
        . '<p><a href="/" style="color:#7fd1a8">进入首页</a></p></body></html>';
    exit;
}

$step = isset($_POST['step']) ? (int)$_POST['step'] : (isset($_GET['step']) ? (int)$_GET['step'] : 1);
$err = '';
$done = false;

/* ---------- 环境检测 ---------- */
function env_check() {
    $items = array();
    $php = PHP_VERSION;
    $items[] = array('PHP 版本 ≥ 5.6', version_compare($php, '5.6.0', '>='), $php);
    $items[] = array('PDO 扩展', extension_loaded('pdo'), extension_loaded('pdo') ? '已装' : '缺失');
    $items[] = array('pdo_mysql 扩展', extension_loaded('pdo_mysql'), extension_loaded('pdo_mysql') ? '已装' : '缺失');
    $items[] = array('mbstring 扩展', extension_loaded('mbstring'), extension_loaded('mbstring') ? '已装' : '缺失');
    $items[] = array('json 扩展', function_exists('json_encode'), function_exists('json_encode') ? '已装' : '缺失');
    $items[] = array('目录可写（写 config.php）', is_writable(dirname(__FILE__)), is_writable(dirname(__FILE__)) ? '可写' : '不可写');
    return $items;
}

/* ---------- 建表 ---------- */
function run_schema($pdo, $prefix) {
    $sql = file_get_contents(dirname(__FILE__) . '/schema.sql');
    $sql = str_replace('__P__', $prefix, $sql);
    $lines = preg_split('~\n~', $sql);
    $clean = array();
    foreach ($lines as $ln) {
        $t = trim($ln);
        if ($t === '' || strpos($t, '--') === 0) continue;
        $clean[] = $ln;
    }
    $sql = implode("\n", $clean);
    $parts = preg_split('~;\s*\n~', $sql);
    foreach ($parts as $s) {
        $s = trim($s);
        if ($s === '') continue;
        $pdo->exec($s);
    }
}

function seed_groups($pdo, $prefix) {
    $groups = array(
        array('盲网推荐', 4), array('盲人社区', 8), array('读屏软件', 12), array('盲人博客', 16),
        array('视障游戏', 17), array('国际盲站', 18), array('有声听书', 20), array('政务政策', 24),
        array('生活服务', 28), array('搜索资讯', 32), array('购物导航', 36),
    );
    foreach ($groups as $g) {
        $pdo->prepare('INSERT IGNORE INTO ' . $prefix . 'groups (name,sort) VALUES(?,?)')->execute(array($g[0], $g[1]));
    }
}

function import_json($pdo, $prefix, $json, $dedupe) {
    $d = json_decode($json, true);
    if (!is_array($d)) return array(false, '这不是本站的数据文件（不是合法 JSON）。');
    $groups = isset($d['groups']) ? $d['groups'] : array();
    $sites = isset($d['sites']) ? $d['sites'] : array();
    if (!count($sites) && !count($groups)) return array(false, '文件里没有 groups/sites 数据。');
    $pdo->beginTransaction();
    try {
        foreach ($groups as $g) {
            if (!isset($g['name']) || (string)$g['name'] === '') { $skip0 = 1; continue; }
            $pdo->prepare('INSERT INTO ' . $prefix . 'groups (name,sort) VALUES(?,?) ON DUPLICATE KEY UPDATE sort=VALUES(sort)')
                ->execute(array(mb_substr((string)$g['name'], 0, 20, 'UTF-8'), isset($g['sort']) ? (int)$g['sort'] : 100));
        }
        $ins = 0;
        $skip = 0;
        foreach ($sites as $s) {
            if (!isset($s['name']) || !isset($s['url']) || (string)$s['name'] === '' || (string)$s['url'] === '') { $skip++; continue; }
            $url = preg_replace('~[?#].*$~', '', (string)$s['url']);
            if ($dedupe) {
                $has = $pdo->prepare('SELECT id FROM ' . $prefix . "sites WHERE url=? AND name=?");
                $has->execute(array($url, (string)$s['name']));
                if ($has->fetch()) { $skip++; continue; }
            }
            $pdo->prepare('INSERT INTO ' . $prefix . 'sites (name,url,cat,`desc`,sort,clicks,visible) VALUES(?,?,?,?,?,?,?)')
                ->execute(array(mb_substr((string)$s['name'], 0, 20, 'UTF-8'), $url,
                    isset($s['cat']) ? (string)$s['cat'] : '',
                    isset($s['desc']) ? mb_substr((string)$s['desc'], 0, 60, 'UTF-8') : '',
                    isset($s['sort']) ? (int)$s['sort'] : 100,
                    isset($s['clicks']) ? (int)$s['clicks'] : 0,
                    isset($s['visible']) ? (int)$s['visible'] : 1));
            $ins++;
        }
        $stn = 0;
        if (isset($d['settings']) && is_array($d['settings'])) {
            $st = $pdo->prepare('INSERT INTO ' . $prefix . 'settings (k,v) VALUES(?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)');
            foreach ($d['settings'] as $row) {
                $k = isset($row['k']) ? (string)$row['k'] : '';
                if ($k === '' || $k === 'resend_key' || $k === 'admin_uid') continue;
                $st->execute(array($k, isset($row['v']) ? (string)$row['v'] : ''));
                $stn++;
            }
        }
        $dln = dl_restore($d, $pdo, $prefix);
        $pdo->commit();
        return array(true, '导入了 ' . $ins . ' 条站点、' . count($groups) . ' 个分组' . ($skip ? '，跳过重复 ' . $skip . ' 条' : '') . '。'
            . ($dln > 0 ? '顺带恢复了 ' . $dln . ' 个下载页条目。' : '')
            . ($stn > 0 ? '设置项 ' . $stn . ' 条。' : ''));
    } catch (Exception $ex) {
        $pdo->rollBack();
        return array(false, '导入失败，已回滚：' . $ex->getMessage());
    }
}

function nav_rand_hex($n) {
    if (function_exists('random_bytes')) return bin2hex(random_bytes($n));
    if (function_exists('openssl_random_pseudo_bytes')) {
        $b = openssl_random_pseudo_bytes($n);
        if ($b !== false && strlen($b) > 0) return bin2hex($b);
    }
    $s = '';
    for ($i = 0; $i < $n * 2; $i++) $s .= dechex(mt_rand(0, 15));
    return $s;
}

function make_slug($pdo, $prefix, $name) {
    $s = strtolower(preg_replace('~[^a-zA-Z0-9]+~', '', (string)$name));
    if ($s === '') $s = 'u' . mt_rand(1000, 9999);
    $s = substr($s, 0, 30);
    $base = $s; $i = 1;
    $has = $pdo->prepare('SELECT id FROM ' . $prefix . 'users WHERE slug=?');
    while (true) {
        $has->execute(array($s));
        if (!$has->fetch()) break;
        $s = $base . $i; $i++;
        if ($i > 50) { $s = 'u' . mt_rand(10000, 99999); break; }
    }
    return $s;
}

/* ---------- 处理提交 ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($step === 2) {
        $host = trim((string)$_POST['host']);
        $port = (int)$_POST['port'];
        $name = trim((string)$_POST['name']);
        $user = trim((string)$_POST['user']);
        $pass = (string)$_POST['pass'];
        $prefix = preg_replace('~[^a-zA-Z0-9_]~', '', (string)$_POST['prefix']);
        if ($prefix === '') $prefix = 'nav_';
        if (!preg_match('~_$~', $prefix)) $prefix .= '_';
        if (!preg_match('~^[a-zA-Z0-9_]{1,60}$~', $name)) {
            $err = '数据库名只能用字母、数字、下划线。';
            $step = 2;
        } elseif (!preg_match('~^[a-zA-Z0-9._-]{1,120}$~', $host)) {
            $err = '数据库主机名填得不对。';
            $step = 2;
        } else {
        try {
            $pdo = new PDO('mysql:host=' . $host . ';port=' . $port . ';dbname=' . $name . ';charset=utf8mb4', $user, $pass,
                array(PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION));
            /* 前缀下已有本站数据就不再往下走，避免把别的数据盖过去 */
            try {
                $st = $pdo->query('SELECT count(*) FROM ' . $prefix . 'sites');
                $c = (int)$st->fetchColumn();
                if ($c > 0) {
                    $err = '这个前缀（' . $prefix . '）下面已经有 ' . $c . ' 条站点数据了，换一个前缀，或者先备份清空。';
                    $step = 2;
                }
            } catch (Exception $e2) {
                /* 表不存在是正常情况 */
            }
            if ($err !== '') {
                /* 已提示，留在第 2 步 */
            } else {
                $_SESSION['nav_inst_db'] = array('host' => $host, 'port' => $port, 'name' => $name, 'user' => $user, 'pass' => $pass, 'prefix' => $prefix);
                $step = 3;
            }
        } catch (Exception $ex) {
            $err = '数据库连接失败：' . $ex->getMessage();
            $step = 2;
        }
        }
    } elseif ($step === 3) {
        $site_name = isset($_POST['site_name']) ? trim((string)$_POST['site_name']) : '';
        $site_url = isset($_POST['site_url']) ? trim((string)$_POST['site_url']) : '';
        $icp = isset($_POST['icp']) ? trim((string)$_POST['icp']) : '';
        $admin_name = isset($_POST['admin_name']) ? trim((string)$_POST['admin_name']) : '';
        $admin_mail = isset($_POST['admin_mail']) ? trim((string)$_POST['admin_mail']) : '';
        $admin_pass = isset($_POST['admin_pass']) ? (string)$_POST['admin_pass'] : '';
        $admin_pass2 = isset($_POST['admin_pass2']) ? (string)$_POST['admin_pass2'] : '';
        $mode = isset($_POST['mode']) ? $_POST['mode'] : 'empty';
        if ($site_name === '') { $err = '站点名称不能为空。'; }
        elseif (!preg_match('~^[a-zA-Z0-9_\x{4e00}-\x{9fa5}]{2,20}$~u', $admin_name)) { $err = '管理员用户名 2～20 位，字母数字汉字下划线。'; }
        elseif (strlen($admin_pass) < 8) { $err = '密码至少 8 位。'; }
        elseif ($admin_pass !== $admin_pass2) { $err = '两次输入的密码不一致。'; }
        elseif ($admin_mail === '' || !filter_var($admin_mail, FILTER_VALIDATE_EMAIL)) { $err = '请填写有效的管理员邮箱。'; }
        if ($err === '') {
            if (empty($_SESSION['nav_inst_db'])) {
                $err = '先把第 2 步的数据库信息填好，再往下走。';
            } else {
            $db = $_SESSION['nav_inst_db'];
            $seed = null;
            $seedNote = '';
            if ($mode === 'seed') {
                $f = dirname(__FILE__) . '/seed/nav-seed.json';
                if (!file_exists($f)) { $err = '包里没有 seed/nav-seed.json，换“创建空站点”或上传数据。'; }
                else $seed = file_get_contents($f);
            } elseif ($mode === 'upload') {
                if (empty($_FILES['datafile']['tmp_name'])) { $err = '请选择要导入的 JSON 文件。'; }
                elseif ((int)$_FILES['datafile']['size'] > 20 * 1024 * 1024) { $err = '数据文件太大，超过 20MB。'; }
                else $seed = file_get_contents($_FILES['datafile']['tmp_name']);
            }
            if ($err === '') {
                try {
                    $pdo = new PDO('mysql:host=' . $db['host'] . ';port=' . $db['port'] . ';dbname=' . $db['name'] . ';charset=utf8mb4', $db['user'], $db['pass'],
                        array(PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION));
                    run_schema($pdo, $db['prefix']);
                    seed_groups($pdo, $db['prefix']);
                    if ($seed !== null) {
                        list($okImp, $msg) = import_json($pdo, $db['prefix'], $seed, true);
                        if (!$okImp) throw new Exception($msg);
                        $seedNote = $msg;
                    }
                    $salt = 'ph';
                    if (function_exists('password_hash')) {
                        $hash = password_hash($admin_pass, PASSWORD_DEFAULT);
                    } else {
                        $salt = substr(nav_rand_hex(8), 0, 16);
                        $hash = hash('sha256', $salt . '|' . $admin_pass);
                    }
                    $pdo->prepare('INSERT INTO ' . $db['prefix'] . 'users (username,pass,salt,rq,ra,created_at,email,slug,mode,disabled) VALUES(?,?,?,?,?,?,?,?,0,0)')
                        ->execute(array($admin_name, $hash, $salt, '', '', date('Y-m-d H:i:s'), $admin_mail, make_slug($pdo, $db['prefix'], $admin_name)));
                    $admin_id = (int)$pdo->lastInsertId();
                    $set = array(
                        'site_name' => $site_name, 'icp' => $icp, 'admin_uid' => $admin_id,
                        'site_url' => $site_url, 'reg_open' => 1, 'ui_iszm' => 14, 'ui_iszd' => 17,
                        'title_c' => '#7fd1a8', 'btn_c' => '#ffd166',
                    );
                    foreach ($set as $k => $v) {
                        $pdo->prepare('INSERT INTO ' . $db['prefix'] . 'settings (k,v) VALUES(?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)')
                            ->execute(array($k, (string)$v));
                    }
                    $cfg = "<?php\n// 站点配置（安装时生成，权限 600，勿提交到仓库）\nreturn array(\n"
                        . "  'host' => " . var_export($db['host'], true) . ",\n"
                        . "  'port' => " . var_export((string)$db['port'], true) . ",\n"
                        . "  'name' => " . var_export($db['name'], true) . ",\n"
                        . "  'user' => " . var_export($db['user'], true) . ",\n"
                        . "  'pass' => " . var_export($db['pass'], true) . ",\n"
                        . "  'prefix' => " . var_export($db['prefix'], true) . ",\n"
                        . "  'key' => " . var_export(nav_rand_hex(16), true) . ",\n"
                        . ");\n";
                    $written = @file_put_contents($CFG, $cfg);
                    if ($written === false || $written < 10) {
                        throw new Exception('写不进 config.php，检查一下目录权限（要可写），或手动建好这个文件再给写入权限。');
                    }
                    @chmod($CFG, 0600);
                    $written = @file_put_contents($LOCK, 'installed ' . date('Y-m-d H:i:s') . "\n");
                    if ($written === false) {
                        throw new Exception('config.php 已写好，但 install.lock 写不进去。请手动建一个空的 install.lock，然后删掉 install.php。');
                    }
                    $done = true;
                    $deleted = false;
                    if (@unlink(__FILE__)) {
                        $deleted = true;
                    } else {
                        @rename(__FILE__, dirname(__FILE__) . '/install.php.disabled');
                    }
                    $_SESSION['nav_inst_msg'] = $seedNote;
                    $_SESSION['nav_inst_del'] = $deleted;
                } catch (Exception $ex) {
                    $err = '安装失败：' . $ex->getMessage();
                }
            }
            }
        }
        if ($err !== '') $step = 3;
    }
}

/* ---------- 页面输出 ---------- */
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>安装 龙龙视障导航 PHP 版</title>
<style>
body{background:#121212;color:#fff;font:18px/1.8 "Microsoft YaHei","PingFang SC",sans-serif;margin:0;padding:20px}
.wrap{max-width:760px;margin:0 auto}
h1{font-size:24px;color:#7fd1a8;margin:10px 0 18px}
h2{font-size:20px;color:#7fd1a8;margin:24px 0 10px}
label{display:block;margin:14px 0 6px;font-weight:bold}
input[type=text],input[type=password],input[type=email],input[type=number],input[type=file],select{width:100%;font:inherit;padding:10px;border-radius:8px;border:1px solid #3a3a3a;background:#1d1d1d;color:#fff;box-sizing:border-box}
button,.btn{display:inline-block;font:inherit;padding:10px 18px;border-radius:8px;border:none;background:#ffd166;color:#111;text-decoration:none;cursor:pointer;margin-top:18px}
.hint{color:#b3b3b3;font-size:16px}
.ok{color:#7fd1a8}
.bad{color:#ff8a80}
table{width:100%;border-collapse:collapse;margin:10px 0}
td,th{border-bottom:1px solid #3a3a3a;padding:8px;text-align:left}
.steps{color:#b3b3b3;margin:0 0 16px}
.msg{border:1px solid #c0392b;border-radius:8px;padding:10px;margin:12px 0}
</style>
</head>
<body><div class="wrap">
<h1>安装 · 龙龙视障导航（PHP 版）</h1>
<p class="steps">第 <?php echo (int)$step; ?> 步 / 共 4 步</p>
<?php if ($err !== ''): ?><div class="msg"><?php echo htmlspecialchars($err, ENT_QUOTES, 'UTF-8'); ?></div><?php endif; ?>

<?php if ($done): ?>
  <h2>安装完成</h2>
  <p class="ok"><?php echo htmlspecialchars(isset($_SESSION['nav_inst_msg']) ? $_SESSION['nav_inst_msg'] : '', ENT_QUOTES, 'UTF-8'); ?></p>
  <p><?php echo !empty($_SESSION['nav_inst_del']) ? '安装文件已自动删除。' : '安装文件没能自动删除，已改名为 install.php.disabled，建议你手动删掉。'; ?></p>
  <p>下一步：<a href="/" style="color:#ffd166">打开首页</a> · <a href="/admin" style="color:#ffd166">进入后台</a></p>

<?php elseif ($step === 1): ?>
  <h2>环境检测</h2>
  <table>
    <?php foreach (env_check() as $it): ?>
      <tr><td><?php echo htmlspecialchars($it[0], ENT_QUOTES, 'UTF-8'); ?></td>
      <td class="<?php echo $it[1] ? 'ok' : 'bad'; ?>"><?php echo $it[1] ? '通过' : '不通过'; ?>（<?php echo htmlspecialchars($it[2], ENT_QUOTES, 'UTF-8'); ?>）</td></tr>
    <?php endforeach; ?>
  </table>
  <form method="post"><input type="hidden" name="step" value="2"><button type="submit">下一步：填数据库</button></form>

<?php elseif ($step === 2): ?>
  <h2>数据库</h2>
  <p class="hint">表前缀默认 nav_，可改成别的，避免跟服务器上别的程序冲突。</p>
  <form method="post">
    <input type="hidden" name="step" value="2">
    <label for="host">数据库主机</label><input id="host" type="text" name="host" value="<?php echo htmlspecialchars(isset($_POST['host']) ? $_POST['host'] : '127.0.0.1', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="port">端口</label><input id="port" type="number" name="port" value="<?php echo htmlspecialchars(isset($_POST['port']) ? $_POST['port'] : '3306', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="name">数据库名</label><input id="name" type="text" name="name" value="<?php echo htmlspecialchars(isset($_POST['name']) ? $_POST['name'] : 'nav', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="user">数据库用户名</label><input id="user" type="text" name="user" value="<?php echo htmlspecialchars(isset($_POST['user']) ? $_POST['user'] : 'nav', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="pass">数据库密码</label><input id="pass" type="password" name="pass" value="" required>
    <label for="prefix">表前缀</label><input id="prefix" type="text" name="prefix" value="<?php echo htmlspecialchars(isset($_POST['prefix']) ? $_POST['prefix'] : 'nav_', ENT_QUOTES, 'UTF-8'); ?>">
    <button type="submit">测试连接并继续</button>
  </form>

<?php elseif ($step === 3): ?>
  <h2>站点信息与管理员</h2>
  <form method="post" enctype="multipart/form-data">
    <input type="hidden" name="step" value="3">
    <label for="site_name">站点名称</label><input id="site_name" type="text" name="site_name" maxlength="30" value="<?php echo htmlspecialchars(isset($_POST['site_name']) ? $_POST['site_name'] : '龙龙视障导航', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="site_url">站点网址</label><input id="site_url" type="text" name="site_url" value="<?php echo htmlspecialchars(isset($_POST['site_url']) ? $_POST['site_url'] : 'https://' . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : ''), ENT_QUOTES, 'UTF-8'); ?>">
    <label for="icp">备案号（没有就留空）</label><input id="icp" type="text" name="icp" maxlength="40" value="<?php echo htmlspecialchars(isset($_POST['icp']) ? $_POST['icp'] : '', ENT_QUOTES, 'UTF-8'); ?>">
    <label for="admin_name">管理员用户名</label><input id="admin_name" type="text" name="admin_name" maxlength="20" value="<?php echo htmlspecialchars(isset($_POST['admin_name']) ? $_POST['admin_name'] : '', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="admin_mail">管理员邮箱</label><input id="admin_mail" type="email" name="admin_mail" maxlength="120" value="<?php echo htmlspecialchars(isset($_POST['admin_mail']) ? $_POST['admin_mail'] : '', ENT_QUOTES, 'UTF-8'); ?>" required>
    <label for="admin_pass">管理员密码（至少 8 位）</label><input id="admin_pass" type="password" name="admin_pass" required>
    <label for="admin_pass2">再输一次密码</label><input id="admin_pass2" type="password" name="admin_pass2" required>

    <h2>初始化</h2>
    <label><input type="radio" name="mode" value="empty" style="width:auto" <?php echo (!isset($_POST['mode']) || $_POST['mode'] === 'empty') ? 'checked' : ''; ?>> 创建空站点（只有 11 个空分组）</label>
    <?php if (file_exists(dirname(__FILE__) . '/seed/nav-seed.json')): ?>
      <label><input type="radio" name="mode" value="seed" style="width:auto" <?php echo (isset($_POST['mode']) && $_POST['mode'] === 'seed') ? 'checked' : ''; ?>> 使用内置数据（包里自带的数据快照）</label>
    <?php endif; ?>
    <label><input type="radio" name="mode" value="upload" style="width:auto" <?php echo (isset($_POST['mode']) && $_POST['mode'] === 'upload') ? 'checked' : ''; ?>> 上传数据文件（JSON 快照）</label>
    <label for="datafile">数据文件</label><input id="datafile" type="file" name="datafile" accept=".json,application/json">
    <button type="submit">开始安装</button>
  </form>

<?php elseif ($step > 3): ?>
  <h2>安装完成</h2>
  <p><a class="btn" href="/">打开首页</a></p>
<?php endif; ?>

</div></body></html>
