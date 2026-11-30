---
type: DistributionStatus
title: Distribution Status — agent-search-mcp
timestamp: '2026-08-13T10:30:00+08:00'
description: 分发渠道状态、流量指标与待办
tags:
  - agent-search-mcp
  - distribution
  - monitoring
---

# Distribution Status — agent-search-mcp

> 最后核查: 2026-08-13 | npm: v3.2.1 (latest) | GitHub Stars: 106

## 流量指标（2026-08-13 实测）

| 指标 | 数值 | 环比（vs 8-08） |
|------|------|------|
| npm 近30天 | 2,124 | -420 (2,544→2,124) |
| npm 近7天 (Aug7-13) | 485（日均 69） | +260 (225→485) |
| GitHub Stars | 106 | +15 (91→106) |
| GitHub Forks | 9 | +2 (7→9) |
| open_issues (含 PR) | 0 | -9 |

**解读:** v3.2.1 (8/11) 发布触发下载尖峰 205→127（目录自动验证），单周回到 485；基线真实安装 ≈ 45/天。Stars 5 天 +15 持续增长。

## 渠道状态

### ✅ 已收录

| 渠道 | 链接 | 状态 |
|------|------|------|
| npm | registry.npmjs.org/agent-search-mcp | v3.2.1, latest |
| GitHub | github.com/lennney/agent-search-mcp | 106⭐, release v3.2.1 |
| Glama | glama.ai/mcp/servers/lennney/agent-search-mcp | HTTP 200 ✅ Quality A / Maint A / 3★ |
| awesome-mcp-servers | punkpeye/awesome-mcp-servers | ✅ README 有条目 |
| MCP Registry | io.github.lennney/agent-search-mcp | ✅ 在列 |
| PulseMCP | pulsemcp.com | HTTP 403 (反爬, 无法确认) |

### ❌ 未收录 / 待办

| 渠道 | 状态 | 操作 |
|------|------|------|
| Rodert/awesome-mcp | PR #19 open 未合并 (8-13 实测, 7/31 后无更新) | 评论催合并或改提 punkpeye |
| LobeHub | ❌ 未收录 | mcp-market 无条目；需社区提交 |
| MCP.so | ❌ 404 | 付费墙 $39，跳过 |
| Smithery | ❌ 404 | 未发布，需 MCPB 流程 |

### ⚠️ 需清理

| 项目 | 状态 |
|------|------|
| Glama 旧存档条目 | `lennney/agent-search-mcp-server` 仍在 (HTTP 200)，建议联系移除 |

## 社交声量

| 平台 | 状态 |
|------|------|
| Reddit / HN / dev.to / 掘金 / V2EX / 知乎 | 无提及（7-31 核查，未复测） |

## 已知数据陷阱

- npm API 下载量滞后约 2 天（8/12-13 显示 0/127 为滞后）
- GitHub open_issues_count 把 PR 计入
- PulseMCP 403 可能是反爬，不代表未收录
- asm-growth-report.py star 字段 bug 已于 8/13 修复（stargazer_count→stargazers_count）
