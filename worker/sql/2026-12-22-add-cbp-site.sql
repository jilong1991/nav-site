-- 2026-12-22 公共库「盲网推荐」新增：中国盲文出版社，排在第一位
-- 线上已执行（D1: nav-site-apac，sites id=80）

INSERT INTO sites(name, url, cat, desc, sort, clicks, visible)
VALUES (
  '中国盲文出版社',
  'https://www.cbp.org.cn/',
  '盲网推荐',
  '中国残联下属、全国唯一为盲人服务的公益性出版机构，出版盲文、大字、有声读物',
  0,
  0,
  1
);
