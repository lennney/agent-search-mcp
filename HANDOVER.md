---
type: HandoverDoc
title: agent-search-mcp — Handover
timestamp: '2026-10-08T04:05:00+08:00'
description: Session log and current state for agent-search-mcp (v3.2.1)
tags:
- agent-search-mcp
- handoverdoc
- handover
---
# Handover — agent-search-mcp

## 当前状态（2026-10-08）

- **版本**: v3.2.1（npm latest）
- **最后发布**: `8a5bd36 release: v3.2.1 discovery metadata and public tree cleanup`
- **分发核查基线（2026-08-13）**: npm 30d 2,124 · stars 106 · forks 9 · open issues 0
  （详见 `docs/DISTRIBUTION_STATUS.md`，本地记录，不 push）
- **工作树**: 8 个未提交改动（`.gitignore`、`docs/DISTRIBUTION_STATUS.md`、
  `package.json`/`package-lock.json`、`pyproject.toml`、
  `src/aggregation/semantic_bridge.py`、`src/infrastructure/exact-cache-store.ts`、
  `examples/python-usage.py`）—— 待收敛成独立 commit
- **文档**: 本次补齐 `AGENTS.md` / `HANDOVER.md` / `LEARNINGS.md`
  （doc-health-audit 此前报 3 个缺失）

## 本轮做了什么

1. 补齐三文件架构（AGENTS/HANDOVER/LEARNINGS），修复文档审计 3 项缺失。
2. 修正 doc-health-audit 对**已发布包** README 的误报（README 是产品页，
   不加 OKF frontmatter）。

## 测了什么

- `doc-health-audit.py`（周审计脚本）：修复后 agent-search-mcp 应从 🔴 转 ✅
- 未跑构建/测试（本次为纯文档改动）

## 什么没用 / 别再试

- 给已发布包的 README 加 OKF frontmatter——会污染 npm 与 GitHub 的产品页渲染，
  已改为工具级豁免。

## 关键发现

- `hermes config set` 不支持数组值；MCP 服务器注册必须用
  `hermes mcp add ... --args`。
- 版本节奏：每次 `+0.0.1`，每周最多一次 publish（`prepublishOnly` 会跑
  release-policy + distribution-check + build + package-check）。

## 下一步

- [ ] 收敛 8 个未提交改动，逐个说明后 commit
- [ ] 复核分发状态（npm 下载量 / stars / registry 元数据）并更新
  `docs/DISTRIBUTION_STATUS.md`
- [ ] 若工具面有变化，同步 `capabilities:generate` 与 benchmark fixture
