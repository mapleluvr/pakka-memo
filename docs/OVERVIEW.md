# Memo

本仓维护独立 Wiki、来源知识服务与 opt-in Patchouli；当前边界见 [Memo state](state/memo.md)，公开入口以 [package exports](../package.json) 为准。

独立迁移已完成，当前没有新增实施计划。后续候选与来源从 [知识服务形成记录](changes/memo-knowledge.md) 的 tasks 接续；迁出身份见 [extraction](changes/extraction.md)。使用见 [API](reference/MEMO-API.md)、[Patchouli](guides/PATCHOULI.md) 和 [History Book 组合](guides/HISTORY-LIBRARY.md)。

```yaml
验证底座: npm run check、npm test、npm run check:boundaries；安装消费按 smoke:package / smoke:history 选用
压缩键与活前提判据: 保持单份 state；迁出来源、取消与最终发布纠偏留 changes，固定结果留 verification
临时区退场边界: 合并后核清独有改动与待决项，直删过程日志和一次性测试数据；固定证据包原样保留
```
