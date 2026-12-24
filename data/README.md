# 站点数据备份

本目录保存导航站（qinqin.de5.net）线上 D1 数据库 `nav-site-apac` 的站点内容快照。

| 文件 | 说明 |
|---|---|
| `sites-YYYY-MM-DD.json` | 全量导出：groups（分组）+ sites（站点），含名称、网址、分类、描述、排序、点击数、显示状态 |
| `sites-YYYY-MM-DD.sql` | 可回灌的 SQL：先清空 groups/sites，再按 id 插回，可直接 `wrangler d1 execute` 还原 |

恢复示例：

    wrangler d1 execute nav-site-apac --remote --file=data/sites-2026-12-24.sql

备份时点与内容以文件内 `exported_at` / 注释为准。
