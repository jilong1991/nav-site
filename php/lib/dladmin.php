<?php
/** 下载页管理（页面 / 分组 / 条目）——后台「页面管理」和个人「网站设置 → 页面管理」共用 */

function dl_admin_act($owner, $pagesUrl) {
    $act = post('act', '');
    $err = ''; $note = ''; $back = $pagesUrl;
    if ($act === 'pg_add' || $act === 'pg_save') {
        dl_ensure();
        $id = (int)post('id', 0);
        $name = mb_substr(post('name', ''), 0, 6, 'UTF-8');
        $label = mb_substr(post('label', ''), 0, 30, 'UTF-8');
        $slug = preg_replace('~[^a-z0-9-]~', '', strtolower(post('slug', '')));
        $slug = trim($slug, '-');
        $sort = (int)post('sort', 100);
        $hidden = post('hidden', '') === '1' ? 1 : 0;
        $back = $pagesUrl;
        if ($name === '') $err = '页面名称不能为空。';
        else {
            $others = all('SELECT id,slug FROM ' . tp('dl_pages') . " WHERE owner=' . $owner . '", array());
            if ($act === 'pg_add' && count($others) >= DL_PAGE_MAX) $err = '最多 ' . DL_PAGE_MAX . ' 个页面，先删一个再建。';
            elseif ($slug === '' && $act === 'pg_add') {
                for ($i = 2; $i <= DL_PAGE_MAX + 2; $i++) {
                    $try = 'p' . $i; $used = false;
                    foreach ($others as $o) if ((string)$o['slug'] === $try) $used = true;
                    if (!$used) { $slug = $try; break; }
                }
            }
            if ($err === '' && $slug === '') $err = '链接标识不能空，用英文或数字，例如 download。';
            if ($err === '') {
                foreach ($others as $o) {
                    if ((int)$o['id'] === $id) continue;
                    if ((string)$o['slug'] === $slug) { $err = '链接标识「' . $slug . '」已经有人用了，换一个。'; break; }
                }
            }
            if ($err === '') {
                if ($act === 'pg_add') {
                    q('INSERT INTO ' . tp('dl_pages') . ' (owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?)', array($owner, $name, $label, $slug, $sort, $hidden));
                    $note = '已新建页面：' . $name;
                } else {
                    q('UPDATE ' . tp('dl_pages') . ' SET name=?,label=?,slug=?,sort=?,hidden=? WHERE id=? AND owner=?',
                        array($name, $label, $slug, $sort, $hidden, $id, $owner));
                    $note = '已保存页面：' . $name;
                }
            }
        }
        $back = $pagesUrl;
    } elseif ($act === 'pg_del') {
        dl_ensure();
        $id = (int)post('id', 0);
        $back = $pagesUrl;
        $r = one('SELECT name FROM ' . tp('dl_pages') . ' WHERE id=? AND owner=?', array($id, $owner));
        if (!$r) $err = '这个页面不在了。';
        else {
            q('DELETE FROM ' . tp('dl_items') . ' WHERE page=? AND owner=?', array($id, $owner));
            q('DELETE FROM ' . tp('dl_cats') . ' WHERE page=? AND owner=?', array($id, $owner));
            q('DELETE FROM ' . tp('dl_pages') . ' WHERE id=? AND owner=?', array($id, $owner));
            $note = '已删除页面：' . $r['name'];
        }
    } elseif ($act === 'dlcat_add' || $act === 'dlcat_save') {
        dl_ensure();
        $page = (int)post('page', 0);
        $id = (int)post('id', 0);
        $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
        $sort = (int)post('sort', 0);
        $parent = (int)post('parent', 0);
        $hidden = post('hidden', '') === '1' ? 1 : 0;
        $back = $pagesUrl . '&pg=' . $page;
        if ($name === '') $err = '分组名称不能为空。';
        elseif ($parent !== 0 && $parent === $id) $err = '上级分组不能选自己。';
        else {
            if ($act === 'dlcat_add') {
                q('INSERT INTO ' . tp('dl_cats') . ' (owner,name,sort,hidden,page,parent) VALUES(?,?,?,?,?,?)', array($owner, $name, $sort, $hidden, $page, $parent));
                $note = '已新增分组：' . $name;
            } else {
                q('UPDATE ' . tp('dl_cats') . ' SET name=?,sort=?,hidden=?,parent=? WHERE id=? AND owner=?', array($name, $sort, $hidden, $parent, $id, $owner));
                $note = '已保存分组：' . $name;
            }
        }
    } elseif ($act === 'dlcat_del') {
        $page = (int)post('page', 0);
        $id = (int)post('id', 0);
        $back = $pagesUrl . '&pg=' . $page;
        $r = one('SELECT name FROM ' . tp('dl_cats') . ' WHERE id=? AND owner=?', array($id, $owner));
        if (!$r) $err = '这个分组不在了。';
        else {
            q('DELETE FROM ' . tp('dl_items') . ' WHERE cat=? AND page=? AND owner=?', array($id, $page, $owner));
            q('DELETE FROM ' . tp('dl_cats') . ' WHERE id=? AND owner=?', array($id, $owner));
            $note = '已删除分组：' . $r['name'] . '（里面的条目一起删了）';
        }
    } elseif ($act === 'dlitem_add' || $act === 'dlitem_save') {
        dl_ensure();
        $page = (int)post('page', 0);
        $id = (int)post('id', 0);
        $name = mb_substr(post('name', ''), 0, 20, 'UTF-8');
        $url = post('url', '');
        $cat = (int)post('cat', 0);
        $sort = (int)post('sort', 0);
        $auto = post('auto', '');
        $direct = post('direct', '') === '1' ? 1 : 0;
        $hidden = post('hidden', '') === '1' ? 1 : 0;
        $back = $pagesUrl . '&pg=' . $page;
        $autoOk = array('', 'nvda', 'tatan', 'jieshuo', 'dianming');
        if ($name === '') $err = '条目名称不能为空。';
        elseif (!in_array($auto, $autoOk, true)) $err = '自动版本项只能是 nvda、tatan、jieshuo、dianming 之一。';
        elseif ($auto === '' && ok_url($url) === '') $err = '下载网址填得不对，要以 http 或 https 开头。';
        elseif (!one('SELECT id FROM ' . tp('dl_cats') . ' WHERE id=? AND page=? AND owner=?', array($cat, $page, $owner))) $err = '所属分组不存在，请刷新后再选。';
        else {
            $u1 = $auto === '' ? ok_url($url) : $url;
            if ($act === 'dlitem_add') {
                q('INSERT INTO ' . tp('dl_items') . ' (owner,name,url,cat,sort,hidden,auto,direct,page) VALUES(?,?,?,?,?,?,?,?,?)',
                    array($owner, $name, $u1, $cat, $sort, $hidden, $auto, $direct, $page));
                $note = '已添加条目：' . $name;
            } else {
                q('UPDATE ' . tp('dl_items') . ' SET name=?,url=?,cat=?,sort=?,hidden=?,auto=?,direct=? WHERE id=? AND owner=?',
                    array($name, $u1, $cat, $sort, $hidden, $auto, $direct, $id, $owner));
                $note = '已保存条目：' . $name;
            }
        }
    } elseif ($act === 'dlitem_del') {
        $page = (int)post('page', 0);
        $id = (int)post('id', 0);
        $back = $pagesUrl . '&pg=' . $page;
        $r = one('SELECT name FROM ' . tp('dl_items') . ' WHERE id=? AND owner=?', array($id, $owner));
        if ($r) { q('DELETE FROM ' . tp('dl_items') . ' WHERE id=? AND owner=?', array($id, $owner)); $note = '已删除条目：' . $r['name']; }
        else $err = '这个条目不在了。';
    } elseif ($act === 'dl_refresh') {
        $a = dl_auto(true);
        $okn = 0;
        foreach (array('nvda', 'tatan', 'jieshuo', 'dianming') as $k) if (!empty($a[$k])) $okn++;
        $note = '已刷新版本信息，探测到 ' . $okn . ' 个软件的版本' . ($okn ? '。' : '；可能是服务器出不了网，稍后再试。');
        $back = $pagesUrl;
    }
    return array('err' => $err, 'note' => $note, 'back' => $back);
}

function dl_admin_view($owner, $pagesUrl, $pgId) {
    ob_start();
    dl_ensure();
    $pages = all('SELECT id,owner,name,label,slug,sort,hidden FROM ' . tp('dl_pages') . ' WHERE owner=? ORDER BY sort ASC,id ASC', array($owner));
    if (!$pages) { $pages = dl_pages_of($owner, 0); }
    $pgId = (int)get('pg', 0);
    $auto = dl_auto(false);
    echo '<h2>页面管理</h2><p class="hint">页面就是页头上那几个按钮，比如「读屏下载」「常用软件」。每个页面下有分组和条目，条目里的「自动版本」会定时去官网抓最新安装包。</p>';
    $sum = array();
    foreach (array('nvda' => 'NVDA 懒人版', 'tatan' => '天坦读屏', 'jieshuo' => '解说读屏', 'dianming' => '点明安卓') as $k => $lab) {
        $sum[] = $lab . '：' . (isset($auto[$k]['ver']) && $auto[$k]['ver'] !== '' ? e($auto[$k]['ver']) : '没抓到');
    }
    echo '<p class="hint">当前自动版本 —— ' . implode('；', $sum) . '</p>'
        . '<form method="post" style="display:inline">' . csrf_field() . '<input type="hidden" name="act" value="dl_refresh"><button type="submit">立即刷新版本信息</button></form>';
    foreach ($pages as $p) {
        echo '<form class="card" method="post">' . csrf_field()
            . '<input type="hidden" name="act" value="pg_save"><input type="hidden" name="id" value="' . (int)$p['id'] . '">'
            . '<label for="pn' . (int)$p['id'] . '">页面名称（页头按钮上显示，最多 6 个字）</label>'
            . '<input id="pn' . (int)$p['id'] . '" name="name" value="' . e($p['name']) . '" maxlength="6" required>'
            . '<label for="pl' . (int)$p['id'] . '">读屏描述（读屏念出来的名字，最多 30 字）</label>'
            . '<input id="pl' . (int)$p['id'] . '" name="label" value="' . e($p['label']) . '" maxlength="30">'
            . '<label for="ps' . (int)$p['id'] . '">链接标识（英文或数字，例如 download、soft）</label>'
            . '<input id="ps' . (int)$p['id'] . '" name="slug" value="' . e($p['slug']) . '" maxlength="20" required>'
            . '<label for="po' . (int)$p['id'] . '">排序（数字越小越靠前）</label>'
            . '<input id="po' . (int)$p['id'] . '" name="sort" type="number" value="' . (int)$p['sort'] . '">'
            . '<label><input type="checkbox" name="hidden" value="1"' . ((int)$p['hidden'] ? ' checked' : '') . '> 隐藏页头按钮（知道链接的人还能直接打开）</label>'
            . '<p><a href="/admin?v=pages&pg=' . (int)$p['id'] . '" aria-label="管理页面 ' . e($p['name']) . ' 的分组和内容">管理这个页面的分组和内容</a></p>'
            . '<p><button type="submit">保存</button> <button type="submit" name="act" value="pg_del" class="ghost" onclick="return confirm(\'确定删除这个页面？里面的分组和条目会一起删掉。\')">删除</button></p>'
            . '</form>';
    }
    if (count($pages) < DL_PAGE_MAX) {
        echo '<form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="pg_add">'
            . '<h3>新建页面</h3><p class="hint">建好页头就多一个按钮。新建页面是空的，建完点「管理这个页面的分组和内容」去加分组和条目。</p>'
            . '<label for="nn">页面名称（最多 6 个字）</label><input id="nn" name="name" maxlength="6" placeholder="例如 软件" required>'
            . '<label for="nl">读屏描述</label><input id="nl" name="label" maxlength="30" placeholder="例如 常用软件下载入口">'
            . '<label for="ns">链接标识（留空自动生成 p2、p3）</label><input id="ns" name="slug" maxlength="20" placeholder="例如 soft">'
            . '<label for="no">排序（留空按默认 100）</label><input id="no" name="sort" type="number">'
            . '<label><input type="checkbox" name="hidden" value="1"> 先隐藏，不显示在页头</label>'
            . '<p><button type="submit">新建页面</button></p></form>';
    } else {
        echo '<p class="hint">已经有 ' . count($pages) . ' 个页面，到上限 ' . DL_PAGE_MAX . ' 个了，要新建先删一个。</p>';
    }
    $cur = null;
    foreach ($pages as $p) if ((int)$p['id'] === $pgId) $cur = $p;
    if ($cur) {
        list($cats, $items) = dl_load($owner, (int)$cur['id']);
        $cname = array();
        foreach ($cats as $c) $cname[(int)$c['id']] = $c['name'];
        $tops = array();
        foreach ($cats as $c) if (!(int)$c['parent'] || !isset($cname[(int)$c['parent']])) $tops[] = $c;
        $kids = array();
        foreach ($cats as $c) if ((int)$c['parent'] && isset($cname[(int)$c['parent']])) $kids[(int)$c['parent']][] = $c;
        $catOpts = function ($sel) use ($tops, $kids) {
            $o = '';
            foreach ($tops as $c) {
                $o .= '<option value="' . (int)$c['id'] . '"' . ((int)$sel === (int)$c['id'] ? ' selected' : '') . '>' . e($c['name']) . '</option>';
                if (isset($kids[(int)$c['id']])) foreach ($kids[(int)$c['id']] as $k) {
                    $o .= '<option value="' . (int)$k['id'] . '"' . ((int)$sel === (int)$k['id'] ? ' selected' : '') . '>' . e($c['name']) . ' / ' . e($k['name']) . '</option>';
                }
            }
            return $o;
        };
        $parentOpts = function ($sel) use ($tops) {
            $o = '<option value="0"' . (!(int)$sel ? ' selected' : '') . '>顶层（不挂上级）</option>';
            foreach ($tops as $c) $o .= '<option value="' . (int)$c['id'] . '"' . ((int)$sel === (int)$c['id'] ? ' selected' : '') . '>' . e($c['name']) . '</option>';
            return $o;
        };
        $autoOpts = function ($sel) {
            $map = array('' => '不自动', 'nvda' => 'NVDA 懒人版', 'tatan' => '天坦读屏', 'jieshuo' => '解说读屏', 'dianming' => '点明安卓');
            $o = '';
            foreach ($map as $k => $v) $o .= '<option value="' . $k . '"' . ($sel === $k ? ' selected' : '') . '>' . $v . '</option>';
            return $o;
        };
        echo '<h2>页面「' . e($cur['name']) . '」的分组</h2><p class="hint">排序数字越小越靠前；上级分组可以挂子分类。</p>';
        if (count($cats)) {
            echo '<table><thead><tr><th>分组</th><th>上级</th><th>排序</th><th>隐藏</th><th>操作</th></tr></thead><tbody>';
            foreach ($cats as $c) {
                echo '<tr><td><form method="post" style="display:inline">' . csrf_field()
                    . '<input type="hidden" name="act" value="dlcat_save"><input type="hidden" name="id" value="' . (int)$c['id'] . '"><input type="hidden" name="page" value="' . (int)$cur['id'] . '">'
                    . '<input name="name" value="' . e($c['name']) . '" maxlength="20" style="width:8em" aria-label="分组名称，原来是' . e($c['name']) . '" required>'
                    . '</td><td><select name="parent" aria-label="上级分组">' . $parentOpts($c['parent']) . '</select></td>'
                    . '<td><input name="sort" type="number" value="' . (int)$c['sort'] . '" style="width:5em" aria-label="分组排序"></td>'
                    . '<td><input type="checkbox" name="hidden" value="1"' . ((int)$c['hidden'] ? ' checked' : '') . ' aria-label="隐藏这个分组"></td>'
                    . '<td><button type="submit" class="ghost">保存</button></form> '
                    . '<form method="post" style="display:inline" onsubmit="return confirm(\'确定删除这个分组？里面的条目会一起删掉。\')">' . csrf_field()
                    . '<input type="hidden" name="act" value="dlcat_del"><input type="hidden" name="id" value="' . (int)$c['id'] . '"><input type="hidden" name="page" value="' . (int)$cur['id'] . '"><button type="submit" class="ghost">删除</button></form></td></tr>';
            }
            echo '</tbody></table>';
        } else {
            echo '<p class="hint">这个页面还没有分组，先新增一个。</p>';
        }
        echo '<form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="dlcat_add"><input type="hidden" name="page" value="' . (int)$cur['id'] . '">'
            . '<label for="cn">新分组名称</label><input id="cn" name="name" maxlength="20" required>'
            . '<label for="cp">上级分组</label><select id="cp" name="parent">' . $parentOpts(0) . '</select>'
            . '<label for="cs">排序</label><input id="cs" name="sort" type="number" value="0">'
            . '<p><button type="submit">新增分组</button></p></form>';

        echo '<h2>页面「' . e($cur['name']) . '」的条目</h2><p class="hint">一条就是页面上的一个格子。选「自动版本」的条目，链接会自动指向官网最新包。</p>';
        if (count($items)) {
            echo '<table><thead><tr><th>名称</th><th>网址</th><th>分组</th><th>自动</th><th>排序</th><th>直下</th><th>隐藏</th><th>操作</th></tr></thead><tbody>';
            foreach ($items as $it) {
                echo '<tr><td><form method="post" style="display:inline">' . csrf_field()
                    . '<input type="hidden" name="act" value="dlitem_save"><input type="hidden" name="id" value="' . (int)$it['id'] . '"><input type="hidden" name="page" value="' . (int)$cur['id'] . '">'
                    . '<input name="name" value="' . e($it['name']) . '" maxlength="20" style="width:9em" aria-label="条目名称" required></td>'
                    . '<td><input name="url" value="' . e($it['url']) . '" maxlength="300" style="width:14em" aria-label="下载网址"></td>'
                    . '<td><select name="cat" aria-label="所属分组">' . $catOpts($it['cat']) . '</select></td>'
                    . '<td><select name="auto" aria-label="自动版本">' . $autoOpts((string)$it['auto']) . '</select></td>'
                    . '<td><input name="sort" type="number" value="' . (int)$it['sort'] . '" style="width:4em" aria-label="条目排序"></td>'
                    . '<td><input type="checkbox" name="direct" value="1"' . ((int)$it['direct'] ? ' checked' : '') . ' aria-label="直接下载"></td>'
                    . '<td><input type="checkbox" name="hidden" value="1"' . ((int)$it['hidden'] ? ' checked' : '') . ' aria-label="隐藏这个条目"></td>'
                    . '<td><button type="submit" class="ghost">保存</button></form> '
                    . '<form method="post" style="display:inline" onsubmit="return confirm(\'确定删除这个条目？\')">' . csrf_field()
                    . '<input type="hidden" name="act" value="dlitem_del"><input type="hidden" name="id" value="' . (int)$it['id'] . '"><input type="hidden" name="page" value="' . (int)$cur['id'] . '"><button type="submit" class="ghost">删除</button></form></td></tr>';
            }
            echo '</tbody></table>';
        } else {
            echo '<p class="hint">这个页面还没有条目，先新增一条。</p>';
        }
        echo '<form class="card" method="post">' . csrf_field() . '<input type="hidden" name="act" value="dlitem_add"><input type="hidden" name="page" value="' . (int)$cur['id'] . '">'
            . '<label for="in">名称</label><input id="in" name="name" maxlength="20" placeholder="例如 NVDA" required>'
            . '<label for="iu">下载网址（选了自动版本可以不填）</label><input id="iu" name="url" maxlength="300">'
            . '<label for="ic">所属分组</label><select id="ic" name="cat">' . $catOpts(0) . '</select>'
            . '<label for="ia">自动版本</label><select id="ia" name="auto">' . $autoOpts('') . '</select>'
            . '<label for="is">排序</label><input id="is" name="sort" type="number" value="0">'
            . '<label><input type="checkbox" name="direct" value="1" checked> 直接下载（不勾就是打开官网）</label>'
            . '<p><button type="submit">添加</button></p></form>';
    }
    return ob_get_clean();
}
