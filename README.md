<p align="center"><img src="docs/cover-repo.jpg" width="320" alt="龙龙本人半身照"></p>

# 龙龙视障导航（nav-site）

一个给盲人、低视力用户的导航站，纯 Cloudflare Worker + D1 + KV 实现，不依赖任何服务器、不需要备案、几乎没有成本。界面专门按读屏（NVDA、争渡、保益、TalkBack、旁白）的习惯打磨：每个按钮都有中文无障碍标签，焦点顺序按阅读习惯排，不用字号缩放、不弹无意义提示。

## 功能

- **公共库**：按分组排列的盲网站点，数字越大越靠前；格子可跑马灯滚动显示长名字
- **搜索**：全站搜索 / 本站搜索 / 跳到百度（下拉框三选一），带「清空」一键恢复
- **明暗两套主题**：按钮会读出「切换到浅色模式 / 切换到深色模式」
- **账号**：注册、登录、找回密码（密保问题），语音数字验证码
- **专属页**：每个用户有自己的 `/用户名` 导航页，可自建站点、自建分组、从公共库挑站
- **用户网站设置**：网站名、图标、页脚图标链接、联系方式、随机诗句、版权、附加页脚，全部只影响自己的专属页，留空自动继承全站
- **个人中心**：内容管理、分组管理、提站进公共库、导出/导入 CSV（支持选文件或粘贴）
- **后台**：站点与分组管理、用户管理（分组显示、代改密码、邮箱）、提站审核（同意上架/修改后上架/拒绝上架）、全站数据导出导入、站点设置
- **键盘热键**：Alt+X / Alt+Z 快速切换页面导航

## 结构

```
src/index.js      Worker 主程序（单文件，含全部路由、模板、CSS）
build.py          把 assets 里的数字音频内联成 base64，生成 build/index.js
assets/           0-9 的语音验证码音频
build/index.js    可部署产物
```

## 部署

1. 建 D1 数据库和 KV 命名空间，在 `wrangler.toml` 里填绑定：

```toml
name = "nav-site"
main = "build/index.js"
compatibility_date = "2024-01-01"

[[d1_databases]]
binding = "DB"
database_name = "nav-site"
database_id = "<你的 D1 id>"

[[kv_namespaces]]
binding = "NAVKV"
id = "<你的 KV id>"
```

2. 设置管理员密码：`wrangler secret put ADMIN_PASS`
3. 构建并发布：

```bash
python3 build.py
node --check build/index.js
wrangler deploy
```

首次访问会在 D1 里自动建表；后台入口 `/admin`，管理员账号固定为 `jilong1991`。

## 说明

数据表（users / sites / groups / user_private / user_hidden / user_cats / moderation / settings / user_settings / pwdlock / stats / shares）都带 `CREATE TABLE IF NOT EXISTS`，空库第一次访问即可跑起来。

注册验证码用 0-9 的中文语音，方便看不见图形验证码的人。
