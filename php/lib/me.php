<?php
/** 个人中心（我的站点）——对齐 Worker 版 pageMe / mePick / meAdd / meEditPriv / meNewCat / meCatEdit / meSubmit */
/* 依赖 core.php 的 q/one/all/tp/e/post/get/redir/flash_set/ok_url，view.php 的 page_head/page_foot/csrf_field */

/* ---------- 个人设置（user_settings 表，k/v） ---------- */
function uset($uid, $k, $d) {
    static $cache = array();
    if (!isset($cache[$uid])) {
        $cache[$uid] = array();
        foreach (all('SELECT k,v FROM ' . tp('user_settings') . ' WHERE user_id=?', array($uid)) as $r) {
            $cache[$uid][$r['k']] = $r['v'];
        }
    }
    return isset($cache[$uid][$k]) && $cache[$uid][$k] !== '' ? $cache[$uid][$k] : $d;
}

function uset_set($uid, $k, $v) {
    q('INSERT INTO ' . tp('user_settings') . ' (user_id,k,v) VALUES(?,?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', array($uid, $k, (string)$v));
}

/* ---------- 我的私有站点 / 分组 ---------- */
function me_sites($uid) {
    return all('SELECT id,name,url,cat,`desc`,sort FROM ' . tp('user_sites') . ' WHERE user_id=? AND visible=1 ORDER BY sort ASC,id ASC', array($uid));
}

function me_cats($uid) {
    $uc = all('SELECT name AS cat,sort FROM ' . tp('user_cats') . ' WHERE user_id=? ORDER BY sort ASC,id ASC', array($uid));
    $priv = all('SELECT cat FROM ' . tp('user_sites') . ' WHERE user_id=? AND visible=1', array($uid));
    $cats = array(); $seen = array();
    foreach ($uc as $r) { if (!isset($seen[$r['cat']])) { $seen[$r['cat']] = 1; $cats[] = array('name' => $r['cat'], 'sort' => (int)$r['sort']); } }
    foreach ($priv as $r) { if (!isset($seen[$r['cat']])) { $seen[$r['cat']] = 1; $cats[] = array('name' => $r['cat'], 'sort' => 0); } }
    return $cats;
}

/** 站里可用的全部分组名：公共分组 + 本人分组 + 兜底的「我的站点」「未分类」 */
function me_cat_names($uid) {
    $names = array(); $seen = array();
    foreach (groups_all() as $g) { if (!isset($seen[$g['name']])) { $seen[$g['name']] = 1; $names[] = $g['name']; } }
    foreach (me_cats($uid) as $c) { if (!isset($seen[$c['name']])) { $seen[$c['name']] = 1; $names[] = $c['name']; } }
    foreach (array('我的站点', '未分类') as $n) { if (!isset($seen[$n])) { $seen[$n] = 1; $names[] = $n; } }
    return $names;
}

function me_default_cat($uid) {
    $uc = all('SELECT name FROM ' . tp('user_cats') . ' WHERE user_id=? ORDER BY sort ASC,id ASC LIMIT 1', array($uid));
    return count($uc) ? $uc[0]['name'] : '我的站点';
}

function me_slug($u) {
    return $u['slug'] !== '' ? $u['slug'] : $u['username'];
}

/* ---------- 我的站点页面 ---------- */
function me_view($u) {
    $slug = me_slug($u);
    $priv = me_sites($u['id']);
    $cats = me_cats($u['id']);
    $opts = function ($sel) use ($u) {
        $o = '';
        foreach (me_cat_names($u['id']) as $n) {
            $o .= '<option value="' . e($n) . '"' . ($n === $sel ? ' selected' : '') . '>' . e($n) . '</option>';
        }
        return $o;
    };
    $showAdd = get('add', '') === '1';
    $showGadd = get('gadd', '') === '1';
    $siteName = uset($u['id'], 'site_name', $u['username']);
    $origin = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https://' : 'http://') . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');

    echo '<section class="blk"><h2>我的站点</h2>'
        . '<p class="hint">名称：' . e($siteName) . '</p>'
        . '<p class="hint">地址：' . e($origin) . '/' . e($slug) . '</p>'
        . '<p><a class="btn" href="/' . rawurlencode($slug) . '" target="_blank" rel="noopener" data-nav="x">进入我的专属站点</a></p>'
        . '<p class="hint">想改站名、标识或显示模式，去“网站设置”和“用户设置”。</p></section>';

    echo '<div class="pghd"><h2>内容管理（' . count($priv) . '）</h2><a class="btn" href="/me?add=1" data-nav="x">新增站点</a></div>';
    if ($showAdd) {
        echo '<form class="card" method="post" action="/me/add">' . csrf_field()
            . '<h3>新增站点</h3>'
            . '<label for="m_name">站名</label><input id="m_name" name="name" required maxlength="20">'
            . '<label for="m_url">网址</label><input id="m_url" name="url" required maxlength="200">'
            . '<label for="m_cat">分组</label><select id="m_cat" name="cat">' . $opts(me_default_cat($u['id'])) . '</select>'
            . '<label for="m_desc">说明</label><input id="m_desc" name="desc" maxlength="100">'
            . '<p><button type="submit">添加</button></p></form>';
    }
    if (count($priv)) {
        foreach ($priv as $p) {
            $id = (int)$p['id'];
            echo '<form class="card" method="post" action="/me/edpriv">' . csrf_field()
                . '<input type="hidden" name="id" value="' . $id . '">'
                . '<label for="e' . $id . '">站名</label><input id="e' . $id . '" name="name" value="' . e($p['name']) . '" maxlength="20">'
                . '<label for="u' . $id . '">网址</label><input id="u' . $id . '" name="url" value="' . e($p['url']) . '" maxlength="200">'
                . '<label for="c' . $id . '">分组</label><select id="c' . $id . '" name="cat">' . $opts($p['cat']) . '</select>'
                . '<label for="d' . $id . '">说明</label><input id="d' . $id . '" name="desc" value="' . e($p['desc']) . '" maxlength="100">'
                . '<p><button type="submit">保存</button>'
                . '<button class="ghost" type="submit" name="act" value="delpriv" aria-label="删除我的站点 ' . e($p['name']) . '">删除</button></p></form>';
        }
    } else {
        echo '<p class="hint">还没有自己的站点，点右上方“新增站点”。</p>';
    }

    echo '<div class="pghd"><h2>分组管理（' . count($cats) . '）</h2><a class="btn" href="/me?gadd=1" data-nav="x">新增分组</a></div>';
    if ($showGadd) {
        echo '<form class="card" method="post" action="/me/newcat">' . csrf_field()
            . '<h3>新增分组</h3>'
            . '<label for="g_name">分组名</label><input id="g_name" name="cat" required maxlength="20">'
            . '<label for="g_sort">排序（数字越小越靠前，4、8、12，留空排最后）</label><input id="g_sort" name="sort" type="number">'
            . '<p><button type="submit">添加</button></p></form>';
    }
    if (count($cats)) {
        foreach ($cats as $c) {
            echo '<form class="card" method="post" action="/me/catedit">' . csrf_field()
                . '<input type="hidden" name="old" value="' . e($c['name']) . '">'
                . '<label for="gc' . md5($c['name']) . '">分组名</label><input id="gc' . md5($c['name']) . '" name="cat" value="' . e($c['name']) . '" maxlength="20">'
                . '<label for="gs' . md5($c['name']) . '">排序</label><input id="gs' . md5($c['name']) . '" name="sort" type="number" value="' . (int)$c['sort'] . '">'
                . '<p><button type="submit">保存</button></p>'
                . '<p class="hint">删除这个分组，选一种：</p><p>'
                . '<button class="ghost" type="submit" name="act" value="delcat" aria-label="删除分组 ' . e($c['name']) . '，组内站点转入未分类">转未分类后删除</button> '
                . '<button class="ghost" type="submit" name="act" value="delcatall" aria-label="删除分组 ' . e($c['name']) . ' 及组内站点">连站点一起删除</button></p></form>';
        }
    } else {
        echo '<p class="hint">还没有分组，点右上方“新增分组”新建一个。</p>';
    }

    echo '<div class="pghd"><h2>从公共库挑选站点</h2></div>'
        . '<p><a class="btn" href="/me/pick" data-nav="x">打开公共库挑站</a></p>';

    echo '<div class="pghd"><h2>提交网站进公共库</h2></div>'
        . '<form class="card" method="post" action="/me/submit">' . csrf_field()
        . '<label for="s_name">站名</label><input id="s_name" name="name" required maxlength="20">'
        . '<label for="s_url">网址</label><input id="s_url" name="url" required maxlength="200">'
        . '<label for="s_cat">分组（取自公共库）</label><select id="s_cat" name="cat">';
    foreach (groups_all() as $g) echo '<option value="' . e($g['name']) . '">' . e($g['name']) . '</option>';
    echo '</select><label for="s_desc">说明</label><input id="s_desc" name="desc" maxlength="100">'
        . '<p><button type="submit">提交审核</button></p></form>';
}

/* ---------- 公共库挑站页 ---------- */
function me_pick_view($u) {
    $mine = array();
    foreach (all('SELECT url FROM ' . tp('user_sites') . ' WHERE user_id=?', array($u['id'])) as $r) $mine[$r['url']] = 1;
    echo '<h2>公共库挑站</h2><p class="hint">点“加入我的”会复制一条到你自己的站点里，原站不受影响。</p>';
    foreach (sites_visible() as $s) {
        $url = ok_url($s['url']);
        if ($url === '') continue;
        echo '<form class="card" method="post" action="/me/pickadd">' . csrf_field()
            . '<input type="hidden" name="name" value="' . e($s['name']) . '">'
            . '<input type="hidden" name="url" value="' . e($url) . '">'
            . '<input type="hidden" name="cat" value="' . e($s['cat']) . '">'
            . '<input type="hidden" name="desc" value="' . e($s['desc']) . '">'
            . '<p><strong>' . e($s['name']) . '</strong>　<span class="hint">' . e($s['cat']) . '</span></p>';
        if (isset($mine[$url])) {
            echo '<p class="hint">已经在你的站点里了</p>';
        } else {
            echo '<p><button type="submit" aria-label="把 ' . e($s['name']) . ' 加入我的站点">加入我的</button></p>';
        }
        echo '</form>';
    }
    echo '<p><a class="btn" href="/me" data-nav="x">回我的页面</a></p>';
}

/* ---------- 隐藏集合（自己页面上藏起来的公共站） ---------- */
function me_hidden($uid) {
    $out = array();
    foreach (all('SELECT site_id FROM ' . tp('user_hidden') . ' WHERE user_id=?', array($uid)) as $r) $out[(int)$r['site_id']] = 1;
    return $out;
}

/** 按用户分组顺序排：用户建的分组按 sort，其余按第一个站点的 sort，最后按名字 */
function me_group($sites, $uid) {
    $order = array();
    foreach (all('SELECT name,sort FROM ' . tp('user_cats') . ' WHERE user_id=?', array($uid)) as $r) $order[$r['name']] = (int)$r['sort'];
    $map = array(); $first = array();
    foreach ($sites as $s) {
        $c = $s['cat'] === '' ? '未分类' : $s['cat'];
        if (!isset($map[$c])) $map[$c] = array();
        $map[$c][] = $s;
        if (!isset($first[$c]) || (int)$s['sort'] < $first[$c]) $first[$c] = (int)$s['sort'];
    }
    $cats = array_keys($map);
    usort($cats, function ($a, $b) use ($order, $first) {
        $sa = isset($order[$a]) ? $order[$a] : (isset($first[$a]) ? $first[$a] : 9999);
        $sb = isset($order[$b]) ? $order[$b] : (isset($first[$b]) ? $first[$b] : 9999);
        if ($sa !== $sb) return $sa < $sb ? -1 : 1;
        return strcmp($a, $b);
    });
    $out = array();
    foreach ($cats as $c) {
        usort($map[$c], function ($x, $y) {
            $d = (int)$x['sort'] - (int)$y['sort'];
            return $d !== 0 ? $d : ((int)$x['id'] - (int)$y['id']);
        });
        $out[$c] = $map[$c];
    }
    return $out;
}

/* ---------- 用户专属站点（/<slug> 和 /u/<slug>） ---------- */
function user_page_view($u) {
    $uid = (int)$u['id'];
    $slug = me_slug($u);
    $hid = me_hidden($uid);
    $merged = array();
    if ((string)$u['mode'] === 'all' || (string)$u['mode'] === '0' || (string)$u['mode'] === '') {
        foreach (sites_visible() as $s) {
            if (isset($hid[(int)$s['id']])) continue;
            $s['_priv'] = 0;
            $merged[] = $s;
        }
    }
    foreach (me_sites($uid) as $s) {
        $s['_priv'] = 1;
        $merged[] = $s;
    }
    echo search_ui(rawurlencode($slug), '搜我的站');
    echo '<div id="all">';
    $grouped = me_group($merged, $uid);
    if (!count($merged)) {
        echo '<p class="hint">这里还没有站点。</p>';
    } else {
        foreach ($grouped as $cat => $list) {
            echo '<section class="cat"><h2 data-nav="z">' . e($cat) . '</h2><ul class="list">';
            foreach ($list as $s) {
                $url = ok_url($s['url']);
                if ($url === '') continue;
                echo '<li><a href="' . e($url) . '" target="' . '_blank' . '" rel="noopener" data-nav="x"'
                    . ((int)$s['_priv'] ? '' : ' data-sid="' . (int)$s['id'] . '"') . '><span>' . e($s['name']) . '</span></a></li>';
            }
            echo '</ul></section>';
        }
    }
    echo '</div>';
}

function user_page_title($u) {
    return uset((int)$u['id'], 'site_name', '我的导航');
}
