<?php
/** 页面骨架与渲染（样式与 Worker 版保持一致） */

require_once NAV_ROOT . '/lib/dl.php';
/** 页脚图标（与 Worker 版同一套 FontAwesome 路径） */
function nav_icons() {
    static $ic = null;
    if ($ic !== null) return $ic;
    $ic = array(
        'mail' => '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z"/></svg>',
        'wechat' => '<svg viewBox="0 0 576 512" aria-hidden="true"><path d="M385.2 167.6c6.4 0 12.6.3 18.8 1.1C387.4 90.3 303.3 32 207.7 32 100.5 32 13 104.8 13 197.4c0 53.4 29.3 97.5 77.9 131.6l-19.3 58.6 68-34.1c24.4 4.8 43.8 9.7 68.2 9.7 6.2 0 12.1-.3 18.3-.8-4-12.9-6.2-26.6-6.2-40.8-.1-84.9 72.9-154 165.3-154zm-104.5-52.9c14.5 0 24.2 9.7 24.2 24.4 0 14.5-9.7 24.2-24.2 24.2-14.8 0-29.3-9.7-29.3-24.2.1-14.7 14.6-24.4 29.3-24.4zm-136.4 48.6c-14.5 0-29.3-9.7-29.3-24.2 0-14.8 14.8-24.4 29.3-24.4 14.8 0 24.4 9.7 24.4 24.4 0 14.6-9.6 24.2-24.4 24.2zM563 319.4c0-77.9-77.9-141.3-165.4-141.3-92.7 0-165.4 63.4-165.4 141.3S305 460.7 397.6 460.7c19.3 0 38.9-5.1 58.6-9.9l53.4 29.3-14.8-48.6C534 402.1 563 363.2 563 319.4zm-219.1-24.5c-9.7 0-19.3-9.7-19.3-19.6 0-9.7 9.7-19.3 19.3-19.3 14.8 0 24.4 9.7 24.4 19.3 0 10-9.7 19.6-24.4 19.6zm107.1 0c-9.7 0-19.3-9.7-19.3-19.6 0-9.7 9.7-19.3 19.3-19.3 14.5 0 24.4 9.7 24.4 19.3.1 10-9.9 19.6-24.4 19.6z"/></svg>',
        'qq' => '<svg viewBox="0 0 448 512" aria-hidden="true"><path d="M433.754 420.445c-11.526 1.393-44.86-52.741-44.86-52.741 0 31.345-16.136 72.247-51.051 101.786 16.842 5.192 54.843 19.167 45.803 34.421-7.316 12.343-125.51 7.881-159.632 4.037-34.122 3.844-152.316 8.306-159.632-4.037-9.045-15.25 28.918-29.214 45.783-34.415-34.92-29.539-51.059-70.445-51.059-101.792 0 0-33.334 54.134-44.859 52.741-5.37-.65-12.424-29.644 9.347-99.704 10.261-33.024 21.995-60.478 40.144-105.779C60.683 98.063 108.982.006 224 0c113.737.006 163.156 96.133 160.264 214.963 18.118 45.223 29.912 72.85 40.144 105.778 21.768 70.06 14.716 99.053 9.346 99.704z"/></svg>',
        'github' => '<svg viewBox="0 0 496 512" aria-hidden="true"><path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48-33.6 69-27 13.7 34.6 5.2 61.4 2.6 67.9 16.1 17.6 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8z"/></svg>',
        'douyin' => '<svg viewBox="0 0 448 512" aria-hidden="true"><path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z"/></svg>',
    );
    return $ic;
}

/** 内置诗句（设置里没写随机诗句时用它） */
function nav_quotes_default() {
    return array(
        '花有重开日，人无再少年',
        '山重水复疑无路，柳暗花明又一村',
        '长风破浪会有时，直挂云帆济沧海',
        '沉舟侧畔千帆过，病树前头万木春',
        '莫听穿林打叶声，何妨吟啸且徐行',
        '此心安处是吾乡',
        '竹杖芒鞋轻胜马，谁怕',
        '春有百花秋有月，夏有凉风冬有雪',
        '人生天地间，忽如远行客',
        '海内存知己，天涯若比邻',
        '但行好事，莫问前程',
        '日拱一卒，功不唐捐',
        '不积跬步，无以至千里',
        '纸上得来终觉浅，绝知此事要躬行',
        '岁月不居，时节如流',
        '心之所向，素履以往',
        '万物皆有裂痕，那是光照进来的地方',
        '心里有光，脚下有路',
        '生活明朗，万物可爱',
        '星光不问赶路人，时光不负有心人',
        '慢一点没关系，别停就好',
        '今天也要好好吃饭',
        '风物长宜放眼量',
        '一蓑烟雨任平生',
    );
}

/** 把纯文字页脚里的网址变成链接（先转义，再识别网址，避免注入） */
function nav_textlink($s) {
    $t = e((string)$s);
    return preg_replace('~https?://[^\s<>"\']+~', '<a href="$0" target="_blank" rel="noopener">$0</a>', $t);
}

function ui() {
    $u = array(
        'site_name' => setting('site_name', '龙龙视障导航'),
        'icp' => setting('icp', ''),
        'copyright' => setting('copyright', '© 2006 - {year} 龙龙 版权所有'),
        'footer' => setting('footer_html', ''),
        'mail' => setting('mail_url', 'jilong1991@qq.com'),
        'wx' => setting('wechat_url', 'https://jilong.de5.net/img/wechat-qr.png'),
        'qq' => setting('qq_num', '81993567'),
        'dy' => setting('douyin_url', 'https://www.douyin.com/user/MS4wLjABAAAA6enmuEf7d81WgvbbRw5DT2wds3AHFWU7YHB4EtudD68'),
        'dyt' => setting('douyin_text', '视障龙龙'),
        'gh' => setting('github_url', 'https://github.com/jilong1991'),
        'contact' => setting('contact_line', '联系 QQ、微信：81993567'),
        'quotes' => setting('quotes', ''),
        'title_c' => setting('title_c', '#7fd1a8'),
        'btn_c' => setting('btn_c', '#ffd166'),
        'h2align' => setting('h2_align', 'left'),
        'iszm' => (int)setting('ui_iszm', 14),
        'iszd' => (int)setting('ui_iszd', 17),
        'carda' => (int)setting('ui_carda', 100),
        'bgh' => setting('ui_bgh', ''),
        'bgv' => setting('ui_bgv', ''),
        'bghl' => setting('ui_bghl', ''),
        'bgvl' => setting('ui_bgvl', ''),
        'bgon' => (int)setting('ui_bgon', 0),
        'bgop' => (int)setting('ui_bgop', 40),
        'wrapmax' => (int)setting('ui_wrapmax', 1340),
        'cm' => (int)setting('ui_cm', 4),
        'cd' => (int)setting('ui_cd', 5),
        'badge_dark' => setting('ui_badge_dark', ''),
        'badge_light' => setting('ui_badge_light', ''),
        'reg_open' => (int)setting('reg_open', 1),
    );
    /* 登录用户自己的网站设置覆盖全站（与 Worker 版 siteFor/uiOf 同义） */
    $wnav = isset($GLOBALS['nav_view_uid']) ? (int)$GLOBALS['nav_view_uid'] : 0;
    if (!$wnav) { $me_u = me(); if ($me_u) $wnav = (int)$me_u['id']; }
    if ($wnav) {
        $us = array();
        foreach (all('SELECT k,v FROM ' . tp('user_settings') . ' WHERE user_id=?', array($wnav)) as $r) $us[$r['k']] = $r['v'];
        $map = array(
            'site_name' => 'site_name', 'mail_url' => 'mail', 'wechat_url' => 'wx', 'qq_num' => 'qq',
            'douyin_url' => 'dy', 'douyin_text' => 'dyt', 'github_url' => 'gh', 'contact_line' => 'contact',
            'copyright' => 'copyright', 'footer_html' => 'footer', 'quotes' => 'quotes',
            'ui_title_c' => 'title_c', 'ui_btn_c' => 'btn_c', 'ui_h2a' => 'h2align',
            'ui_bgh' => 'bgh', 'ui_bgv' => 'bgv', 'ui_bghl' => 'bghl', 'ui_bgvl' => 'bgvl',
            'ui_badge_dark' => 'badge_dark', 'ui_badge_light' => 'badge_light',
        );
        foreach ($map as $k => $to) if (isset($us[$k]) && $us[$k] !== '') $u[$to] = $us[$k];
        foreach (array('ui_iszm' => 'iszm', 'ui_iszd' => 'iszd', 'ui_carda' => 'carda', 'ui_bgon' => 'bgon',
                       'ui_bgop' => 'bgop', 'ui_cm' => 'cm', 'ui_cd' => 'cd', 'ui_wrapmax' => 'wrapmax') as $k => $to)
            if (isset($us[$k]) && is_numeric($us[$k])) $u[$to] = (int)$us[$k];
    }
    return $u;
}

/** 只内联变量与背景，样式表走 /site.css 长缓存 */
function head_css() {
    $u = ui();
    $a = max(0, min(100, (int)$u['carda'])) / 100;
    $extra = ':root{--title-c:' . e($u['title_c']) . ';--btn-c:' . e($u['btn_c'])
        . ';--item-size-m:' . (int)$u['iszm'] . 'px;--item-size-d:' . (int)$u['iszd'] . 'px;'
        . '--h2-align:' . e($u['h2align'] === 'center' ? 'center' : 'left') . ';'
        . '--cm:' . max(1, (int)$u['cm']) . ';--cd:' . max(1, (int)$u['cd']) . ';'
        . '--wrapmax:' . max(900, (int)$u['wrapmax']) . 'px;--base-font:' . (int)$u['iszd'] . 'px;'
        . '--card:rgba(29,29,29,' . $a . ');}';
    if ($a < 1) $extra .= 'body.light{--card:rgba(255,255,255,' . $a . ');}';
    $darkh = $u['bgh'] !== '' ? $u['bgh'] : $u['bgv'];
    $darkv = $u['bgv'] !== '' ? $u['bgv'] : $u['bgh'];
    $lighth = $u['bghl'] !== '' ? $u['bghl'] : $u['bgvl'];
    $lightv = $u['bgvl'] !== '' ? $u['bgvl'] : $u['bghl'];
    if ($darkh !== '') {
        $extra .= 'body{background-image:linear-gradient(rgba(0,0,0,0.25),rgba(0,0,0,0.25)),url("' . e($darkh) . '");background-size:cover;background-position:center center;background-attachment:fixed;background-repeat:no-repeat;}';
        $extra .= '@media (max-aspect-ratio:3/4){body{background-image:linear-gradient(rgba(0,0,0,0.25),rgba(0,0,0,0.25)),url("' . e($darkv) . '");}}';
    }
    if ($lighth !== '') {
        $extra .= 'body.light{background-image:url("' . e($lighth) . '");background-size:cover;background-position:center center;background-attachment:fixed;background-repeat:no-repeat;background-color:var(--bg);}';
        $extra .= '@media (max-width:767px){body.light{background-image:url("' . e($lightv) . '");}}';
    }
    /* 有背景图时，页头与搜索栏只留 8% 托底 + 毛玻璃，避免整块实色挡住背景（与 Worker 版一致） */
    if ($darkh !== '' || $lighth !== '') {
        $extra .= 'header{background:rgba(18,18,18,0.08);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}';
        $extra .= '.searchbar input,.searchbar select{background:rgba(18,18,18,0.08)}';
        $extra .= 'body.light header{background:rgba(255,255,255,0.08)}';
        $extra .= 'body.light .searchbar input,body.light .searchbar select{background:rgba(255,255,255,0.08)}';
    }
    if ($u['bgon']) {
        $o = max(0, min(100, (int)$u['bgop'])) / 100;
        $extra .= 'body::before{content:"";position:fixed;inset:0;background:rgba(0,0,0,' . $o . ');pointer-events:none;}';
        $extra .= 'body.light::before{background:rgba(255,255,255,' . $o . ');}';
    }
    $ver = @filemtime(NAV_ROOT . '/assets/site.css');
    return '<link rel="stylesheet" href="/assets/site.css?v=' . $ver . '"><style>' . $extra . '</style>';
}

function page_head($title, $extra_head, $hdrTitle = null) {
    if (!headers_sent()) { header('Cache-Control: no-cache, no-store, must-revalidate'); header('Pragma: no-cache'); }
    $u = ui();
    $user = me();
    $hdr = array();
    $menu = array();
    foreach (dl_links() as $d) {
        $hdr[] = '<a href="' . e($d['href']) . '" aria-label="' . e($d['label'] !== '' ? $d['label'] : $d['name']) . '">' . e($d['name']) . '</a>';
    }
    if ($user) {
        $menu[] = '<a href="/me">我的站点</a>';
        $menu[] = '<a href="/settings">设置</a>';
        if (is_admin()) $menu[] = '<a href="/admin">后台</a>';
        $menu[] = '<form class="hdrlogout" method="post" action="/logout">' . csrf_field()
            . '<button type="submit" class="ghost">退出</button></form>';
        $hdr[] = '<details class="hdr-menu"><summary aria-label="打开菜单">菜单</summary>'
            . '<div class="hdr-menu-panel" role="menu" aria-label="账号菜单">' . implode('', $menu) . '</div></details>';
    } else {
        $hdr[] = '<a href="/login">登录</a>';
    }
    $hdr[] = '<button type="button" id="themeBtn" class="ghost" aria-label="当前是暗色模式，按下切换到浅色模式">暗</button>';
    $nav = '<div class="hdrnav">' . implode('', $hdr) . '</div>';
    echo '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . e($title) . '</title>' . head_css() . (string)$extra_head . '</head><body>'
        . '<header><div class="hdtop"><h1 class="hdtitle"><a href="/">'
        . '<img class="site-badge badge-dark" src="' . e($u['badge_dark'] !== '' ? $u['badge_dark'] : '/assets/img/badge-dark.png') . '" alt="" aria-hidden="true">'
        . '<img class="site-badge badge-light" src="' . e($u['badge_light'] !== '' ? $u['badge_light'] : '/assets/img/badge-light.png') . '" alt="" aria-hidden="true">'
        . e($hdrTitle === null ? $u['site_name'] : $hdrTitle) . '</a></h1>' . $nav . '</div></header>'
        . '<div class="wrap">';
}

function page_foot() {
    $u = ui();
    $ic = nav_icons();
    $mailHref = $u['mail'] !== '' ? (preg_match('~^mailto:~i', $u['mail']) ? $u['mail'] : 'mailto:' . $u['mail']) : '';
    $qqHref = $u['qq'] !== '' ? 'https://wpa.qq.com/msgrd?v=3&uin=' . rawurlencode((string)$u['qq']) . '&site=qq&menu=yes' : '';
    $soc = '';
    if ($mailHref !== '') $soc .= '<a href="' . e($mailHref) . '" target="_blank" rel="noopener"><span class="sr-only">邮件</span>' . $ic['mail'] . '</a>';
    if ($u['wx'] !== '') $soc .= '<a href="' . e($u['wx']) . '" target="_blank" rel="noopener"><span class="sr-only">微信</span>' . $ic['wechat'] . '</a>';
    if ($qqHref !== '') $soc .= '<a href="' . e($qqHref) . '" target="_blank" rel="noopener"><span class="sr-only">QQ</span>' . $ic['qq'] . '</a>';
    if ($u['dy'] !== '') $soc .= '<a href="' . e($u['dy']) . '" target="_blank" rel="noopener"><span class="sr-only">抖音：' . e($u['dyt'] !== '' ? $u['dyt'] : '抖音') . '</span>' . $ic['douyin'] . '</a>';
    if ($u['gh'] !== '') $soc .= '<a href="' . e($u['gh']) . '" target="_blank" rel="noopener"><span class="sr-only">GitHub</span>' . $ic['github'] . '</a>';
    /* 随机诗句：设置里每行一句；没设置就用内置的 */
    $ql = array();
    foreach (preg_split('~\r\n|\r|\n~', (string)$u['quotes']) as $x) {
        $x = trim($x);
        if ($x !== '') $ql[] = $x;
    }
    if (!count($ql)) $ql = nav_quotes_default();
    $qp = count($ql) ? $ql[mt_rand(0, count($ql) - 1)] : '';
    $cr = str_replace('{year}', date('Y'), (string)$u['copyright']);
    echo '</div><footer class="site">';
    if ($soc !== '') echo '<div class="social-container">' . $soc . '</div>';
    if ($u['contact'] !== '') echo '<p class="contact-line">' . e($u['contact']) . '</p>';
    if ($qp !== '') echo '<p class="footer-quote"><span class="q">' . e($qp) . '</span></p>';
    if ($cr !== '') echo '<p class="footer-info">' . e($cr) . '</p>';
    if ($u['footer'] !== '') echo '<div class="footer-custom">' . nav_textlink($u['footer']) . '</div>';
    if ($u['icp'] !== '') echo '<p class="footer-icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">' . e($u['icp']) . '</a></p>';
    echo '</footer><div id="live" aria-live="polite"></div>';
    echo '<script>(function(){var b=document.getElementById("themeBtn");if(!b)return;'
        . 'var body=document.body;try{if(localStorage.getItem("navTheme")==="light"){body.classList.add("light");}}catch(e){}'
        . 'function sync(){var light=body.classList.contains("light");b.textContent=light?"明":"暗";'
        . 'b.setAttribute("aria-label",light?"当前是浅色模式，按下切换到深色模式":"当前是暗色模式，按下切换到浅色模式");}'
        . 'sync();b.addEventListener("click",function(){body.classList.toggle("light");sync();'
        . 'try{localStorage.setItem("navTheme",body.classList.contains("light")?"light":"dark");}catch(e){}});'
        . '})();'
        . 'document.addEventListener("click",function(e){var m=document.querySelector(".hdr-menu");'
        . 'if(!m||!m.open)return;if(!m.contains(e.target))m.open=false;},true);</script>';
    echo '</body></html>';
}

/* ---------- 卡片与分组 ---------- */

function card_list($sites) {
    $out = '<ul class="list">';
    foreach ($sites as $s) {
        $url = ok_url($s['url']);
        if ($url === '') continue;
        $out .= '<li><a href="' . e($url) . '" target="_blank" rel="noopener" data-nav="x" data-sid="' . (int)$s['id'] . '"><span>' . e($s['name']) . '</span></a></li>';
    }
    $out .= '</ul>';
    return $out;
}

function render_groups($grouped) {
    $out = '';
    foreach ($grouped as $cat => $list) {
        if ($cat === '') continue;
        if (!count($list)) continue;
        $out .= '<section class="cat"><h2 data-nav="z">' . e($cat) . '</h2>' . card_list($list) . '</section>';
    }
    return $out;
}

function marq_script() {
    return '<script>function initMarq(){var L=document.querySelectorAll("ul.list li a");for(var i=0;i<L.length;i++){var a=L[i],sp=a.querySelector("span");if(!sp)continue;a.classList.remove("marq");var over=sp.scrollWidth-(a.clientWidth-4);if(over>4){var half=Math.round((over+12)/2);a.style.setProperty("--half",half+"px");a.style.setProperty("--dur",Math.max(5,Math.round(half/25))+"s");a.classList.add("marq");}}}initMarq();window.addEventListener("load",initMarq);window.addEventListener("resize",initMarq);</script>';
}

/** 点击统计：与 Worker 版一致的 beacon，直接外链不跳内部页 */
function click_script() {
    return '<script>(function(){document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[data-sid]"):null;if(!a)return;var id=a.getAttribute("data-sid");if(!id)return;'
        . 'try{if(navigator.sendBeacon){navigator.sendBeacon("/api/click?id="+encodeURIComponent(id));}else{var x=document.createElement("img");x.src="/api/click?id="+encodeURIComponent(id);}}catch(e){}});})();</script>'
        . keynav_script();
}

/** 站内快捷键：Alt+X 在站点格子间跳，Alt+Z 在分组标题间跳，加 Shift 反向（与 Worker 版一致） */
function keynav_script() {
    return '<script>(function(){'
        . 'function nl(k){return Array.prototype.slice.call(document.querySelectorAll("[data-nav=" + String.fromCharCode(34) + k + String.fromCharCode(34) + "]"));}'
        . 'document.addEventListener("keydown",function(e){if(!e.altKey){return;}var k=null;'
        . 'if(e.code==="KeyX"){k="x";}else if(e.code==="KeyZ"){k="z";}else{return;}'
        . 'var list=nl(k);if(!list.length){return;}e.preventDefault();'
        . 'var cur=document.activeElement,idx=-1,i;for(i=0;i<list.length;i++){if(list[i]===cur){idx=i;break;}}'
        . 'var n=-1;if(idx<0&&!e.shiftKey&&cur&&cur.compareDocumentPosition){for(i=0;i<list.length;i++){if(cur.compareDocumentPosition(list[i])&4){n=i;break;}}}'
        . 'if(n<0){if(e.shiftKey){n=idx<=0?list.length-1:idx-1;}else{n=idx<0?0:(idx+1)%list.length;}}'
        . 'var el=list[n],tag=el.tagName;if(tag!=="A"&&tag!=="BUTTON"&&tag!=="INPUT"){el.setAttribute("tabindex","-1");}'
        . 'el.focus();if(el.scrollIntoView){el.scrollIntoView({block:"center"});}},true);})();</script>';
}

/* ---------- 搜索栏（提示随范围联动） ---------- */

function search_ui($dataU = '', $placeholder = '') {
    $ph = $placeholder !== '' ? $placeholder : '搜站名';
    $scope = $dataU !== '' ? '本站' : '全站';
    return '<form class="searchbar" role="search" action="/api/search" method="get" data-u="' . e($dataU) . '">'
        . '<input id="q" name="q" type="search" maxlength="50" placeholder="' . e($ph) . '" data-ph="' . e($ph) . '" aria-label="输入站点名称，回车在本站搜索">'
        . '<select id="scope" aria-label="搜索范围"><option value="in">' . e($scope) . '</option><option value="bd">百度</option></select>'
        . '<button type="submit" aria-label="开始搜索">搜</button>'
        . '<button class="ghost" type="button" id="clr" aria-label="清空搜索，显示全部站点">清空</button></form>'
        . '<div id="sr"></div>';
}

function search_script() {
    return '<script>(function(){var f=document.querySelector("form.searchbar");if(!f)return;'
        . 'var sr=document.getElementById("sr"),al=document.getElementById("all"),liveEl=document.getElementById("live");'
        . 'var sel=document.getElementById("scope"),qEl=document.getElementById("q");'
        . 'function syncPh(){var bd=sel&&sel.value==="bd";if(!qEl)return;qEl.placeholder=bd?"输入关键词":(qEl.getAttribute("data-ph")||"搜站名");qEl.setAttribute("aria-label",bd?"输入关键词，回车用百度搜索":"输入站点名称，回车在本站搜索");}'
        . 'if(sel){sel.addEventListener("change",syncPh);syncPh();}'
        . 'var c=document.getElementById("clr");if(c)c.addEventListener("click",function(){if(sr)sr.innerHTML="";if(al)al.style.display="";if(liveEl)liveEl.textContent="";if(qEl){qEl.value="";qEl.focus();}});'
        . 'f.addEventListener("submit",function(ev){ev.preventDefault();var q=qEl?qEl.value.replace(/^\s+|\s+$/g,""):"";if(!q)return;'
        . 'if(sel&&sel.value==="bd"){window.open("https://www.baidu.com/s?ie=utf-8&wd="+encodeURIComponent(q),"_blank");return;}'
        . 'var u=f.getAttribute("data-u")||"";'
        . 'fetch("/api/search?q="+encodeURIComponent(q)+(u?"&u="+encodeURIComponent(u):"")).then(function(r){return r.json();}).then(function(d){'
        . 'if(sr)sr.innerHTML=d.html||"<p class=\"msg\">没找到，换个词试试，或者换成百度搜。</p>";'
        . 'if(al)al.style.display="none";if(liveEl)liveEl.textContent="找到 "+d.count+" 个站点";'
        . 'if(window.initMarq)window.initMarq();}).catch(function(){});});'
        . '})();</script>';
}
