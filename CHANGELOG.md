# Changelog

## 0.2.0 — 2026-12-15

- 安全：路由显式 `auth: 'required'`（DSH 宿主统一鉴权），保留并注明 Host/Origin 同源校验为第二道防线
- 注入防护：每轮自动注入写 `data/last-injection.json`（只记词条名/字数，不记正文），新增 `GET /api/private-kb/last-injection` 可观测
- 数据保护：写入前自动备份到 `data/backups/`（每区保留最近 10 份），新增 `listBackups()` / `restoreBackup()`
- `package.json` 的 `files` 加入 `sync-memewiki.mjs`（与 README 一致）
- 新增 `test-backup.mjs`；`test-inject.mjs` 增补 last-injection 断言

## 0.1.0 — 2026-12-15

- 首次公开版本
- 双分区（normal / yellow）知识库、三种类型（term / style / taboo）
- 工具：kb_lookup / kb_list / kb_add
- 每轮自动查词注入（本地匹配、强度四档、常驻词条、<kb_entries> 边界）
- 设置页与同源 API（Host/Origin/Content-Type 校验）
- 原子写、写锁、磁盘修订号校验、坏结构拒加载