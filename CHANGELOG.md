# Changelog

## 0.1.0 — 2026-12-15

- 首次公开版本
- 双分区（normal / yellow）知识库、三种类型（term / style / taboo）
- 工具：kb_lookup / kb_list / kb_add
- 每轮自动查词注入（本地匹配、强度四档、常驻词条、<kb_entries> 边界）
- 设置页与同源 API（Host/Origin/Content-Type 校验）
- 原子写、写锁、磁盘修订号校验、坏结构拒加载