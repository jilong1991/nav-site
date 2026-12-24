<?php
/** 龙龙视障导航 PHP 版 —— 前台入口（PHP 5.6+） */

if (!defined('NAV_ROOT')) define('NAV_ROOT', dirname(__FILE__));
require_once NAV_ROOT . '/lib/core.php';
require_once NAV_ROOT . '/lib/view.php';
require_once NAV_ROOT . '/lib/dl.php';
require_once NAV_ROOT . '/lib/me.php';

if (!file_exists(NAV_ROOT . '/config.php')) {
    header('Location: /install.php');
    exit;
}

boot_session();

$path = parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/', PHP_URL_PATH);
if ($path === false || $path === null || $path === '') $path = '/';
$path = rtrim($path, '/');
if ($path === '') $path = '/';

/* ---------- 静态样式 ---------- */
if ($path === '/site.css') {
    header('Content-Type: text/css; charset=utf-8');
    header('Cache-Control: public, max-age=31536000');
    echo file_get_contents(NAV_ROOT . '/assets/site.css');
    exit;
}

/* ---------- 后台交给 admin.php ---------- */
if (preg_match('~^/admin~', $path)) {
    require NAV_ROOT . '/admin.php';
    exit;
}

/* ---------- 单站跳转（带点击统计，保留旧链接兼容） ---------- */
if (preg_match('~^/site/(\d+)$~', $path, $m)) {
    $id = (int)$m[1];
    $s = one('SELECT * FROM ' . tp('sites') . ' WHERE id=? AND visible=1', array($id));
    $url = $s ? ok_url($s['url']) : '';
    if (!$s || $url === '') {
        http_response_code(404);
        page_head('站点不存在', '');
        bump_visit();
        echo '<h2>站点不存在</h2><p class="hint">这条收录可能已经下线，回 <a href="/">首页</a> 看看。</p>';
        page_foot();
        exit;
    }
    q('UPDATE ' . tp('sites') . ' SET clicks=clicks+1 WHERE id=?', array($id));
    redir($url);
}


/* ---------- 点击统计接口（首页 beacon 用，不计数访问） ---------- */
if ($path === '/api/click') {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $id = (int)get('id', 0);
    if ($id > 0 && one('SELECT id FROM ' . tp('sites') . ' WHERE id=? AND visible=1', array($id))) {
        q('UPDATE ' . tp('sites') . ' SET clicks=clicks+1 WHERE id=?', array($id));
    }
    echo '{"ok":1}';
    exit;
}

/* ---------- 搜索接口（前端搜索框用这个，返回 JSON） ---------- */
if ($path === '/api/search') {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $q = trim((string)get('q', ''));
    if ($q === '' || !function_exists('mb_strtolower')) { echo '{"count":0,"html":""}'; exit; }
    $q = mb_strtolower(mb_substr($q, 0, 50, 'UTF-8'), 'UTF-8');
    $ukey = trim((string)get('u', ''));
    $base = array();
    if ($ukey !== '') {
        $uu = one('SELECT id FROM ' . tp('users') . ' WHERE (slug=? OR username=?) AND disabled=0', array($ukey, $ukey));
        if (!$uu) { echo '{"count":0,"html":""}'; exit; }
        $uid = (int)$uu['id'];
        $hid = me_hidden($uid);
        foreach (sites_visible() as $s) { if (isset($hid[(int)$s['id']])) continue; $base[] = $s; }
        foreach (me_sites($uid) as $s) $base[] = $s;
    } else {
        $base = sites_visible();
    }
    $hits = array();
    foreach ($base as $s) {
        $hay = mb_strtolower($s['name'] . ' ' . $s['desc'] . ' ' . $s['cat'], 'UTF-8');
        if (mb_strpos($hay, $q) !== false) $hits[] = $s;
    }
    $grouped = array();
    foreach ($hits as $h) {
        if ($h['cat'] === '') continue;
        if (!isset($grouped[$h['cat']])) $grouped[$h['cat']] = array();
        $grouped[$h['cat']][] = $h;
    }
    echo json_encode(array('count' => count($hits), 'html' => count($hits) ? render_groups($grouped) : ''),
        JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- 首页 ---------- */
if ($path === '/') {
    bump_visit();
    $meu = me();
    if ($meu) {
        /* 登录后首页就是自己的收藏夹：公共站去掉自己藏起来的，再并进自己的私有站 */
        require_once NAV_ROOT . '/lib/me.php';
        $hid = me_hidden((int)$meu['id']);
        $merge = array();
        foreach (sites_visible() as $s) {
            if (isset($hid[(int)$s['id']])) continue;
            $s['_priv'] = 0;
            $merge[] = $s;
        }
        foreach (me_sites((int)$meu['id']) as $s) { $s['_priv'] = 1; $merge[] = $s; }
        $grouped = me_group($merge, (int)$meu['id']);
    } else {
        $grouped = group_by_cat(sites_visible(), groups_all());
    }
    page_head(ui()['site_name'], '');
    echo search_ui();
    echo '<div id="all">' . render_groups($grouped) . '</div>';
    echo marq_script() . click_script() . search_script();
    page_foot();
    exit;
}

/* ---------- 读屏下载页（公开页面，slug 可自定义，如 /download、/soft） ---------- */
/* 注意：别把 login/register/me 这些系统路径当成页面 slug，否则会把它们吞掉 */
$dlReserved = array('login', 'register', 'logout', 'me', 'my', 'search', 'site', 'admin', 'api', 'find', 'settings', 'download', 'u', 'mysite');
if ($path === '/download') {
    $dlr = dl_render('admin', 'download', true);
    if ($dlr) {
        bump_visit();
        page_head($dlr['page']['name'], '', $dlr['page']['name']);
        echo $dlr['body'];
        page_foot();
        exit;
    }
}

/* ---------- 个人专属站点：/u/<标识> ---------- */
if (preg_match('~^/u/([A-Za-z0-9\x{4e00}-\x{9fa5}_-]{1,20})$~u', $path, $um)) {
    $ukey = $um[1];
    $uu = one('SELECT * FROM ' . tp('users') . ' WHERE (slug=? OR username=?) AND disabled=0', array($ukey, $ukey));
    if ($uu) {
        bump_visit();
        $GLOBALS['nav_view_uid'] = (int)$uu['id'];
        page_head(user_page_title($uu), '');
        user_page_view($uu);
        echo marq_script() . click_script() . search_script();
        page_foot();
        exit;
    }
}

/* ---------- 个人下载页：/<标识>/<页面slug> ---------- */
if (preg_match('~^/([A-Za-z0-9\x{4e00}-\x{9fa5}_-]{1,20})/([a-z0-9-]{1,20})$~u', $path, $dm)) {
    $ukey = $dm[1]; $pslug = $dm[2];
    if (!in_array($ukey, array('api', 'a', 'mysite', 'settings', 'admin'), true)) {
        $uu = one('SELECT * FROM ' . tp('users') . ' WHERE (slug=? OR username=?) AND disabled=0', array($ukey, $ukey));
        if ($uu) {
            $dlr = dl_render('u' . (int)$uu['id'], $pslug, $pslug === 'download');
            if ($dlr) {
                bump_visit();
                $GLOBALS['nav_view_uid'] = (int)$uu['id'];
                page_head($dlr['page']['name'], '', $dlr['page']['name']);
                echo $dlr['body'];
                page_foot();
                exit;
            }
            $adlr = dl_render('admin', $pslug, false);
            if ($adlr) {
                bump_visit();
                page_head($adlr['page']['name'], '', $adlr['page']['name']);
                echo $adlr['body'];
                page_foot();
                exit;
            }
        }
    }
}

/* ---------- 单段地址：先看是不是公开下载页，再看是不是个人专属站点 ---------- */
if (preg_match('~^/([A-Za-z0-9\x{4e00}-\x{9fa5}_-]{1,20})$~u', $path, $dmm) && !in_array($dmm[1], $dlReserved, true)) {
    $slug = $dmm[1];
    $dlr = dl_render('admin', $slug, false);
    if ($dlr) {
        bump_visit();
        page_head($dlr['page']['name'], '', $dlr['page']['name']);
        echo $dlr['body'];
        page_foot();
        exit;
    }
    $uu = one('SELECT * FROM ' . tp('users') . ' WHERE (slug=? OR username=?) AND disabled=0', array($slug, $slug));
    if ($uu) {
        bump_visit();
        $GLOBALS['nav_view_uid'] = (int)$uu['id'];
        page_head(user_page_title($uu), '');
        user_page_view($uu);
        echo marq_script() . click_script() . search_script();
        page_foot();
        exit;
    }
}

/* ---------- 登录 ---------- */
if ($path === '/login') {
    bump_visit();
    $err = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        csrf_check();
        if (login_locked()) {
            $err = '尝试次数太多，过十分钟再试。';
        } else {
            $name = post('username', '');
            $pw = isset($_POST['password']) ? (string)$_POST['password'] : '';
            $u = one('SELECT * FROM ' . tp('users') . ' WHERE username=? AND disabled=0', array($name));
            if (!$u) $u = one('SELECT * FROM ' . tp('users') . ' WHERE email=? AND disabled=0', array($name));
            if ($u && pass_ok($u, $pw)) {
                login_fail_clear();
                login_user($u);
                redir('/');
            }
            login_fail_note();
            $err = '用户名或密码不对。';
        }
    }
    page_head('登录 - ' . ui()['site_name'], '');
    echo '<h2>登录</h2>';
    if ($err !== '') echo '<div class="msg">' . e($err) . '</div>';
    echo '<form class="card" method="post" action="/login">' . csrf_field()
        . '<label for="u">用户名或邮箱</label><input id="u" name="username" type="text" required>'
        . '<label for="p">密码</label><input id="p" name="password" type="password" required>'
        . '<p><button type="submit">登录</button></p></form>'
        . '<p class="hint">还没账号？<a href="/register">注册一个</a></p>';
    page_foot();
    exit;
}

/* ---------- 注册 ---------- */
if ($path === '/register') {
    bump_visit();
    require_once NAV_ROOT . '/lib/mail.php';
    $err = ''; $note = ''; $codeOn = (int)setting('reg_code', 1) === 1;
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        csrf_check();
        if (!ui()['reg_open']) {
            $err = '本站暂时关闭注册。';
        } else {
            $act = (string)post('act', '');
            $name = trim((string)post('username', ''));
            $mail = trim((string)post('email', ''));
            $pw = isset($_POST['password']) ? (string)$_POST['password'] : '';
            if ($act === 'sendcode') {
                if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) $err = '先填对邮箱，再把验证码发过来。';
                elseif (one('SELECT id FROM ' . tp('users') . ' WHERE email=?', array($mail))) $err = '这个邮箱已注册过，直接登录就行。';
                else {
                    $w = code_wait('reg', $mail, 60);
                    if ($w > 0) $err = '刚发过一次，' . $w . ' 秒后才能再发。';
                    else {
                        $code = code_make('reg', $mail, 6, 1800);
                        $e2 = send_mail($mail, ui()['site_name'] . ' 注册验证码', mail_html('注册验证码', '你的注册验证码是：', $code));
                        if ($e2 === '') $note = '验证码已经发到 ' . $mail . '，30 分钟内有效。';
                        else $err = $e2;
                    }
                }
            } elseif (!preg_match('~^[a-zA-Z0-9_\x{4e00}-\x{9fa5}]{2,20}$~u', $name)) {
                $err = '用户名 2～20 位，字母数字汉字下划线。';
            } elseif (!filter_var($mail, FILTER_VALIDATE_EMAIL)) {
                $err = '邮箱格式不对，注册必须填邮箱。';
            } elseif (strlen($pw) < 8) {
                $err = '密码至少 8 位。';
            } elseif (one('SELECT id FROM ' . tp('users') . ' WHERE username=?', array($name))) {
                $err = '这个用户名已被用了。';
            } elseif (one('SELECT id FROM ' . tp('users') . ' WHERE email=?', array($mail))) {
                $err = '这个邮箱已注册过。';
            }
            if ($err === '' && $act !== 'sendcode' && $codeOn) {
                $voice = (string)post('voice', '');
                $vc = isset($_SESSION['reg_voice']) ? (string)$_SESSION['reg_voice'] : '';
                if ($vc === '' || $voice === '' || !hash_equals($vc, $voice)) $err = '语音验证码不对，照着页面上念出来的那四个数字填。';
                elseif (!code_check('reg', $mail, (string)post('mailcode', ''), 1800)) $err = '邮箱验证码不对或已经过期，重新点一次发送。';
            }
            if ($err === '' && $act !== 'sendcode') {
                $p = pass_make($pw);
                q('INSERT INTO ' . tp('users') . ' (username,pass,salt,rq,ra,created_at,email,slug,mode,disabled) VALUES(?,?,?,?,?,?,?,?,0,0)',
                    array($name, $p['pass'], $p['salt'], '', '', now_cn(), $mail, slug_make($name, 'u')));
                $u = one('SELECT * FROM ' . tp('users') . ' WHERE username=?', array($name));
                unset($_SESSION['reg_voice']);
                login_user($u);
                redir('/me');
            }
        }
    }
    if (!isset($_SESSION['reg_voice']) || isset($_GET['new'])) $_SESSION['reg_voice'] = (string)mt_rand(1000, 9999);
    $voiceShow = isset($_SESSION['reg_voice']) ? $_SESSION['reg_voice'] : '';
    page_head('注册 - ' . ui()['site_name'], '');
    echo '<h2>注册</h2>';
    if ($err !== '') echo '<div class="msg bad">' . e($err) . '</div>';
    if ($note !== '') echo '<div class="msg">' . e($note) . '</div>';
    echo '<form class="card" method="post" action="/register">' . csrf_field()
        . '<label for="u">用户名</label><input id="u" name="username" type="text" maxlength="20" value="' . e(isset($_POST['username']) ? $_POST['username'] : '') . '" required>'
        . '<label for="e">邮箱（必填，用来收验证码和找回密码）</label><input id="e" name="email" type="email" maxlength="120" value="' . e(isset($_POST['email']) ? $_POST['email'] : '') . '" required>'
        . '<label for="p">密码（至少 8 位）</label><input id="p" name="password" type="password" required>';
    if ($codeOn) {
        echo '<div class="card" style="background:transparent"><p>语音验证码：请照着念出下面四个数字，填到下面的输入框。读屏用户直接听读就行。</p>'
            . '<p style="font-size:28px;letter-spacing:8px;font-weight:bold">' . e($voiceShow) . '</p>'
            . '<p><a href="/register?new=1">换一组数字</a></p></div>'
            . '<label for="v">语音验证码（四个数字）</label><input id="v" name="voice" maxlength="4" inputmode="numeric" required>'
            . '<label for="mc">邮箱验证码（先点下面的按钮发到邮箱）</label><input id="mc" name="mailcode" maxlength="8" inputmode="numeric" required>'
            . '<p><button type="submit" name="act" value="sendcode" class="ghost">把验证码发到我的邮箱</button></p>';
    } else {
        echo '<p class="hint">本站没有开启验证码，填好用户名、邮箱和密码就能注册。</p>';
    }
    echo '<p><button type="submit" name="act" value="reg">注册并登录</button></p></form>'
        . '<p class="hint">已经有账号？<a href="/login">直接登录</a>；忘了密码？<a href="/find">找回密码</a></p>';
    page_foot();
    exit;
}

/* ---------- 找回密码 ---------- */
if ($path === '/find') {
    bump_visit();
    require_once NAV_ROOT . '/lib/mail.php';
    $err = ''; $note = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        csrf_check();
        $act = (string)post('act', '');
        $mail = trim((string)post('email', ''));
        if ($act === 'sendcode') {
            if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) $err = '邮箱格式不对。';
            elseif (!one('SELECT id FROM ' . tp('users') . ' WHERE email=? AND disabled=0', array($mail))) $err = '这个邮箱没有注册过。';
            else {
                $w = code_wait('reset', $mail, 60);
                if ($w > 0) $err = '刚发过一次，' . $w . ' 秒后才能再发。';
                else {
                    $code = code_make('reset', $mail, 6, 1800);
                    $e2 = send_mail($mail, ui()['site_name'] . ' 找回密码验证码', mail_html('找回密码', '你的重置密码验证码是：', $code));
                    if ($e2 === '') $note = '验证码已经发到 ' . $mail . '，30 分钟内有效。';
                    else $err = $e2;
                }
            }
        } else {
            $pw = isset($_POST['password']) ? (string)$_POST['password'] : '';
            if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) $err = '邮箱格式不对。';
            elseif (strlen($pw) < 8) $err = '新密码至少 8 位。';
            elseif (!code_check('reset', $mail, (string)post('mailcode', ''), 1800)) $err = '验证码不对或已经过期，重新发一次。';
            else {
                $p = pass_make($pw);
                q('UPDATE ' . tp('users') . ' SET pass=?,salt=? WHERE email=? AND disabled=0', array($p['pass'], $p['salt'], $mail));
                $note = '密码已经改好，回到登录页用新密码登录。';
            }
        }
    }
    page_head('找回密码 - ' . ui()['site_name'], '');
    echo '<h2>找回密码</h2>';
    if ($err !== '') echo '<div class="msg bad">' . e($err) . '</div>';
    if ($note !== '') echo '<div class="msg">' . e($note) . '</div>';
    echo '<form class="card" method="post" action="/find">' . csrf_field()
        . '<label for="e">注册时用的邮箱</label><input id="e" name="email" type="email" maxlength="120" value="' . e(isset($_POST['email']) ? $_POST['email'] : '') . '" required>'
        . '<p><button type="submit" name="act" value="sendcode" class="ghost">把验证码发到我的邮箱</button></p>'
        . '<label for="mc">邮箱验证码</label><input id="mc" name="mailcode" maxlength="8" inputmode="numeric">'
        . '<label for="p">新密码（至少 8 位）</label><input id="p" name="password" type="password">'
        . '<p><button type="submit" name="act" value="reset">改密码</button></p></form>'
        . '<p class="hint">想不起来注册邮箱？联系管理员：见页脚联系方式。</p>';
    page_foot();
    exit;
}

/* ---------- 退出（只接受 POST + CSRF，防跨站注销） ---------- */
if ($path === '/logout') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { redir('/'); }
    csrf_check();
    logout_user();
    redir('/');
}

/* ---------- 个人站点 ---------- */

/* ---------- 把某个公共站从自己页面藏起来（接口，和 Worker 版同名同义） ---------- */
if ($path === '/me/hide' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $u = me();
    if (!$u) { echo '{"ok":false,"msg":"请先登录"}'; exit; }
    $id = (int)post('id', 0);
    if ($id > 0) {
        q('INSERT IGNORE INTO ' . tp('user_hidden') . ' (user_id,site_id) VALUES(?,?)', array($u['id'], $id));
        echo '{"ok":true,"msg":"已从你的页面藏起来了"}';
    } else {
        echo '{"ok":false,"msg":"没收到站点编号"}';
    }
    exit;
}

/* ---------- 我的网站设置 /mysite（基本设置、外观、页面管理、其他） ---------- */
if ($path === '/mysite') {
    $u = me();
    if (!$u) { header('Location: /login?next=' . rawurlencode('/mysite')); exit; }
    require_once NAV_ROOT . '/lib/mysite.php';
    require_once NAV_ROOT . '/lib/dladmin.php';
    $tab = (string)get('tab', '');
    $msg = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        csrf_check();
        $act = (string)post('act', '');
        if ($act === 'savesite') {
            $msg = mysite_save($u);
            if ($msg === '') {
                header('Location: /mysite?ok=1');
                exit;
            }
        } elseif ($act === 'savesui') {
            $keys = array('ui_wrapmax', 'ui_iszm', 'ui_iszd', 'ui_cm', 'ui_cd', 'ui_w', 'ui_title_c', 'ui_btn_c', 'ui_h2a', 'ui_bgh', 'ui_bgv', 'ui_bghl', 'ui_bgvl', 'ui_bgon', 'ui_bgop', 'ui_carda', 'ui_badge_dark', 'ui_badge_light', 'ui_iszm', 'ui_iszd');
            foreach ($keys as $k) {
                $v = trim((string)post($k, ''));
                if ($v !== '') uset_set((int)$u['id'], $k, mb_substr($v, 0, 200, 'UTF-8'));
                else q('DELETE FROM ' . tp('user_settings') . ' WHERE user_id=? AND k=?', array((int)$u['id'], $k));
            }
            header('Location: /mysite?tab=appearance&ok=' . rawurlencode('外观设置已保存'));
            exit;
        } elseif (preg_match('~^(pg_add|pg_save|pg_del|dlcat_add|dlcat_save|dlcat_del|dlitem_add|dlitem_save|dlitem_del|dl_refresh)$~', $act)) {
            $r = dl_admin_act('u' . (int)$u['id'], '/mysite?tab=pages');
            header('Location: ' . $r['back'] . ($r['err'] !== '' ? '&err=' . rawurlencode($r['err']) : '&ok=' . rawurlencode($r['note'])));
            exit;
        }
    }
    if ($tab === '') {
        if (isset($_GET['ok'])) $msg = '网站设置已保存，返回你的站点页看看效果。';
        page_head('网站设置', '');
        mysite_form($u, $msg, '');
    } elseif ($tab === 'pages') {
        $m = '';
        if (isset($_GET['err'])) $m = '<div class="msg bad">' . e($_GET['err']) . '</div>';
        elseif (isset($_GET['ok'])) $m = '<div class="msg">' . e($_GET['ok']) . '</div>';
        page_head('页面管理', '');
        echo '<h2>页面管理</h2>' . $m
            . '<nav class="adminnav" aria-label="设置分区"><a href="/mysite">基本设置</a><a href="/mysite?tab=appearance">外观设置</a><a href="/mysite?tab=pages" aria-current="true">页面管理</a><a href="/mysite?tab=other">其他设置</a><a href="/settings">用户设置</a></nav>'
            . '<p class="hint">这里管的是你自己专属站点上的下载页，别人看不到也改不了。页头按钮、分组、条目都在这里配。</p>';
        echo dl_admin_view('u' . (int)$u['id'], '/mysite?tab=pages', (int)get('pg', 0));
    } elseif ($tab === 'appearance') {
        page_head('外观设置', '');
        echo '<h2>外观设置</h2>'
            . '<nav class="adminnav" aria-label="设置分区"><a href="/mysite">基本设置</a><a href="/mysite?tab=appearance" aria-current="true">外观设置</a><a href="/mysite?tab=pages">页面管理</a><a href="/mysite?tab=other">其他设置</a><a href="/settings">用户设置</a></nav>';
        echo '<p class="hint">个人站点的字号、配色、卡片外观，与全站的「外观设置」同名同义，只作用在你自己的页面。留空跟随全站。</p>';
        echo '<form class="card" method="post" action="/mysite?tab=appearance">' . csrf_field() . '<input type="hidden" name="act" value="savesui">';
        $us = mysite_us((int)$u['id']);
        $uiKeys = array(
            'ui_iszm' => '手机端字号（像素，例如 15）', 'ui_iszd' => '电脑端字号（像素，例如 17）',
            'ui_title_c' => '标题颜色（例如 #7fd1a8）', 'ui_btn_c' => '按钮文字颜色（例如 #ffd166）',
            'ui_h2a' => '二级标题对齐（left / center）',
            'ui_carda' => '卡片透明度（0 全透明 ~ 100 不透明）',
            'ui_bgh' => '暗色模式背景图（横版网址）', 'ui_bgv' => '暗色模式背景图（竖版网址）',
            'ui_bghl' => '亮色模式背景图（横版网址）', 'ui_bgvl' => '亮色模式背景图（竖版网址）',
            'ui_bgon' => '背景图透明度（0 ~ 100，数字越大图越明显）',
            'ui_badge_dark' => '深色主题站标网址（留空跟随全站）', 'ui_badge_light' => '浅色主题站标网址（留空跟随全站）',
            'ui_bgop' => '卡片间距（数字越大越松）',
            'ui_cm' => '卡片外边距', 'ui_cd' => '卡片内边距', 'ui_wrapmax' => '内容最大宽度（像素）'
        );
        foreach ($uiKeys as $k => $lab) {
            $v = isset($us[$k]) ? $us[$k] : '';
            echo '<label for="' . $k . '">' . e($lab) . '</label><input id="' . $k . '" name="' . $k . '" value="' . e($v) . '" maxlength="200" placeholder="留空跟随全站">';
        }
        echo '<p><button type="submit">保存外观</button></p></form>';
    } else {
        page_head('其他设置', '');
        echo '<h2>其他设置</h2>'
            . '<nav class="adminnav" aria-label="设置分区"><a href="/mysite">基本设置</a><a href="/mysite?tab=appearance">外观设置</a><a href="/mysite?tab=pages">页面管理</a><a href="/mysite?tab=other" aria-current="true">其他设置</a><a href="/settings">用户设置</a></nav>'
            . '<p class="hint">这一页的内容与 Worker 版一致：账号资料、注销登录在「用户设置」里改。</p>';
    }
    page_foot();
    exit;
}

/* ---------- 用户设置 /settings（账号资料、改邮箱、改密码、退出登录） ---------- */
if ($path === '/settings') {
    $u = me();
    if (!$u) { header('Location: /login?next=' . rawurlencode('/settings')); exit; }
    $err = ''; $note = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        csrf_check();
        $act = (string)post('act', '');
        if ($act === 'email') {
            $mail = trim((string)post('email', ''));
            if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) $err = '邮箱格式不对。';
            elseif (one('SELECT id FROM ' . tp('users') . ' WHERE email=? AND id<>?', array($mail, (int)$u['id']))) $err = '这个邮箱已经被别的账号用了。';
            else { q('UPDATE ' . tp('users') . ' SET email=? WHERE id=?', array($mail, (int)$u['id'])); $note = '邮箱已经改成 ' . $mail . '。'; }
        } elseif ($act === 'pass') {
            $old = isset($_POST['oldpass']) ? (string)$_POST['oldpass'] : '';
            $new = isset($_POST['newpass']) ? (string)$_POST['newpass'] : '';
            if (!pass_ok($u, $old)) $err = '现在的密码不对。';
            elseif (strlen($new) < 8) $err = '新密码至少 8 位。';
            else {
                $p = pass_make($new);
                q('UPDATE ' . tp('users') . ' SET pass=?,salt=? WHERE id=?', array($p['pass'], $p['salt'], (int)$u['id']));
                $note = '密码已经改好，下次登录用新密码。';
            }
        }
    }
    $row = one('SELECT * FROM ' . tp('users') . ' WHERE id=?', array((int)$u['id']));
    page_head('用户设置', '');
    echo '<h2>用户设置</h2>';
    if ($err !== '') echo '<div class="msg bad">' . e($err) . '</div>';
    if ($note !== '') echo '<div class="msg">' . e($note) . '</div>';
    echo '<p class="hint">账号：' . e($row['username']) . '　专属标识：' . e(me_slug($row)) . '　注册时间：' . e($row['created_at']) . '</p>'
        . '<nav class="adminnav" aria-label="站点入口"><a href="/me">我的站点</a><a href="/mysite">网站设置</a><a href="/' . rawurlencode(me_slug($row)) . '">打开我的站点</a></nav>'
        . '<form class="card" method="post" action="/settings">' . csrf_field() . '<input type="hidden" name="act" value="email">'
        . '<h3>改邮箱</h3><label for="em">新邮箱（收验证码和找回密码用）</label><input id="em" name="email" type="email" maxlength="120" value="' . e($row['email']) . '" required>'
        . '<p><button type="submit">保存邮箱</button></p></form>'
        . '<form class="card" method="post" action="/settings">' . csrf_field() . '<input type="hidden" name="act" value="pass">'
        . '<h3>改密码</h3><label for="op">现在的密码</label><input id="op" name="oldpass" type="password" required>'
        . '<label for="np">新密码（至少 8 位）</label><input id="np" name="newpass" type="password" required>'
        . '<p><button type="submit">改密码</button></p></form>'
        . '<form method="post" action="/logout">' . csrf_field() . '<p><button type="submit" class="ghost">退出登录</button></p></form>';
    page_foot();
    exit;
}

/* ---------- 个人中心 ---------- */
if ($path === '/me') {
    bump_visit();
    $u = me();
    if (!$u) redir('/login');
    page_head('个人中心 - ' . ui()['site_name'], '');
    $f = flash_take();
    if ($f) echo '<div class="msg ' . ($f['t'] === 'bad' ? 'bad' : 'ok') . '">' . e($f['m']) . '</div>';
    me_view($u);
    page_foot();
    exit;
}

if ($path === '/me/pick') {
    bump_visit();
    $u = me();
    if (!$u) redir('/login');
    page_head('挑站 - ' . ui()['site_name'], '');
    me_pick_view($u);
    page_foot();
    exit;
}

if ($path === '/me/add' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $u = me();
    if (!$u) redir('/login');
    $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
    $url = ok_url(post('url', ''));
    $desc = mb_substr(post('desc', ''), 0, 100, 'UTF-8');
    $allow = me_cat_names($u['id']);
    $cat = post('cat', '');
    if (!in_array($cat, $allow, true)) $cat = me_default_cat($u['id']);
    if ($name === '' || $url === '') {
        flash_set($name === '' ? '站点名称不能为空。' : '网址填得不对，要 http 或 https 开头。', 'bad');
        redir('/me?add=1');
    }
    q('INSERT INTO ' . tp('user_sites') . ' (user_id,name,url,cat,`desc`,sort,clicks,visible) VALUES(?,?,?,?,?,?,0,1)',
        array($u['id'], $name, $url, $cat, $desc, 100));
    flash_set('已添加：' . $name, 'ok');
    redir('/me');
}

if ($path === '/me/edpriv' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $u = me();
    if (!$u) redir('/login');
    $id = (int)post('id', 0);
    if (post('act', '') === 'delpriv') {
        q('DELETE FROM ' . tp('user_sites') . ' WHERE id=? AND user_id=?', array($id, $u['id']));
        flash_set('已删除这条站点。', 'ok');
        redir('/me');
    }
    $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
    $url = ok_url(post('url', ''));
    $cat = post('cat', '未分类');
    $desc = mb_substr(post('desc', ''), 0, 100, 'UTF-8');
    if ($name === '' || $url === '') {
        flash_set('站名和网址不能空着。', 'bad');
        redir('/me');
    }
    q('UPDATE ' . tp('user_sites') . ' SET name=?,url=?,cat=?,`desc`=? WHERE id=? AND user_id=?',
        array($name, $url, $cat, $desc, $id, $u['id']));
    flash_set('已保存：' . $name, 'ok');
    redir('/me');
}

if ($path === '/me/newcat' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $u = me();
    if (!$u) redir('/login');
    $nm = mb_substr(post('cat', ''), 0, 20, 'UTF-8');
    $so = (int)post('sort', 0);
    if ($nm !== '') {
        if (!$so) {
            $mx = val('SELECT MAX(sort) FROM ' . tp('user_cats') . ' WHERE user_id=?', array($u['id']));
            $so = (int)$mx + 4;
        }
        q('INSERT INTO ' . tp('user_cats') . ' (user_id,name,sort) VALUES(?,?,?)', array($u['id'], $nm, $so));
        flash_set('已新增分组：' . $nm, 'ok');
    }
    redir('/me');
}

if ($path === '/me/catedit' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $u = me();
    if (!$u) redir('/login');
    $old = mb_substr(post('old', ''), 0, 20, 'UTF-8');
    $act = post('act', '');
    if ($old !== '') {
        if ($act === 'delcatall') {
            q('DELETE FROM ' . tp('user_sites') . ' WHERE user_id=? AND cat=?', array($u['id'], $old));
            q('DELETE FROM ' . tp('user_cats') . ' WHERE user_id=? AND name=?', array($u['id'], $old));
            flash_set('已删除分组「' . $old . '」和它下面的站点。', 'ok');
            redir('/me');
        }
        if ($act === 'delcat') {
            q('UPDATE ' . tp('user_sites') . ' SET cat=? WHERE user_id=? AND cat=?', array('未分类', $u['id'], $old));
            q('DELETE FROM ' . tp('user_cats') . ' WHERE user_id=? AND name=?', array($u['id'], $old));
            flash_set('已删除分组「' . $old . '」，组内站点转到未分类。', 'ok');
            redir('/me');
        }
        $nm = mb_substr(post('cat', ''), 0, 20, 'UTF-8');
        $so = (int)post('sort', 0);
        if ($nm !== '') {
            q('UPDATE ' . tp('user_cats') . ' SET name=?,sort=? WHERE user_id=? AND name=?', array($nm, $so, $u['id'], $old));
            q('UPDATE ' . tp('user_sites') . ' SET cat=? WHERE user_id=? AND cat=?', array($nm, $u['id'], $old));
            flash_set('分组已改名为「' . $nm . '」。', 'ok');
        }
    }
    redir('/me');
}

if ($path === '/me/submit' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $u = me();
    if (!$u) redir('/login');
    $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
    $url = post('url', '');
    $cat = post('cat', '未分类');
    $desc = mb_substr(post('desc', ''), 0, 100, 'UTF-8');
    if ($name === '' || !preg_match('~^https?://~i', $url)) {
        flash_set('站名要填，网址要以 http 或 https 开头。', 'bad');
        redir('/me');
    }
    if (one('SELECT id FROM ' . tp('sites') . ' WHERE url=?', array($url))) {
        flash_set('这个站公共库里已经有了，不用重复提交。', 'bad');
        redir('/me');
    }
    q('INSERT INTO ' . tp('moderation') . ' (name,url,cat,`desc`,status,created_at) VALUES(?,?,?,?,?,?)',
        array($name, $url, $cat, $desc, 'pending', now_cn()));
    flash_set('已提交，等站长审核：' . $name, 'ok');
    redir('/me');
}

if ($path === '/me/pickadd' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $u = me();
    if (!$u) redir('/login');
    $url = ok_url(post('url', ''));
    if ($url !== '') {
        if (!one('SELECT id FROM ' . tp('user_sites') . ' WHERE user_id=? AND url=?', array($u['id'], $url))) {
            q('INSERT INTO ' . tp('user_sites') . ' (user_id,name,url,cat,`desc`,sort,clicks,visible) VALUES(?,?,?,?,?,0,0,1)',
                array($u['id'], mb_substr(post('name', ''), 0, 20, 'UTF-8'), $url, post('cat', '未分类'),
                    mb_substr(post('desc', ''), 0, 100, 'UTF-8')));
            flash_set('已加入我的站点：' . mb_substr(post('name', ''), 0, 20, 'UTF-8'), 'ok');
        }
    }
    redir('/me');
}

/* ---------- 兜底 404 ---------- */
http_response_code(404);
bump_visit();
page_head('找不到页面', '');
echo '<h2>找不到这个页面</h2><p class="hint">地址可能输错了，回 <a href="/">首页</a> 看看。</p>';
page_foot();
