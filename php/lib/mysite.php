<?php
/** 网站设置（个人）——对齐 Worker 版 /mysite：基本设置、外观、页面管理、其他 */

$MY_KEYS = array('site_name', 'site_icon', 'mail_url', 'wechat_url', 'qq_num', 'douyin_url', 'douyin_text', 'github_url', 'contact_line', 'quotes', 'copyright', 'footer_html');

function mysite_reserved() {
    return array('login', 'register', 'logout', 'me', 'mysite', 'settings', 'admin', 'api', 'u', 'site', 'download', 'site.css', 'find', 'search', 'a');
}

function mysite_us($uid) {
    $out = array();
    foreach (all('SELECT k,v FROM ' . tp('user_settings') . ' WHERE user_id=?', array($uid)) as $r) $out[$r['k']] = $r['v'];
    return $out;
}

function mysite_origin() {
    return (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https://' : 'http://') . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
}

/** 网站设置表单（错误提示走 $msg） */
function mysite_form($u, $msg, $tab = '') {
    $us = mysite_us((int)$u['id']);
    $cur = me_slug($u);
    $link = mysite_origin() . '/' . rawurlencode($cur);
    $val = function ($k) use ($us) { return isset($us[$k]) ? $us[$k] : ''; };
    echo '<h2>网站设置</h2>';
    if ($msg !== '') echo '<div class="msg bad">' . e($msg) . '</div>';
    echo '<nav class="adminnav" aria-label="设置分区"><a href="/mysite"' . ($tab === '' ? ' aria-current="true"' : '') . '>基本设置</a>'
        . '<a href="/mysite?tab=appearance"' . ($tab === 'appearance' ? ' aria-current="true"' : '') . '>外观设置</a>'
        . '<a href="/mysite?tab=pages"' . ($tab === 'pages' ? ' aria-current="true"' : '') . '>页面管理</a>'
        . '<a href="/mysite?tab=other"' . ($tab === 'other' ? ' aria-current="true"' : '') . '>其他设置</a>'
        . '<a href="/settings">用户设置</a></nav>';
    echo '<p class="hint">这里的设置只影响你自己的专属站点，改完立即生效。全部留空就跟随全站设置。</p>'
        . '<p class="hint">专属链接：<a href="' . e($link) . '" target="_blank" rel="noopener">' . e($link) . '</a></p>'
        . '<form class="card" method="post" action="/mysite">' . csrf_field() . '<input type="hidden" name="act" value="savesite">'
        . '<h3>基本信息</h3>'
        . '<label for="y_slug">专属链接标识（改完旧链接立即失效）</label><input id="y_slug" name="slug" value="' . e($cur) . '" required>'
        . '<label for="y_name">网站名（留空显示“我的导航”）</label><input id="y_name" name="site_name" value="' . e($val('site_name')) . '" maxlength="20" placeholder="我的导航">'
        . '<label for="y_icon">网站图标（图片网址，留空用全站的）</label><input id="y_icon" name="site_icon" value="' . e($val('site_icon')) . '" maxlength="200" placeholder="留空用全站的图标">'
        . '<h3>页脚图标链接</h3>'
        . '<label for="y_mail">页脚邮箱（显示在页脚，留空用全站的）</label><input id="y_mail" name="mail_url" value="' . e($val('mail_url')) . '" maxlength="100" placeholder="留空用全站的邮箱">'
        . '<label for="y_wx">微信二维码图片地址（留空用全站的）</label><input id="y_wx" name="wechat_url" value="' . e($val('wechat_url')) . '" maxlength="200" placeholder="留空用全站的微信">'
        . '<label for="y_qq">QQ 号（留空用全站的）</label><input id="y_qq" name="qq_num" value="' . e($val('qq_num')) . '" maxlength="12" placeholder="留空用全站的 QQ">'
        . '<label for="y_dy">抖音链接（留空用全站的）</label><input id="y_dy" name="douyin_url" value="' . e($val('douyin_url')) . '" maxlength="200" placeholder="留空用全站的抖音">'
        . '<label for="y_dyt">抖音图标读出的名字</label><input id="y_dyt" name="douyin_text" value="' . e($val('douyin_text')) . '" maxlength="20" placeholder="留空用全站的">'
        . '<label for="y_gh">GitHub 链接（留空用全站的）</label><input id="y_gh" name="github_url" value="' . e($val('github_url')) . '" maxlength="200" placeholder="留空用全站的 GitHub">'
        . '<h3>页脚文字</h3>'
        . '<label for="y_contact">联系方式（会公开显示）</label><input id="y_contact" name="contact_line" value="' . e($val('contact_line')) . '" maxlength="60" placeholder="留空用全站的">'
        . '<label for="y_quotes">随机诗句（每行一句，最多 30 句、每句 30 字以内；留空用内置 24 句）</label><textarea id="y_quotes" name="quotes" rows="4" maxlength="900">' . e($val('quotes')) . '</textarea>'
        . '<label for="y_cr">版权信息（{year} 会自动变成当前年份）</label><input id="y_cr" name="copyright" value="' . e($val('copyright')) . '" maxlength="100" placeholder="留空用全站的">'
        . '<label for="y_footer">附加页脚（文字；网址会自动变成链接，留空用全站的）</label><textarea id="y_footer" name="footer_html" rows="3" maxlength="500">' . e($val('footer_html')) . '</textarea>'
        . '<p><button type="submit">保存网站设置</button></p></form>'
        . '<p class="hint">想恢复成跟随全站：把对应输入框清空再保存即可。</p>';
}

/** 保存网站设置：返回错误文本，空字符串表示成功 */
function mysite_save($u) {
    $sl = post('slug', '');
    if (!preg_match('~^[A-Za-z0-9\x{4e00}-\x{9fa5}_-]{2,20}$~u', $sl)) return '标识只能用 2 到 20 个字母、数字、汉字、下划线或短横线。';
    if (in_array(strtolower($sl), mysite_reserved(), true)) return '这个标识是系统保留字，换一个。';
    if (one('SELECT id FROM ' . tp('users') . ' WHERE (slug=? OR username=?) AND id<>?', array($sl, $sl, (int)$u['id']))) return '这个标识已经有人用了，换一个。';
    $g = function ($k) { return trim((string)post($k, '')); };
    $sn = $g('site_name'); $icon = $g('site_icon'); $mail = $g('mail_url'); $wx = $g('wechat_url');
    $qq = $g('qq_num'); $dy = $g('douyin_url'); $dyt = $g('douyin_text'); $gh = $g('github_url');
    $ct = $g('contact_line'); $qs = post('quotes', ''); $cr = $g('copyright'); $ft = post('footer_html', '');
    if (mb_strlen($sn, 'UTF-8') > 20) return '网站名最多 20 个字。';
    if ($mail !== '' && !filter_var($mail, FILTER_VALIDATE_EMAIL)) return '页脚邮箱格式不对。';
    if ($qq !== '' && !preg_match('~^[0-9]{5,12}$~', $qq)) return 'QQ 号只能是 5 到 12 位数字。';
    foreach (array('网站图标' => $icon, '微信二维码' => $wx, '抖音链接' => $dy, 'GitHub' => $gh) as $nm => $v) {
        if ($v !== '' && !preg_match('~^https?://~i', $v)) return $nm . '只能填 http 或 https 开头的网址。';
    }
    if (mb_strlen($ct, 'UTF-8') > 60) return '联系方式最多 60 个字。';
    if (mb_strlen($cr, 'UTF-8') > 100) return '版权信息最多 100 个字。';
    if (mb_strlen($ft, 'UTF-8') > 500) return '附加页脚最多 500 个字。';
    if ($qs !== '') {
        $lines = array();
        foreach (preg_split('~\r\n|\r|\n~', (string)$qs) as $x) { $x = trim($x); if ($x !== '') $lines[] = $x; }
        if (count($lines) > 30) return '诗句最多 30 句。';
        foreach ($lines as $ln) if (mb_strlen($ln, 'UTF-8') > 30) return '每句诗最多 30 个字，这句太长：' . mb_substr($ln, 0, 10, 'UTF-8') . '…';
        if (mb_strlen($qs, 'UTF-8') > 900) return '诗句总长度不能超过 900 字。';
    }
    q('UPDATE ' . tp('users') . ' SET slug=? WHERE id=?', array($sl, (int)$u['id']));
    $vals = array('site_name' => $sn, 'site_icon' => $icon, 'mail_url' => $mail, 'wechat_url' => $wx, 'qq_num' => $qq,
        'douyin_url' => $dy, 'douyin_text' => $dyt, 'github_url' => $gh, 'contact_line' => $ct,
        'quotes' => $qs, 'copyright' => $cr, 'footer_html' => $ft);
    $keys = array('site_name', 'site_icon', 'mail_url', 'wechat_url', 'qq_num', 'douyin_url', 'douyin_text', 'github_url', 'contact_line', 'quotes', 'copyright', 'footer_html');
    foreach ($keys as $k) {
        $v = isset($vals[$k]) ? (string)$vals[$k] : '';
        if ($v !== '') uset_set((int)$u['id'], $k, $v);
        else q('DELETE FROM ' . tp('user_settings') . ' WHERE user_id=? AND k=?', array((int)$u['id'], $k));
    }
    return '';
}

/** 个人站点外观：把 ui_* 转成一小段 CSS（留空的项跟随全站） */
function mysite_ui_css($uid) {
    $us = mysite_us($uid);
    $g = function ($k) use ($us) { return isset($us[$k]) ? trim($us[$k]) : ''; };
    $css = '';
    $font = $g('ui_font'); if (preg_match('~^[0-9]{1,2}(\.[0-9]{1,2})?(px|em|rem|%)$~', $font)) $css .= 'body{font-size:' . $font . '}';
    $h2 = $g('ui_h2a'); if (in_array($h2, array('left', 'center', 'right'), true)) $css .= 'h2{text-align:' . $h2 . '}';
    $t  = $g('ui_title_c'); if (preg_match('~^#[0-9a-fA-F]{3,6}$~', $t)) $css .= 'h1,h2,.site h3{color:' . $t . '}';
    $b  = $g('ui_btn_c'); if (preg_match('~^#[0-9a-fA-F]{3,6}$~', $b)) $css .= '.btns a,.mini{color:' . $b . '}';
    $ca = $g('ui_carda'); if (is_numeric($ca)) { $a = max(0, min(1, (float)$ca)); $css .= '.card,.tile{background:rgba(255,255,255,' . $a . ')}'; }
    $bgh = $g('ui_bgh'); $bgv = $g('ui_bgv');
    $bghl = $g('ui_bghl'); $bgvl = $g('ui_bgvl');
    $on = $g('ui_bgon'); $op = is_numeric($on) ? max(0, min(1, (float)$on)) : '';
    if ($bgh !== '' || $bgv !== '') {
        $r = '';
        if ($bgh !== '') $r .= 'background-color:' . $bgh . ';';
        if ($bgv !== '' && preg_match('~^https?://~i', $bgv)) $r .= 'background-image:url("' . $bgv . '");background-size:cover;background-attachment:fixed;';
        $css .= 'body{' . $r . '}';
        if ($bgv !== '' && $op !== '') $css .= 'body::before{content:"";position:fixed;inset:0;background:rgba(255,255,255,' . $op . ');z-index:-1}';
    }
    if ($bghl !== '' || $bgvl !== '') {
        $r = '';
        if ($bghl !== '') $r .= 'background-color:' . $bghl . ';';
        if ($bgvl !== '' && preg_match('~^https?://~i', $bgvl)) $r .= 'background-image:url("' . $bgvl . '");background-size:cover;background-attachment:fixed;';
        $css .= '@media (prefers-color-scheme:dark){body{' . $r . '}}';
    }
    return $css;
}
