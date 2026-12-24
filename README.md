# 龙龙视障导航（nav-site）

同一个仓库里放两套程序，数据共用一份：

| 目录 | 是什么 | 运行环境 |
|---|---|---|
| `worker/` | Cloudflare Worker 版（线上在跑的就是这套） | Cloudflare Workers + D1 + KV |
| `php/` | PHP + MySQL 安装版（开发中） | Nginx/Apache + PHP 8.1+ + MySQL |
| `data/` | 站点数据快照，两套程序共用 | — |

## worker/（Cloudflare Worker 版）

    cd worker
    python3 build.py      # 生成 build/index.js
    wrangler deploy       # 发布

改数据：

    wrangler d1 execute nav-site-apac --remote --file=xxx.sql

- 数据库：D1 `nav-site-apac`（id f377979d-113d-460e-b70e-4a81498de0b5）
- 存储：KV `NAVKV`
- 定时任务：每天 21:17 把站点数据自动推到本仓库 `data/`；另有下载页刷新与每月体检

## php/（PHP + MySQL 安装版）

目标：前台、后台功能与 URL 结构和 `worker/` 版一致，可独立部署到任何支持 PHP 的服务器。

安装流程（规划）：上传 → 访问 `install.php` → 环境检测 → 数据库 → 站点信息与管理员 → 初始化（空站 / 内置数据 / 上传 JSON）→ 自动删除 install.php 并生成 install.lock。

## data/

- `sites-YYYY-MM-DD.json`：每日快照（groups + sites）
- `latest.json`：最新一份，稳定地址
- `*.sql`：可回灌 D1 / SQLite 的语句

## docs/

- `deploy-ssl-aliyun-bt.md`：阿里云 ECS + 宝塔环境给站点上 Let's Encrypt 证书（acme.sh 申请、安装、nginx 443/HSTS、http 跳转、自动续期、验证方法与踩坑）
