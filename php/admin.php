<?php
/** 龙龙视障导航 PHP 版 —— 后台（PHP 5.6+），入口 /admin，视图用 ?v= */

if (!defined('NAV_ROOT')) define('NAV_ROOT', dirname(__FILE__));
require_once NAV_ROOT . '/lib/core.php';
require_once NAV_ROOT . '/lib/view.php';

if (!file_exists(NAV_ROOT . '/config.php')) { header('Location: /install.php'); exit; }

boot_session();
$u = me();
if (!$u || !is_admin()) {
    redir('/login');
}

$view = get('v', 'home');
$msg = '';
$mtype = 'ok';

/* ---------- 处理动作 ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $act = post('act', '');
    $back = '/admin';
    $err = '';
    $note = '';

    if ($act === 'site_add' || $act === 'site_save') {
        $id = (int)post('id', 0);
        $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
        $url = ok_url(post('url', ''));
        $cat = post('cat', '');
        $desc = mb_substr(post('desc', ''), 0, 60, 'UTF-8');
        $sort = (int)post('sort', 100);
        $back = '/admin?v=' . ($act === 'site_add' ? 'sites' : 'edit&id=' . $id);
        $cats = array();
        foreach (groups_all() as $g) $cats[$g['name']] = 1;
        if ($name === '') $err = '站点名称不能为空。';
        elseif ($url === '') $err = '网址填得不对，要以 http 或 https 开头。';
        elseif (!isset($cats[$cat])) $err = '分组不存在，请刷新页面重新选。';
        elseif ($desc === '') $err = '介绍不能为空。';
        if ($err === '') {
            if ($act === 'site_add') {
                q('INSERT INTO ' . tp('sites') . ' (name,url,cat,`desc`,sort,clicks,visible) VALUES(?,?,?,?,?,0,1)', array($name, $url, $cat, $desc, $sort));
                $note = '已添加：' . $name;
                $back = '/admin?v=sites';
            } else {
                q('UPDATE ' . tp('sites') . ' SET name=?,url=?,cat=?,`desc`=?,sort=? WHERE id=?', array($name, $url, $cat, $desc, $sort, $id));
                $note = '已保存站点名称：' . $name;
                $back = '/admin?v=sites';
            }
        }
    } elseif ($act === 'site_del') {
        $id = (int)post('id', 0);
        $s = one('SELECT name FROM ' . tp('sites') . ' WHERE id=?', array($id));
        if ($s) { q('DELETE FROM ' . tp('sites') . ' WHERE id=?', array($id)); $note = '已删除：' . $s['name']; }
        else $err = '这条站点已经不在了。';
        $back = '/admin?v=sites';
    } elseif ($act === 'site_toggle') {
        $id = (int)post('id', 0);
        q('UPDATE ' . tp('sites') . ' SET visible=1-visible WHERE id=?', array($id));
        $note = '已切换显示状态 #' . $id;
        $back = '/admin?v=sites';
    } elseif ($act === 'group_add') {
        $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
        $sort = (int)post('sort', 100);
        $back = '/admin?v=cats';
        if ($name === '') $err = '分组名称不能为空。';
        elseif (one('SELECT id FROM ' . tp('groups') . ' WHERE name=?', array($name))) $err = '已经有这个名字的分组了。';
        else {
            q('INSERT INTO ' . tp('groups') . ' (name,sort) VALUES(?,?)', array($name, $sort));
            $note = '已添加分组：' . $name;
        }
    } elseif ($act === 'group_save') {
        $old = post('old', '');
        $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
        $sort = (int)post('sort', 100);
        $back = '/admin?v=cats';
        if ($old === '' || $name === '') $err = '分组名称不能为空。';
        elseif ($name === $old) { q('UPDATE ' . tp('groups') . ' SET sort=? WHERE name=?', array($sort, $old)); $note = '已保存分组：' . $name; }
        elseif (one('SELECT id FROM ' . tp('groups') . ' WHERE name=?', array($name))) $err = '已经有同名分组，改不成这个名字。';
        else {
            $exists = one('SELECT id FROM ' . tp('groups') . ' WHERE name=?', array($old));
            if (!$exists) $err = '原分组不见了，可能已被删除。';
            else {
                q('UPDATE ' . tp('groups') . ' SET name=?,sort=? WHERE name=?', array($name, $sort, $old));
                q('UPDATE ' . tp('sites') . ' SET cat=? WHERE cat=?', array($name, $old));
                q('UPDATE ' . tp('user_sites') . ' SET cat=? WHERE cat=?', array($name, $old));
                $note = '已改名并同步：' . $old . ' → ' . $name;
            }
        }
    } elseif ($act === 'group_del') {
        $name = post('name', '');
        $back = '/admin?v=cats';
        $n = (int)val('SELECT count(*) FROM ' . tp('sites') . ' WHERE cat=?', array($name));
        if ($n > 0) $err = '这个分组里还有 ' . $n . ' 条站点，先把它们挪走或删掉，再删分组。';
        else { q('DELETE FROM ' . tp('groups') . ' WHERE name=?', array($name)); $note = '已删除分组：' . $name; }
    } elseif ($act === 'user_toggle') {
        $id = (int)post('id', 0);
        if ($id === (int)setting('admin_uid', 0)) $err = '不能禁用自己的管理员账号。';
        else { q('UPDATE ' . tp('users') . ' SET disabled=1-disabled WHERE id=?', array($id)); $note = '已切换用户状态 #' . $id; }
        $back = '/admin?v=users';
    } elseif ($act === 'user_del') {
        $id = (int)post('id', 0);
        if ($id === (int)setting('admin_uid', 0)) $err = '不能删除自己的管理员账号。';
        else { q('DELETE FROM ' . tp('users') . ' WHERE id=?', array($id)); $note = '已删除用户 #' . $id; }
        $back = '/admin?v=users';
    } elseif ($act === 'user_add') {
        $name = mb_substr(post('username', ''), 0, 20, 'UTF-8');
        $mail = post('email', '');
        $pw = isset($_POST['password']) ? (string)$_POST['password'] : '';
        $back = '/admin?v=users';
        if (!preg_match('~^[a-zA-Z0-9_\x{4e00}-\x{9fa5}]{2,20}$~u', $name)) $err = '用户名 2～20 位，字母数字汉字下划线。';
        elseif (!filter_var($mail, FILTER_VALIDATE_EMAIL)) $err = '邮箱格式不对。';
        elseif (strlen($pw) < 8) $err = '密码至少 8 位。';
        elseif (one('SELECT id FROM ' . tp('users') . ' WHERE username=?', array($name))) $err = '这个用户名已被用了。';
        elseif (one('SELECT id FROM ' . tp('users') . ' WHERE email=?', array($mail))) $err = '这个邮箱已被用了。';
        else {
            $p = pass_make($pw);
            q('INSERT INTO ' . tp('users') . ' (username,pass,salt,rq,ra,created_at,email,slug,mode,disabled) VALUES(?,?,?,?,?,?,?,?,0,0)',
                array($name, $p['pass'], $p['salt'], '', '', now_cn(), $mail, slug_make($name, 'u')));
            $note = '已创建用户：' . $name;
        }
    } elseif ($act === 'user_pass') {
        $id = (int)post('id', 0);
        $pw = isset($_POST['password']) ? (string)$_POST['password'] : '';
        $back = '/admin?v=users';
        $tu = one('SELECT username FROM ' . tp('users') . ' WHERE id=?', array($id));
        if (!$tu) $err = '这个用户不在了。';
        elseif (strlen($pw) < 8) $err = '密码至少 8 位。';
        else {
            $p = pass_make($pw);
            q('UPDATE ' . tp('users') . ' SET pass=?,salt=? WHERE id=?', array($p['pass'], $p['salt'], $id));
            $note = '已改密码：' . $tu['username'];
        }
    } elseif ($act === 'mod_yes') {
        $id = (int)post('id', 0);
        $back = '/admin?v=mod';
        $r = one('SELECT * FROM ' . tp('moderation') . ' WHERE id=?', array($id));
        if (!$r) $err = '这条提站记录不在了。';
        elseif ($r['status'] !== 'pending') $err = '这条已经处理过了，不再重复收录。';
        else {
            $has = one('SELECT id FROM ' . tp('sites') . ' WHERE url=? AND name=?', array($r['url'], $r['name']));
            if (!$has) {
                q('INSERT INTO ' . tp('sites') . ' (name,url,cat,`desc`,sort,clicks,visible) VALUES(?,?,?,?,?,0,1)',
                    array($r['name'], $r['url'], $r['cat'], $r['desc'], 200));
                $note = '已通过并收录：' . $r['name'];
            } else {
                $note = '这个站点已经在库里了，只标为通过：' . $r['name'];
            }
            q('UPDATE ' . tp('moderation') . ' SET status=\'ok\' WHERE id=? AND status=\'pending\'', array($id));
        }
    } elseif ($act === 'mod_no') {
        $id = (int)post('id', 0);
        q('UPDATE ' . tp('moderation') . ' SET status=\'rejected\' WHERE id=? AND status=\'pending\'', array($id));
        $note = '已拒绝 #' . $id;
        $back = '/admin?v=mod';
    } elseif ($act === 'save_settings') {
        $keys = array('site_name', 'icp', 'footer_html', 'mail_url', 'wechat_url', 'qq_num', 'douyin_url', 'github_url', 'contact_line', 'copyright');
        foreach ($keys as $k) setting_set($k, post($k, ''));
        $note = '已保存站点设置';
        $back = '/admin?v=settings';
    } elseif ($act === 'save_appearance') {
        $hex = post('title_c', '#7fd1a8');
        setting_set('title_c', preg_match('~^#[0-9a-fA-F]{3,6}$~', $hex) ? $hex : '#7fd1a8');
        $hex2 = post('btn_c', '#ffd166');
        setting_set('btn_c', preg_match('~^#[0-9a-fA-F]{3,6}$~', $hex2) ? $hex2 : '#ffd166');
        setting_set('h2_align', post('h2_align', 'left') === 'center' ? 'center' : 'left');
        setting_set('ui_iszm', (string)max(12, min(22, (int)post('ui_iszm', 14))));
        setting_set('ui_iszd', (string)max(12, min(22, (int)post('ui_iszd', 17))));
        setting_set('ui_carda', (string)max(0, min(100, (int)post('ui_carda', 100))));
        setting_set('ui_cm', (string)max(1, min(6, (int)post('ui_cm', 4))));
        setting_set('ui_cd', (string)max(1, min(8, (int)post('ui_cd', 5))));
        setting_set('ui_wrapmax', (string)max(900, min(2000, (int)post('ui_wrapmax', 1340))));
        setting_set('ui_bgh', ok_url(post('ui_bgh', '')));
        setting_set('ui_bgv', ok_url(post('ui_bgv', '')));
        setting_set('ui_bghl', ok_url(post('ui_bghl', '')));
        setting_set('ui_bgvl', ok_url(post('ui_bgvl', '')));
        setting_set('ui_badge_dark', ok_url(post('ui_badge_dark', '')));
        setting_set('ui_badge_light', ok_url(post('ui_badge_light', '')));
        setting_set('ui_bgon', post('ui_bgon', '0') === '1' ? '1' : '0');
        setting_set('ui_bgop', (string)max(0, min(100, (int)post('ui_bgop', 40))));
        $note = '已保存外观设置';
        $back = '/admin?v=appearance';
    } elseif ($act === 'save_other') {
        setting_set('reg_open', post('reg_open', '0') === '1' ? '1' : '0');
        setting_set('reg_code', post('reg_code', '0') === '1' ? '1' : '0');
        $note = '已保存通用设置';
        $back = '/admin?v=other';
    } elseif (preg_match('~^(pg_add|pg_save|pg_del|dlcat_add|dlcat_save|dlcat_del|dlitem_add|dlitem_save|dlitem_del|dl_refresh)$~', $act)) {
        require_once NAV_ROOT . '/lib/dladmin.php';
        $r = dl_admin_act('admin', '/admin?v=pages');
        if ($r['err'] !== '') $err = $r['err'];
        if ($r['note'] !== '') $note = $r['note'];
        $back = $r['back'];
    } elseif ($act === 'export_json') {
        dl_ensure();
        $d = array(
            'exported_at' => now_cn() . ' +08:00',
            'groups' => groups_all(),
            'sites' => all('SELECT id,name,url,cat,`desc`,sort,clicks,visible FROM ' . tp('sites') . ' ORDER BY id', array()),
            'dl_pages' => all('SELECT id,owner,name,label,slug,sort,hidden FROM ' . tp('dl_pages') . ' ORDER BY id', array()),
            'dl_cats' => all('SELECT id,owner,name,sort,hidden,page,parent FROM ' . tp('dl_cats') . ' ORDER BY id', array()),
            'dl_items' => all('SELECT id,owner,name,url,cat,sort,hidden,`auto`,direct,page FROM ' . tp('dl_items') . ' ORDER BY id', array()),
            'settings' => all('SELECT k,v FROM ' . tp('settings') . " WHERE k NOT IN ('resend_key','admin_uid') ORDER BY k", array()),
            'user_settings' => all('SELECT user_id,k,v FROM ' . tp('user_settings') . ' ORDER BY user_id,k', array()),
        );
        header('Content-Type: application/json; charset=utf-8');
        header('Content-Disposition: attachment; filename="nav-data-' . today() . '.json"');
        echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    } elseif ($act === 'import_json') {
        $back = '/admin?v=backup';
        if (empty($_FILES['datafile']['tmp_name'])) {
            $err = '没有收到文件。';
        } elseif ($_FILES['datafile']['size'] > 20 * 1024 * 1024) {
            $err = '文件太大，超过 20MB。';
        } else {
            $d = json_decode(file_get_contents($_FILES['datafile']['tmp_name']), true);
            if (!is_array($d) || !isset($d['sites']) || !is_array($d['sites'])) {
                $err = '这不是本站导出的 JSON 文件。';
            } else {
                $gs = (isset($d['groups']) && is_array($d['groups'])) ? $d['groups'] : array();
                $n = 0; $skip = 0;
                foreach ($gs as $g) {
                    if (!isset($g['name']) || $g['name'] === '') continue;
                    q('INSERT INTO ' . tp('groups') . ' (name,sort) VALUES(?,?) ON DUPLICATE KEY UPDATE sort=VALUES(sort)',
                        array(mb_substr((string)$g['name'], 0, 20, 'UTF-8'), isset($g['sort']) ? (int)$g['sort'] : 100));
                }
                foreach ($d['sites'] as $s) {
                    $u1 = isset($s['url']) ? ok_url((string)$s['url']) : '';
                    $nm = isset($s['name']) ? mb_substr((string)$s['name'], 0, 20, 'UTF-8') : '';
                    if ($u1 === '' || $nm === '') continue;
                    if (one('SELECT id FROM ' . tp('sites') . ' WHERE url=? AND name=?', array($u1, $nm))) { $skip++; continue; }
                    q('INSERT INTO ' . tp('sites') . ' (name,url,cat,`desc`,sort,clicks,visible) VALUES(?,?,?,?,?,?,?)',
                        array($nm, $u1, isset($s['cat']) ? (string)$s['cat'] : '',
                            isset($s['desc']) ? mb_substr((string)$s['desc'], 0, 60, 'UTF-8') : '',
                            isset($s['sort']) ? (int)$s['sort'] : 100,
                            isset($s['clicks']) ? (int)$s['clicks'] : 0,
                            isset($s['visible']) ? (int)$s['visible'] : 1));
                    $n++;
                }
                $stn = 0;
                if (isset($d['settings']) && is_array($d['settings'])) {
                    foreach ($d['settings'] as $row) {
                        $k = isset($row['k']) ? (string)$row['k'] : '';
                        if ($k === '' || $k === 'resend_key' || $k === 'admin_uid') continue;
                        setting_set($k, isset($row['v']) ? (string)$row['v'] : '');
                        $stn++;
                    }
                }
                $dl = dl_restore($d);
                $note = '已导入 ' . $n . ' 条站点' . ($skip ? '，跳过重复 ' . $skip . ' 条' : '') . '。'
                    . ($dl > 0 ? '下载页也恢复了 ' . $dl . ' 个条目。' : '这份备份没有下载页数据，下载页保持原样。')
                    . ($stn > 0 ? '设置项也恢复了 ' . $stn . ' 条（密钥类字段不导入）。' : '');
            }
        }
    }

    if ($err !== '') { flash_set($err, 'bad'); }
    elseif ($note !== '') { flash_set($note, 'ok'); }
    redir($back);
}

$f = flash_take();
if ($f) { $msg = $f['m']; $mtype = $f['t']; }

/* ---------- 页面 ---------- */
$pend = (int)val('SELECT count(*) FROM ' . tp('moderation') . " WHERE status='pending'", array());
page_head('后台 - ' . ui()['site_name'], '');

$tabs = array(
    'home' => '网站概要', 'settings' => '站点设置', 'appearance' => '外观设置', 'other' => '其他设置',
    'pages' => '页面管理', 'sites' => '内容管理', 'cats' => '分组管理', 'users' => '用户管理',
    'mod' => '提站审核', 'backup' => '备份与导入',
);
echo '<nav class="adminnav" aria-label="后台分区">';
foreach ($tabs as $k => $label) {
    $t = ($k === 'mod' && $pend > 0) ? $label . '（' . $pend . '）' : $label;
    echo '<a href="/admin?v=' . $k . '"' . ($view === $k ? ' aria-current="true"' : '') . '>' . e($t) . '</a>';
}
echo '</nav>';

if ($msg !== '') echo '<div class="msg ' . ($mtype === 'bad' ? 'bad' : 'ok') . '">' . e($msg) . '</div>';

if ($view === 'home') {
    $cnt = count_sites();
    $active = (int)val('SELECT count(*) FROM ' . tp('sites') . ' WHERE visible=1', array());
    $users = (int)val('SELECT count(*) FROM ' . tp('users'), array());
    $visits = (int)val('SELECT visits FROM ' . tp('stats') . ' WHERE day=?', array(today()));
    echo '<h2>网站概要</h2><table><tbody>'
        . '<tr><th>站点总数</th><td>' . $cnt . '（显示中 ' . $active . '）</td></tr>'
        . '<tr><th>注册用户</th><td>' . $users . '</td></tr>'
        . '<tr><th>待审核提站</th><td>' . $pend . '</td></tr>'
        . '<tr><th>今日访问</th><td>' . $visits . '</td></tr>'
        . '<tr><th>当前时间</th><td>' . e(now_cn()) . '</td></tr>'
        . '</tbody></table>';
} elseif ($view === 'pages') {
    require_once NAV_ROOT . '/lib/dladmin.php';
    echo dl_admin_view('admin', '/admin?v=pages', (int)get('pg', 0));
} elseif ($view === 'sites') {
    $rows = all('SELECT id,name,url,cat,`desc`,sort,clicks,visible FROM ' . tp('sites') . ' ORDER BY sort,id', array());
    echo '<h2>内容管理（' . count($rows) . ' 条）</h2>';
    echo '<form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="site_add">'
        . '<label for="n">站点名称</label><input id="n" name="name" maxlength="20" required>'
        . '<label for="u2">网址</label><input id="u2" name="url" maxlength="300" required>'
        . '<label for="c">分组</label><select id="c" name="cat">';
    foreach (groups_all() as $g) echo '<option value="' . e($g['name']) . '">' . e($g['name']) . '</option>';
    echo '</select><label for="d">介绍</label><input id="d" name="desc" maxlength="60" required>'
        . '<label for="s">排序</label><input id="s" name="sort" type="number" value="100">'
        . '<p><button type="submit">添加站点</button></p></form>';
    echo '<table><thead><tr><th>ID</th><th>名称</th><th>分组</th><th>排序</th><th>点击</th><th>状态</th><th>操作</th></tr></thead><tbody>';
    foreach ($rows as $r) {
        echo '<tr><td>' . (int)$r['id'] . '</td><td>' . e($r['name']) . '<br><span class="hint">' . e($r['url']) . '</span></td>'
            . '<td>' . e($r['cat']) . '</td><td>' . (int)$r['sort'] . '</td><td>' . (int)$r['clicks'] . '</td>'
            . '<td>' . ($r['visible'] ? '显示' : '隐藏') . '</td><td>'
            . '<a href="/admin?v=edit&id=' . (int)$r['id'] . '" aria-label="编辑 ' . e($r['name']) . '">编辑</a> '
            . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="site_toggle"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button type="submit" class="ghost">' . ($r['visible'] ? '隐藏' : '显示') . '</button></form> '
            . '<form method="post" style="display:inline" onsubmit="return confirm(\'确定删除？\')">' . csrf_field() . '<input type="hidden" name="act" value="site_del"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button type="submit" class="ghost">删除</button></form>'
            . '</td></tr>';
    }
    echo '</tbody></table>';
} elseif ($view === 'edit') {
    $id = (int)get('id', 0);
    $r = one('SELECT * FROM ' . tp('sites') . ' WHERE id=?', array($id));
    if (!$r) {
        echo '<h2>编辑站点</h2><p class="msg">这条站点不在了。</p><p><a href="/admin?v=sites">回内容管理</a></p>';
    } else {
        echo '<h2>编辑站点 #' . (int)$r['id'] . '</h2><form class="card" method="post">' . csrf_field()
            . '<input type="hidden" name="act" value="site_save"><input type="hidden" name="id" value="' . (int)$r['id'] . '">'
            . '<label for="e1">站点名称</label><input id="e1" name="name" maxlength="20" value="' . e($r['name']) . '" required>'
            . '<label for="e2">网址</label><input id="e2" name="url" maxlength="300" value="' . e($r['url']) . '" required>'
            . '<label for="e3">分组</label><select id="e3" name="cat">';
        foreach (groups_all() as $g) {
            echo '<option value="' . e($g['name']) . '"' . ($g['name'] === $r['cat'] ? ' selected' : '') . '>' . e($g['name']) . '</option>';
        }
        echo '</select><label for="e4">介绍</label><input id="e4" name="desc" maxlength="60" value="' . e($r['desc']) . '" required>'
            . '<label for="e5">排序</label><input id="e5" name="sort" type="number" value="' . (int)$r['sort'] . '">'
            . '<p><button type="submit">保存</button> <a href="/admin?v=sites">返回列表</a></p></form>';
    }
} elseif ($view === 'cats') {
    $gs = groups_all();
    echo '<h2>分组管理（' . count($gs) . ' 个）</h2>';
    echo '<form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="group_add">'
        . '<label for="gn">新分组名称</label><input id="gn" name="name" maxlength="20" required>'
        . '<label for="gs">排序</label><input id="gs" name="sort" type="number" value="100">'
        . '<p><button type="submit">添加分组</button></p></form>';
    echo '<table><thead><tr><th>名称</th><th>排序</th><th>站点数</th><th>操作</th></tr></thead><tbody>';
    foreach ($gs as $g) {
        $n = (int)val('SELECT count(*) FROM ' . tp('sites') . ' WHERE cat=?', array($g['name']));
        echo '<tr><td>' . e($g['name']) . '</td><td>' . (int)$g['sort'] . '</td><td>' . $n . '</td><td>'
            . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="group_save">'
            . '<input type="hidden" name="old" value="' . e($g['name']) . '">'
            . '<input name="name" value="' . e($g['name']) . '" maxlength="20" style="width:8em" aria-label="分组新名称"> '
            . '<input name="sort" type="number" value="' . (int)$g['sort'] . '" style="width:5em" aria-label="排序"> '
            . '<button type="submit" class="ghost">保存</button></form>'
            . '<form method="post" style="display:inline" onsubmit="return confirm(\'删除分组？\')">' . csrf_field() . '<input type="hidden" name="act" value="group_del"><input type="hidden" name="name" value="' . e($g['name']) . '"><button type="submit" class="ghost"' . ($n > 0 ? ' aria-disabled="true"' : '') . '>删除</button></form>'
            . '</td></tr>';
    }
    echo '</tbody></table>';
} elseif ($view === 'users') {
    $rows = all('SELECT id,username,email,created_at,disabled,slug FROM ' . tp('users') . ' ORDER BY id', array());
    echo '<h2>用户管理（' . count($rows) . ' 人）</h2>';
    echo '<form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="user_add">'
        . '<label for="un">用户名</label><input id="un" name="username" maxlength="20" required>'
        . '<label for="ue">邮箱</label><input id="ue" name="email" type="email" maxlength="120" required>'
        . '<label for="up">初始密码（至少 8 位）</label><input id="up" name="password" type="password" required>'
        . '<p><button type="submit">创建用户</button></p></form>';
    echo '<table><thead><tr><th>ID</th><th>用户名</th><th>邮箱</th><th>注册时间</th><th>状态</th><th>操作</th></tr></thead><tbody>';
    foreach ($rows as $r) {
        echo '<tr><td>' . (int)$r['id'] . '</td><td>' . e($r['username']) . '</td><td>' . e($r['email']) . '</td>'
            . '<td>' . e($r['created_at']) . '</td><td>' . ($r['disabled'] ? '禁用' : '正常') . '</td><td>'
            . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="user_toggle"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button type="submit" class="ghost">' . ($r['disabled'] ? '启用' : '禁用') . '</button></form> '
            . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="user_pass"><input type="hidden" name="id" value="' . (int)$r['id'] . '">'
            . '<input name="password" type="password" placeholder="新密码" style="width:8em" aria-label="' . e($r['username']) . ' 的新密码"> <button type="submit" class="ghost">改密码</button></form> '
            . '<form method="post" style="display:inline" onsubmit="return confirm(\'确定删除这个用户？\')">' . csrf_field() . '<input type="hidden" name="act" value="user_del"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button type="submit" class="ghost">删除</button></form>'
            . '</td></tr>';
    }
    echo '</tbody></table>';
} elseif ($view === 'mod') {
    $rows = all('SELECT * FROM ' . tp('moderation') . " WHERE status='pending' ORDER BY id DESC", array());
    echo '<h2>提站审核（' . count($rows) . ' 条待审）</h2>';
    if (!count($rows)) echo '<p class="hint">没有待审的提站。</p>';
    foreach ($rows as $r) {
        echo '<div class="blk"><strong>' . e($r['name']) . '</strong><p class="hint">' . e($r['url']) . '<br>' . e($r['cat']) . ' · ' . e($r['desc']) . '</p>'
            . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="mod_yes"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button type="submit">通过并收录</button></form> '
            . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="mod_no"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button type="submit" class="ghost">拒绝</button></form></div>';
    }
} elseif ($view === 'settings') {
    $s = settings_all();
    $v = function ($k, $d) use ($s) { return e(isset($s[$k]) ? $s[$k] : $d); };
    echo '<h2>站点设置</h2><form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="save_settings">'
        . '<label for="a1">站点名称</label><input id="a1" name="site_name" value="' . $v('site_name', '龙龙视障导航') . '">'
        . '<label for="a2">备案号</label><input id="a2" name="icp" value="' . $v('icp', '') . '">'
        . '<label for="a3">联系邮箱链接</label><input id="a3" name="mail_url" value="' . $v('mail_url', '') . '">'
        . '<label for="a4">微信链接</label><input id="a4" name="wechat_url" value="' . $v('wechat_url', '') . '">'
        . '<label for="a5">QQ 号</label><input id="a5" name="qq_num" value="' . $v('qq_num', '') . '">'
        . '<label for="a6">抖音链接</label><input id="a6" name="douyin_url" value="' . $v('douyin_url', '') . '">'
        . '<label for="a7">GitHub 链接</label><input id="a7" name="github_url" value="' . $v('github_url', '') . '">'
        . '<label for="a8">联系说明</label><input id="a8" name="contact_line" value="' . $v('contact_line', '') . '">'
        . '<label for="a9">版权</label><input id="a9" name="copyright" value="' . $v('copyright', '') . '">'
        . '<label for="a10">页脚自定义文字（可含 HTML）</label><textarea id="a10" name="footer_html" rows="3">' . $v('footer_html', '') . '</textarea>'
        . '<p><button type="submit">保存</button></p></form>';
} elseif ($view === 'appearance') {
    $s = settings_all();
    $v = function ($k, $d) use ($s) { return e(isset($s[$k]) ? $s[$k] : $d); };
    echo '<h2>外观设置</h2><form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="save_appearance">'
        . '<label for="b1">标题颜色（#RRGGBB）</label><input id="b1" name="title_c" value="' . $v('title_c', '#7fd1a8') . '">'
        . '<label for="b2">按钮颜色（#RRGGBB）</label><input id="b2" name="btn_c" value="' . $v('btn_c', '#ffd166') . '">'
        . '<label for="b3">分组标题对齐</label><select id="b3" name="h2_align"><option value="left"' . (setting('h2_align', 'left') === 'left' ? ' selected' : '') . '>靠左</option><option value="center"' . (setting('h2_align', 'left') === 'center' ? ' selected' : '') . '>居中</option></select>'
        . '<label for="b4">手机端字号（12-22）</label><input id="b4" name="ui_iszm" type="number" min="12" max="22" value="' . $v('ui_iszm', '14') . '">'
        . '<label for="b5">桌面端字号（12-22）</label><input id="b5" name="ui_iszd" type="number" min="12" max="22" value="' . $v('ui_iszd', '17') . '">'
        . '<label for="b6">手机端每行列数（1-6）</label><input id="b6" name="ui_cm" type="number" min="1" max="6" value="' . $v('ui_cm', '4') . '">'
        . '<label for="b7">桌面端每行列数（1-8）</label><input id="b7" name="ui_cd" type="number" min="1" max="8" value="' . $v('ui_cd', '5') . '">'
        . '<label for="b8">卡片透明度（0-100，100 为不透明）</label><input id="b8" name="ui_carda" type="number" min="0" max="100" value="' . $v('ui_carda', '100') . '">'
        . '<label for="b9">内容最大宽度（900-2000）</label><input id="b9" name="ui_wrapmax" type="number" min="900" max="2000" value="' . $v('ui_wrapmax', '1340') . '">'
        . '<label for="c1">横版背景图网址</label><input id="c1" name="ui_bgh" value="' . $v('ui_bgh', '') . '">'
        . '<label for="c2">竖版背景图网址</label><input id="c2" name="ui_bgv" value="' . $v('ui_bgv', '') . '">'
        . '<label for="c3">亮色模式横版背景图网址</label><input id="c3" name="ui_bghl" value="' . $v('ui_bghl', '') . '">'
        . '<label for="c4">亮色模式竖版背景图网址</label><input id="c4" name="ui_bgvl" value="' . $v('ui_bgvl', '') . '">'
        . '<label for="c5">背景暗色遮罩</label><select id="c5" name="ui_bgon"><option value="1"' . (setting('ui_bgon', '0') === '1' ? ' selected' : '') . '>开</option><option value="0"' . (setting('ui_bgon', '0') !== '1' ? ' selected' : '') . '>关</option></select>'
        . '<label for="c6">遮罩深度（0-100）</label><input id="c6" name="ui_bgop" type="number" min="0" max="100" value="' . $v('ui_bgop', '40') . '">'
        . '<label for="c7">深色主题站标网址（留空用内置黑金图标）</label><input id="c7" name="ui_badge_dark" type="url" inputmode="url" value="' . $v('ui_badge_dark', '') . '" placeholder="https://example.com/badge-dark.png">'
        . '<label for="c8">浅色主题站标网址（留空用内置绿色图标）</label><input id="c8" name="ui_badge_light" type="url" inputmode="url" value="' . $v('ui_badge_light', '') . '" placeholder="https://example.com/badge-light.png">'
        . '<p><button type="submit">保存外观</button></p></form>';
} elseif ($view === 'other') {
    $open = (int)setting('reg_open', 1);
    echo '<h2>其他设置</h2><form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="save_other">'
        . '<label for="c1">开放注册</label><select id="c1" name="reg_open"><option value="1"' . ($open ? ' selected' : '') . '>开放</option><option value="0"' . (!$open ? ' selected' : '') . '>关闭</option></select>'
        . '<label for="c2">注册验证码（语音码 + 邮箱码双验证）</label><select id="c2" name="reg_code"><option value="1"' . ((int)setting('reg_code', 1) ? ' selected' : '') . '>开启</option><option value="0"' . (!(int)setting('reg_code', 1) ? ' selected' : '') . '>关闭（免码，邮箱仍必填）</option></select>'
        . '<p><button type="submit">保存</button></p></form>';
} elseif ($view === 'backup') {
    echo '<h2>备份与导入</h2><p class="hint">导出是 JSON，跟 Worker 版每日快照格式一致，可以直接互换。</p>'
        . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="export_json"><button type="submit">导出全部数据（JSON）</button></form>'
        . '<form class="card" method="post" enctype="multipart/form-data">' . csrf_field() . '<input type="hidden" name="act" value="import_json">'
        . '<label for="f1">选择 JSON 快照导入（按网址加名称去重，最大 20MB）</label><input id="f1" type="file" name="datafile" accept=".json,application/json">'
        . '<p><button type="submit">开始导入</button></p></form>';
}

page_foot();
