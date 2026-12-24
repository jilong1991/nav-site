# 在阿里云 ECS + 宝塔上给站点部署 Let's Encrypt 证书

本文记录 2026-12-24 给 `dh.lq520.cn`（PHP 版导航站）部署 HTTPS 的完整过程，换服务器或重装时可照着做。

- 服务器：阿里云 ECS，CentOS 7.9，宝塔面板，nginx 1.20.2，OpenSSL 1.0.2k
- 站点根目录：`/www/wwwroot/dh.lq520.cn`
- 站点配置：`/www/server/panel/vhost/nginx/dh.lq520.cn.conf`
- 伪静态：`/www/server/panel/vhost/rewrite/dh.lq520.cn.conf`

## 0. 前置条件

- 域名 A 记录已指向服务器 IP（`dh.lq520.cn → 59.110.220.29`）
- 80 端口可从公网访问（http-01 验证要用）
- 服务器能访问 `https://acme-v02.api.letsencrypt.org/directory`（返回 200 即可）

## 1. 安装 acme.sh

正常情况一条命令：

```bash
curl https://get.acme.sh | sh -s email=admin@lq520.cn
```

**如果 `get.acme.sh` 下载被重置（国内服务器常见，报 `TCP connection reset by peer`）**：在能上网的电脑上下载脚本，再传到服务器：

```bash
# 本地
curl -O https://raw.githubusercontent.com/acmesh-official/acme.sh/master/acme.sh
scp -P 50022 acme.sh root@59.110.220.29:/tmp/acme.sh

# 服务器
mkdir -p /root/.acme.sh
cp /tmp/acme.sh /root/.acme.sh/acme.sh
chmod +x /root/.acme.sh/acme.sh
cd /root/.acme.sh && ./acme.sh --version
./acme.sh --set-default-ca --server letsencrypt --no-color
```

> 注意：acme.sh 默认 CA 现在是 ZeroSSL，必须显式改成 Let's Encrypt，否则会签发 ZeroSSL 证书。

## 2. 申请证书（文件验证）

```bash
cd /root/.acme.sh
./acme.sh --issue -d dh.lq520.cn -w /www/wwwroot/dh.lq520.cn --server letsencrypt --no-color
```

说明：

- `-w` 是网站根目录，acme.sh 会往 `.well-known/acme-challenge/` 写验证文件
- nginx 里必须有 `/.well-known/` 可访问的配置（宝塔默认已有 `location ~ \.well-known{allow all;}`）
- 本站在页面上访问不了 `.well-known` 文件时，先检查伪静态的 `try_files` 有没有把请求交给 PHP：真实存在的文件会先命中 `$uri`，不会被 PHP 接管

成功后在 `/root/.acme.sh/dh.lq520.cn_ecc/` 下生成证书（3.x 版本默认 ECC 证书）。

## 3. 安装证书到宝塔证书目录

```bash
mkdir -p /www/server/panel/vhost/cert/dh.lq520.cn

cd /root/.acme.sh
./acme.sh --install-cert -d dh.lq520.cn --ecc \
  --key-file       /www/server/panel/vhost/cert/dh.lq520.cn/privkey.pem \
  --fullchain-file /www/server/panel/vhost/cert/dh.lq520.cn/fullchain.pem \
  --reloadcmd      "/www/server/nginx/sbin/nginx -s reload" \
  --no-color
```

`--reloadcmd` 会被记进 `dh.lq520.cn.conf`（base64 存储），续期成功后自动执行，保证新证书立即生效。

## 4. nginx 站点配置

`/www/server/panel/vhost/nginx/dh.lq520.cn.conf` 的 server 块里加两处。

**监听 443**（和 80 写在同一个 server 块里）：

```nginx
server
{
    listen 80;
    listen 443 ssl http2;
    server_name dh.lq520.cn;
    index index.php index.html;
    root /www/wwwroot/dh.lq520.cn;
    ...
}
```

**证书与 TLS 参数**（替换宝塔自带的 `#SSL-START ... #SSL-END` 注释段）：

```nginx
    #SSL-START SSL相关配置
    ssl_certificate      /www/server/panel/vhost/cert/dh.lq520.cn/fullchain.pem;
    ssl_certificate_key  /www/server/panel/vhost/cert/dh.lq520.cn/privkey.pem;
    # OpenSSL 1.0.2 不支持 TLS1.3，不要写进去
    ssl_protocols        TLSv1.1 TLSv1.2;
    ssl_ciphers          EECDH+CHACHA20:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache    shared:SSL:10m;
    ssl_session_timeout  10m;
    add_header Strict-Transport-Security "max-age=31536000";
    error_page 497  https://$host$request_uri;
    #SSL-END
```

**http 强制跳 https**（放在 `include .../rewrite/dh.lq520.cn.conf;` 与 `#REWRITE-END` 之后）：

```nginx
    #HTTP_TO_HTTPS_START
    if ($server_port !~ 443){
        rewrite ^(/.*)$ https://$host$1 permanent;
    }
    #HTTP_TO_HTTPS_END
```

> Let's Encrypt 的 http-01 验证会跟随 301 跳转，所以续期不受影响（已实测：跳到 https 后仍能取到验证文件）。

**伪静态（本站在宝塔里必须配，否则除首页外全部 404）**

`/www/server/panel/vhost/rewrite/dh.lq520.cn.conf`：

```nginx
location / {
    try_files $uri $uri/ /index.php?$query_string;
}
```

原因：nginx 会把 `/download`、`/login`、`/admin` 这类路径当静态文件找，找不到直接返回自带 404，请求进不了 `index.php`。

**重载**

```bash
/www/server/nginx/sbin/nginx -t
/www/server/nginx/sbin/nginx -s reload
```

## 5. 验证

在**服务器本机**验证，别在被代理的跳板机上验：

```bash
# 证书信息（真实证书）
echo | openssl s_client -connect 127.0.0.1:443 -servername dh.lq520.cn 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates

# 各路由（Host 头必须带）
for p in / /download /login /register /find /assets/site.css; do
  printf '%s -> ' "$p"
  curl -sk -o /dev/null -w '%{http_code}\n' -m 8 "https://127.0.0.1$p" -H 'Host: dh.lq520.cn'
done

# http 跳转
curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}\n' http://127.0.0.1/ -H 'Host: dh.lq520.cn'

# 跟随跳转后最终状态
curl -skL -o /dev/null -w '%{http_code} %{url_effective}\n' http://127.0.0.1/ -H 'Host: dh.lq520.cn'
```

正常结果：证书 `CN=dh.lq520.cn`、签发者 `Let's Encrypt`；各路由 200（登录类未登录是 302）；http 是 301 到 https；跟随跳转最终 200。

**坑（重要）**：如果从云主机/公司网络 curl 自己的 https，证书签发者显示 `volcengine alb-outbound-gateway CA` 之类，那是出口网关做 TLS 中间人，不是站点配置错。一定要在服务器内部用 `127.0.0.1` 验。

## 6. 自动续期

```bash
cd /root/.acme.sh && ./acme.sh --install-cronjob --no-color
crontab -l | grep acme
```

会看到类似：

```
12 2,8,14,20 * * * "/root/.acme.sh"/acme.sh --cron --home "/root/.acme.sh" > /dev/null
```

Let's Encrypt 证书 90 天有效期，acme.sh 到期前 30 天自动续，续完自动执行 `--reloadcmd`。

## 7. 本次部署结果（备查）

| 项目 | 值 |
|---|---|
| 证书类型 | Let's Encrypt ECDSA（ECC），acme.sh 3.1.9 |
| 证书路径 | `/www/server/panel/vhost/cert/dh.lq520.cn/{fullchain,privkey}.pem` |
| 签发日期 | 2026-12-24 |
| 到期日期 | 2027-03-24 |
| 协议 | TLS 1.2（OpenSSL 1.0.2 不支持 1.3） |
| 加密套件 | ECDHE-ECDSA-AES128-GCM-SHA256 |
| 跳转 | http → https 301，参数与路径全部保留 |
| HSTS | max-age=31536000 |

## 8. 其它注意点

- 宝塔面板的「SSL」列表里可能看不到这张证书（不是面板申请的），不影响使用；但**面板里改站点设置时不要点「关闭 SSL」**，会把配置里的证书段清掉。
- 证书是 ECC 类型，主流浏览器都支持；若遇到很老的设备打不开，可改用 RSA：`--issue ... --keylength 2048`（不要加 `--ecc`）。
- 站点里有 `404.html`（中文 404 页），nginx 的 `error_page 404 /404.html` 会用到它，缺了会在日志里刷 `open() ... failed`。
