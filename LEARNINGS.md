---
type: Learnings
title: agent-search-mcp — Learnings
timestamp: '2026-10-08T04:05:00+08:00'
description: Accumulated pitfalls and hard-won knowledge for agent-search-mcp
tags:
- agent-search-mcp
- learnings
- lessons
---
# Learnings — agent-search-mcp

## 发布与版本

- **版本克制**: 每个 release 只 bump `+0.0.1`；新功能/修复才 bump，纯文档改动不 bump。
- **每周最多一次 publish**。`prepublishOnly` 会串跑
  `release:check-worktree → distribution:check → build → package:check`，
  工作树不干净会直接挡住发布——这是有意的门禁，不要用 `--ignore-scripts` 绕过。
- **npm 包名优先 unscoped**（`agent-search-mcp`），有利于 Agent 发现逻辑与搜索命中。

## 引擎与 provider

- **key ↔ endpoint 必须配对**：OpenCode Go 的 key 只能打
  `opencode.ai/zen/go/v1`；拿它去 `api.deepseek.com` 会返回
  401 "expired key"，看起来像 key 过期，其实是 endpoint 不匹配。
- **免费引擎会限流**：零 key 源共享 IP 配额，429 时应切换下一个引擎而不是重试。
- **免费模型亦有并发上限**（free tier 常见 429）——重活交给付费/更大的模型，
  免费模型只做多量轻任务。

## MCP 集成

- `hermes config set` **不支持数组值**；注册带 `--args` 的 MCP 服务器必须用
  `hermes mcp add <name> --command ... --args ...`。
- 工具 schema 是 Agent 侧契约：改 schema 前先想清楚调用方（各 MCP 客户端）的兼容性。

## 工程门禁

- `capabilities:check` / `benchmark:verify` 是**漂移检测**，不是可选步骤——
  工具面或输出格式变了却不重新生成基线，CI 会红。
- 基准 fixture 必须**同日重采**再 `--check`，用旧基线对比会得到假失败。
- 文档默认英文；README 是产品页，**不加 OKF frontmatter**（npm/GitHub 会原样渲染）。

## 文档体系

- 三文件架构（AGENTS ≤150 行 / HANDOVER ≤80 行 / LEARNINGS）与 OKF frontmatter
  由 `~/.hermes/scripts/doc-health-audit.py` 每周审计（`doc-health-audit-weekly`）。
- 待办不留在聊天里：写进 HANDOVER 的「下一步」段。
