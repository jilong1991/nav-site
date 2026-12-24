<?php
/** 读屏软件下载页（对齐 Worker 版：dl_pages / dl_cats / dl_items + 版本自动探测） */

define('DL_PAGE_MAX', 3);
define('DL_AUTO_AGE', 6 * 3600); /* 缓存 6 小时 */

function dl_ensure() {
    static $done = false;
    if ($done) return;
    q('CREATE TABLE IF NOT EXISTS ' . tp('dl_pages') . ' (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT, owner VARCHAR(20) NOT NULL DEFAULT \'\',
        name VARCHAR(30) NOT NULL DEFAULT \'\', label VARCHAR(60) NOT NULL DEFAULT \'\',
        slug VARCHAR(20) NOT NULL DEFAULT \'\', sort INT NOT NULL DEFAULT 100,
        hidden TINYINT(1) NOT NULL DEFAULT 0, PRIMARY KEY (id), KEY idx_owner (owner)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4', array());
    q('CREATE TABLE IF NOT EXISTS ' . tp('dl_cats') . ' (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT, owner VARCHAR(20) NOT NULL DEFAULT \'\',
        name VARCHAR(50) NOT NULL DEFAULT \'\', sort INT NOT NULL DEFAULT 0,
        hidden TINYINT(1) NOT NULL DEFAULT 0, page INT UNSIGNED NOT NULL DEFAULT 1,
        parent INT UNSIGNED NOT NULL DEFAULT 0, PRIMARY KEY (id), KEY idx_owner (owner, page)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4', array());
    q('CREATE TABLE IF NOT EXISTS ' . tp('dl_items') . ' (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT, owner VARCHAR(20) NOT NULL DEFAULT \'\',
        name VARCHAR(60) NOT NULL DEFAULT \'\', url VARCHAR(300) NOT NULL DEFAULT \'\',
        cat INT UNSIGNED NOT NULL DEFAULT 0, sort INT NOT NULL DEFAULT 0,
        hidden TINYINT(1) NOT NULL DEFAULT 0, auto VARCHAR(20) NOT NULL DEFAULT \'\',
        direct TINYINT(1) NOT NULL DEFAULT 1, page INT UNSIGNED NOT NULL DEFAULT 1,
        PRIMARY KEY (id), KEY idx_owner (owner, page)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4', array());
    $done = true;
}

/* ---------- 默认页面（第一次访问时自动建一张） ---------- */
function dl_pages_of($owner, $uid) {
    dl_ensure();
    static $cache = array();
    if (isset($cache[$owner])) return $cache[$owner];
    $rows = all('SELECT id,owner,name,label,slug,sort,hidden FROM ' . tp('dl_pages') . ' WHERE owner=? ORDER BY sort ASC,id ASC', array($owner));
    if (!$rows) {
        $nm = '下载'; $lb = '读屏软件下载入口'; $hd = 0;
        if ($uid) {
            $nm = setting_of_user($uid, 'dl_name', $nm);
            $lb = setting_of_user($uid, 'dl_label', $lb);
            $hd = (int)setting_of_user($uid, 'dl_hidden', '0');
        }
        q('INSERT INTO ' . tp('dl_pages') . ' (owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?)', array($owner, $nm, $lb, 'download', 100, $hd));
        $pid = (int)val('SELECT LAST_INSERT_ID()', array());
        q('UPDATE ' . tp('dl_cats') . ' SET page=? WHERE owner=?', array($pid, $owner));
        q('UPDATE ' . tp('dl_items') . ' SET page=? WHERE owner=?', array($pid, $owner));
        $rows = all('SELECT id,owner,name,label,slug,sort,hidden FROM ' . tp('dl_pages') . ' WHERE owner=? ORDER BY sort ASC,id ASC', array($owner));
    }
    $cache[$owner] = $rows;
    return $rows;
}

function setting_of_user($uid, $k, $d) {
    $r = one('SELECT v FROM ' . tp('user_settings') . ' WHERE user_id=? AND k=?', array($uid, $k));
    return ($r && trim((string)$r['v']) !== '') ? trim((string)$r['v']) : $d;
}

/* ---------- 初始条目（与 Worker 版一致） ---------- */
function dl_seed_items() {
    return array(
        array('android', '关灯读屏', '1.8.8', 'https://img.jilong.de5.net/file/1797925023965_guandeng-talkback-1.8.8.apk', '', 1, '谷歌 TalkBack 的中文改版，去掉了谷歌账号依赖，装完直接能用'),
        array('android', '屏幕朗读', '0.9.8.9', 'https://img.jilong.de5.net/file/1797925035491_screen-reader-0.9.8.9.apk', '', 1, '轻量版 TalkBack 改版，包小，老机器也能装'),
        array('android', '讯飞心智无障碍助手', '5.9.1', 'https://server-m.pp.cn/download/apk?ch=jrtt_direct_dl&ch_src=wdj_web&productId=2011&custom=0&fr=android&appId=8075209', '', 1, '讯飞语音的安卓读屏，走豌豆荚固定入口，永远指向最新安装包'),
        array('win', 'NVDA 懒人版', '2026.12.21', 'https://gitcode.com/nvdacn/NVDA_Lazy_Edition/releases/download/2026.12.21/NVDA_Lazy_Edition_2026.12.21.zip', 'nvda', 1, 'NVDA 中文站做的免配置版，装完就能用，自带中文语音和常用插件'),
        array('win', '争渡读屏', '官方最新版', 'https://www.zd.hk/download-down-type-zdsr.htm', '', 1, '免费公益授权可直接用，在线授权和加密狗授权需要付费'),
        array('win', '保益电脑读屏', '12.30', 'http://down.bjbyhd.com/BoyPcReader/boyPcReaderSetup_v12.30.exe', '', 1, '保益互动出品，需要保益账号或授权才能长期使用'),
        array('win', '阳光读屏', '官方下载站', 'http://www.mwyg123.com/', '', 0, '中国盲文出版社出品，官方指定的下载站是 mwyg123.com，标准版给个人免费；那个站偶尔打不开，过会儿再点'),
        array('android', '天坦读屏', '8.8.0', 'https://soundback-apps.oss-cn-shanghai.aliyuncs.com/comandroidtback/apk/%E5%A4%A9%E5%9D%A6%E8%AF%BB%E5%B1%8F-tatans-8.8.0.apk', 'tatan', 1, '免费，国内用户最多的安卓读屏之一，装完按语音提示激活'),
        array('android', '解说读屏', '20261008 稳定版', 'http://cdn.nirenr.com/release/jieshuo-20261008.apk', 'jieshuo', 1, '这是标准版，另有解说 Max 大包版，官网可以选'),
        array('android', '保益悦听', 'V12', 'http://down.bjbyhd.com/download/%E4%BF%9D%E7%9B%8A%E6%82%A6%E5%90%ACV12%E6%89%8B%E6%9C%BA%E8%AF%BB%E5%B1%8F.zip', '', 1, '保益安卓读屏，给的是压缩包，下载后先解压再安装'),
        array('android', '点明安卓', '15.12.11', 'http://dmbsc.dmrjkj.cn/%E5%BA%94%E7%94%A8%E6%8E%A8%E8%8D%90/%E7%82%B9%E6%98%8E%E6%96%B0%E5%BA%94%E7%94%A8/%E7%82%B9%E6%98%8E%E5%AE%89%E5%8D%9320261211.apk', 'dianming', 1, '官网直接给安装包；另有公益版压缩包约 576 兆，去官网下载页选'),
    );
}

function dl_seed($owner, $pageId) {
    q('INSERT INTO ' . tp('dl_cats') . ' (owner,name,sort,hidden,page,parent) VALUES(?,?,?,0,?,0)', array($owner, '安卓版', 10, $pageId));
    $idAnd = (int)val('SELECT LAST_INSERT_ID()', array());
    q('INSERT INTO ' . tp('dl_cats') . ' (owner,name,sort,hidden,page,parent) VALUES(?,?,?,0,?,0)', array($owner, 'Windows 版', 20, $pageId));
    $idWin = (int)val('SELECT LAST_INSERT_ID()', array());
    $items = dl_seed_items();
    $n = count($items);
    foreach ($items as $it) {
        $cat = $it[0] === 'win' ? $idWin : $idAnd;
        q('INSERT INTO ' . tp('dl_items') . ' (owner,name,url,cat,sort,hidden,auto,direct,page) VALUES(?,?,?,?,?,0,?,?,?)',
            array($owner, $it[1], $it[3], $cat, $n, $it[4], $it[5], $pageId));
        $n--;
    }
}

/* ---------- 取某页的分组和条目 ---------- */
function dl_load($owner, $pageId) {
    dl_ensure();
    $cats = all('SELECT id,name,sort,hidden,parent FROM ' . tp('dl_cats') . ' WHERE owner=? AND page=? ORDER BY sort ASC,id ASC', array($owner, $pageId));
    $items = all('SELECT id,name,url,cat,sort,hidden,auto,direct FROM ' . tp('dl_items') . ' WHERE owner=? AND page=? ORDER BY sort ASC,id ASC', array($owner, $pageId));
    if (!(int)val('SELECT count(*) FROM ' . tp('dl_items') . ' WHERE owner=?', array($owner))) {
        dl_seed($owner, $pageId);
        $cats = all('SELECT id,name,sort,hidden,parent FROM ' . tp('dl_cats') . ' WHERE owner=? AND page=? ORDER BY sort ASC,id ASC', array($owner, $pageId));
        $items = all('SELECT id,name,url,cat,sort,hidden,auto,direct FROM ' . tp('dl_items') . ' WHERE owner=? AND page=? ORDER BY sort ASC,id ASC', array($owner, $pageId));
    } elseif (!$cats && $items) {
        q('UPDATE ' . tp('dl_cats') . ' SET page=? WHERE owner=?', array($pageId, $owner));
        q('UPDATE ' . tp('dl_items') . ' SET page=? WHERE owner=?', array($pageId, $owner));
        $cats = all('SELECT id,name,sort,hidden,parent FROM ' . tp('dl_cats') . ' WHERE owner=? AND page=? ORDER BY sort ASC,id ASC', array($owner, $pageId));
    }
    return array($cats, $items);
}

/* ---------- 版本自动探测 ---------- */
function dl_http($url, $referer) {
    if (!function_exists('curl_init')) return '';
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_MAXREDIRS, 3);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 6);
    curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
    if ($referer !== '') curl_setopt($ch, CURLOPT_REFERER, $referer);
    $t = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($t === false || $code >= 400) return '';
    return (string)$t;
}

function dl_probe_all() {
    $out = array('at' => time());
    $t = dl_http('https://nvdacn.com/index.php/archives/894/', '');
    if ($t !== '' && preg_match('~NVDA_Lazy_Edition_(\d{4}\.\d{2}\.\d{2})~', $t, $m)) {
        $out['nvda'] = array('ver' => $m[1], 'url' => 'https://gitcode.com/nvdacn/NVDA_Lazy_Edition/releases/download/' . $m[1] . '/NVDA_Lazy_Edition_' . $m[1] . '.zip');
    }
    $t = dl_http('https://www.tatans.cn/app/soundback.json', 'https://www.tatans.cn/');
    if ($t !== '') {
        $d = json_decode($t, true);
        if (is_array($d) && !empty($d['downUrl'])) {
            $out['tatan'] = array('ver' => isset($d['verName']) ? (string)$d['verName'] : '', 'url' => (string)$d['downUrl']);
        }
    }
    $t = dl_http('https://www.jieshuo.ltd/', '');
    if ($t !== '' && preg_match_all('~jieshuo-(\d{8})\.apk~', $t, $m2)) {
        $ds = $m2[1]; sort($ds);
        $d = end($ds);
        if ($d) $out['jieshuo'] = array('ver' => substr($d, 0, 4) . '-' . substr($d, 4, 2) . '-' . substr($d, 6) . ' 稳定版', 'url' => 'http://cdn.nirenr.com/release/jieshuo-' . $d . '.apk');
    }
    $t = dl_http('http://www.dmrjkj.com/software_update_log.do?baseId=1&id=0', '');
    if ($t !== '' && preg_match('~点明安卓(\d{8})\.apk~', $t, $m3)) {
        $d = $m3[1];
        $out['dianming'] = array('ver' => $d, 'url' => 'http://dmbsc.dmrjkj.cn/' . implode('/', array_map('rawurlencode', array('应用推荐', '点明新应用', '点明安卓' . $d . '.apk'))));
    }
    return $out;
}

function dl_auto($forceRefresh) {
    static $memo = null;
    if ($memo !== null && !$forceRefresh) return $memo;
    $raw = setting('dl_auto', '');
    $d = ($raw !== '' && $raw[0] === '{') ? json_decode($raw, true) : null;
    if (!is_array($d)) $d = array();
    $at = isset($d['at']) ? (int)$d['at'] : 0;
    if ($forceRefresh || (time() - $at) > DL_AUTO_AGE) {
        $fresh = dl_probe_all();
        /* 探测失败的项沿用旧值 */
        foreach (array('nvda', 'tatan', 'jieshuo', 'dianming') as $k) {
            if (empty($fresh[$k]) && !empty($d[$k])) $fresh[$k] = $d[$k];
        }
        $fresh['at'] = time();
        setting_set('dl_auto', json_encode($fresh, JSON_UNESCAPED_UNICODE));
        $d = $fresh;
    }
    $memo = $d;
    return $d;
}

/* ---------- 渲染 ---------- */
function dl_tile($it) {
    $label = $it['direct'] ? '下载 ' . $it['name'] : '打开 ' . $it['name'] . ' 官网';
    $tgt = $it['direct'] ? '' : ' target="_blank"';
    return '<li><a href="' . e($it['url']) . '" data-nav="x" data-n="' . e($it['name']) . '" aria-label="' . e($label) . '" rel="noreferrer"' . $tgt . '><span>' . e($it['name']) . '</span></a></li>';
}

function dl_search_script() {
    return '<script>(function(){'
        . 'var q=document.getElementById("dlq");if(!q)return;var res=document.getElementById("dlres");'
        . 'var secs=Array.prototype.slice.call(document.querySelectorAll("section.cat"));'
        . 'function norm(t){return String(t||"").toLowerCase().replace(/\s+/g,"");}'
        . 'function nameOf(li){var a=li.querySelector("a");return norm(a?(a.getAttribute("data-n")||a.textContent):li.textContent);}'
        . 'function titleOf(sec){var h=sec.querySelector("h2,h3");return norm(h?h.textContent:"");}'
        . 'function secOf(id){for(var i=0;i<secs.length;i++){if(secs[i].getAttribute("data-id")===String(id))return secs[i];}return null;}'
        . 'function run(){var kw=norm(q.value.replace(/^\\s+|\\s+$/g,""));'
        . 'if(!kw){secs.forEach(function(s){s.style.display="";Array.prototype.forEach.call(s.querySelectorAll("li"),function(li){li.style.display="";});});res.textContent="";return;}'
        . 'var tm={},hit={};secs.forEach(function(s){tm[s.getAttribute("data-id")]=titleOf(s).indexOf(kw)>=0;});'
        . 'secs.forEach(function(s){var p=s.getAttribute("data-p");if(p&&p!=="0"&&tm[p])tm[s.getAttribute("data-id")]=true;});'
        . 'secs.forEach(function(s){var lis=Array.prototype.slice.call(s.querySelectorAll("li"));var id=s.getAttribute("data-id");var h=0;'
        . 'lis.forEach(function(li){var ok=tm[id]||nameOf(li).indexOf(kw)>=0;li.style.display=ok?"":"none";if(ok)h++;});'
        . 'hit[id]=h;s.style.display=(h>0||(lis.length===0&&tm[id]))?"":"none";});'
        . 'secs.forEach(function(s){if(s.style.display==="none")return;var p=s.getAttribute("data-p");if(!p||p==="0")return;var ps=secOf(p);if(ps)ps.style.display="";});'
        . 'var total=0,groups=0;secs.forEach(function(s){var id=s.getAttribute("data-id");if(hit[id]>0){total+=hit[id];groups++;}});'
        . 'res.textContent=total?("找到 "+total+" 个软件，分布在 "+groups+" 个分组"):"没有找到，换个词试试，或者点清空看全部。";}'
        . 'q.addEventListener("input",run);if(q.form)q.form.addEventListener("submit",function(e){e.preventDefault();run();});'
        . 'var g=document.getElementById("dlgo");if(g)g.addEventListener("click",function(e){e.preventDefault();run();q.focus();});'
        . 'var c=document.getElementById("dlclr");if(c)c.addEventListener("click",function(){q.value="";run();q.focus();});'
        . '})();</script>';
}

function dl_render($owner, $pageSlug, $showAll) {
    $pages = dl_pages_of($owner, 0);
    $page = null;
    foreach ($pages as $p) { if ((string)$p['slug'] === (string)$pageSlug) { $page = $p; break; } }
    if (!$page && $showAll) $page = $pages[0];
    if (!$page) return null;
    list($cats, $items) = dl_load($owner, (int)$page['id']);
    $auto = dl_auto(false);
    $byCat = array();
    foreach ($items as $it) {
        if ((int)$it['hidden']) continue;
        $url = isset($auto[$it['auto']]['url']) && $auto[$it['auto']]['url'] !== '' ? $auto[$it['auto']]['url'] : $it['url'];
        $byCat[(int)$it['cat']][] = array('name' => $it['name'], 'url' => $url, 'direct' => (int)$it['direct']);
    }
    $catIds = array();
    foreach ($cats as $c) $catIds[(int)$c['id']] = $c;
    $kids = array();
    foreach ($cats as $c) {
        $p = (int)$c['parent'];
        if ($p && isset($catIds[$p])) $kids[$p][] = $c;
    }
    $sec = '';
    foreach ($cats as $c) {
        if ((int)$c['hidden']) continue;
        if ((int)$c['parent'] && isset($catIds[(int)$c['parent']])) continue;
        $sec .= dl_cat_sec($c, 0, $byCat, $kids);
    }
    $heading = '<h1 class="ptitle">' . e($page['name']) . '</h1>';
    if ((string)$page['slug'] === 'download') $heading .= '<p class="plead">我们不生产读屏软件，我们只是读屏软件的搬运工。</p>';
    $search = count($cats) ? '<form class="searchbar" role="search" onsubmit="return false">'
        . '<input id="dlq" type="search" autocomplete="off" placeholder="搜软件名，例如 输入法、7-Zip" aria-label="搜索本页软件名称，输入后自动筛选">'
        . '<button type="submit" id="dlgo" aria-label="开始搜索">搜</button>'
        . '<button type="button" id="dlclr" class="ghost" aria-label="清空搜索，显示全部软件">清空</button></form>'
        . '<p id="dlres" class="hint" aria-live="polite"></p>' : '';
    $body = $heading . $search . ($sec !== '' ? $sec : '<p class="hint">这个页面还没有内容，去后台的页面管理里加分组和条目。</p>')
        . (count($cats) ? dl_search_script() : '');
    return array('page' => $page, 'body' => $body);
}

function dl_cat_sec($c, $level, $byCat, $kids) {
    $id = (int)$c['id'];
    $h = $level === 0 ? '<h2 data-nav="z">' . e($c['name']) . '</h2>' : '<h3 data-nav="z">' . e($c['name']) . '</h3>';
    $tiles = '';
    if (isset($byCat[$id])) foreach ($byCat[$id] as $it) $tiles .= dl_tile($it);
    $out = '<section class="cat' . ($level ? ' sub' : '') . '" data-id="' . $id . '" data-p="' . (int)$c['parent'] . '">'
        . $h . '<ul class="list">' . $tiles . '</ul></section>';
    if ($level) return $out;
    if (isset($kids[$id])) foreach ($kids[$id] as $k) {
        if ((int)$k['hidden']) continue;
        $out .= dl_cat_sec($k, 1, $byCat, $kids);
    }
    return $out;
}

/** 页头按钮：公开下载页（隐藏的不显示） */
function dl_links() {
    static $links = null;
    if ($links !== null) return $links;
    $links = array();
    foreach (dl_pages_of('admin', 0) as $p) {
        if ((int)$p['hidden']) continue;
        $links[] = array('name' => $p['name'], 'label' => $p['label'], 'href' => '/' . rawurlencode($p['slug']));
    }
    return $links;
}

/**
 * 用备份里的 dl_pages / dl_cats / dl_items 整体恢复下载页（id 原样保留，条目与分组才对得上）
 * 传了 $pdo/$prefix 就在安装阶段直接写，不传就走当前站点连接。
 * 返回恢复的条目数；备份里没有这几块（旧快照）就返回 0，不动现有数据。
 */
function dl_restore($d, $pdo = null, $prefix = null) {
    if (!is_array($d) || empty($d['dl_pages']) || !is_array($d['dl_pages'])) return 0;
    if ($pdo === null || $prefix === null) {
        $pdo = db();
        $c = nav_cfg();
        $prefix = $c['prefix'];
    }
    $tP = $prefix . 'dl_pages'; $tC = $prefix . 'dl_cats'; $tI = $prefix . 'dl_items';
    if ($pdo === null) return 0;
    $pdo->exec('DELETE FROM ' . $tI);
    $pdo->exec('DELETE FROM ' . $tC);
    $pdo->exec('DELETE FROM ' . $tP);
    $ins = $pdo->prepare('INSERT INTO ' . $tP . ' (id,owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?,?)');
    foreach ($d['dl_pages'] as $p) {
        $ins->execute(array((int)$p['id'], (string)$p['owner'], mb_substr((string)$p['name'], 0, 30, 'UTF-8'),
            mb_substr((string)(isset($p['label']) ? $p['label'] : ''), 0, 60, 'UTF-8'),
            mb_substr((string)$p['slug'], 0, 20, 'UTF-8'),
            isset($p['sort']) ? (int)$p['sort'] : 100, isset($p['hidden']) ? (int)$p['hidden'] : 0));
    }
    $ins = $pdo->prepare('INSERT INTO ' . $tC . ' (id,owner,name,sort,hidden,page,parent) VALUES(?,?,?,?,?,?,?)');
    $cs = isset($d['dl_cats']) && is_array($d['dl_cats']) ? $d['dl_cats'] : array();
    foreach ($cs as $c) {
        $ins->execute(array((int)$c['id'], (string)$c['owner'], mb_substr((string)$c['name'], 0, 50, 'UTF-8'),
            isset($c['sort']) ? (int)$c['sort'] : 0, isset($c['hidden']) ? (int)$c['hidden'] : 0,
            isset($c['page']) ? (int)$c['page'] : 1, isset($c['parent']) ? (int)$c['parent'] : 0));
    }
    $is = isset($d['dl_items']) && is_array($d['dl_items']) ? $d['dl_items'] : array();
    $ins = $pdo->prepare('INSERT INTO ' . $tI . ' (id,owner,name,url,cat,sort,hidden,`auto`,direct,page) VALUES(?,?,?,?,?,?,?,?,?,?)');
    $n = 0;
    foreach ($is as $it) {
        $ins->execute(array((int)$it['id'], (string)$it['owner'], mb_substr((string)$it['name'], 0, 60, 'UTF-8'),
            mb_substr((string)(isset($it['url']) ? $it['url'] : ''), 0, 300, 'UTF-8'),
            isset($it['cat']) ? (int)$it['cat'] : 0, isset($it['sort']) ? (int)$it['sort'] : 0,
            isset($it['hidden']) ? (int)$it['hidden'] : 0,
            mb_substr((string)(isset($it['auto']) ? $it['auto'] : ''), 0, 20, 'UTF-8'),
            isset($it['direct']) ? (int)$it['direct'] : 1, isset($it['page']) ? (int)$it['page'] : 1));
        $n++;
    }
    return $n;
}
