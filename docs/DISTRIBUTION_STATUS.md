---
type: DistributionStatus
title: Distribution Status — agent-search-mcp
timestamp: '2026-07-31T10:30:00+08:00'
description: 分发渠道状态、流量指标与待办
tags:
  - agent-search-mcp
  - distribution
  - monitoring
---

# Distribution Status — agent-search-mcp

> 最后核查: 2026-07-31 | npm: v3.2.0 (latest) | GitHub Stars: 45

## 流量指标（2026-07-31 实测）

| 指标 | 数值 | 环比（vs 7-30） |
|------|------|------|
| npm 近30天 | 2,326 | — |
| npm 上周 (Jul23-29) | 825 (日均 117.9) | -2.4% |
| npm 7-30/31 | 数据未出（API 滞后 2 天） | — |
| GitHub Stars | 45 | +3 |
| GitHub Forks | 4 | +2 |
| Views (14d) | 142 / 49 unique | +10 |
| Clones (14d) | 1,152 / 247 unique | +3 |

**周趋势:** W28 555 → W29 483 → W30 806 (峰值 348 @Jul22) → W31 435 (3天, 峰值 301 @Jul27)
**注意:** npm 峰值（453/348/301）无法归因，疑似 CI/npx 自动触发；高克隆/低浏览比（8.3:1）说明 pull 代码多、人工浏览少。

## 渠道状态

### ✅ 已收录

| 渠道 | 链接 | 状态 |
|------|------|------|
| npm | registry.npmjs.org/agent-search-mcp | v3.2.0, 12 versions |
| GitHub | github.com/lennney/agent-search-mcp | 45⭐, release v3.2.0 |
| Glama | glama.ai/mcp/servers/lennney/agent-search-mcp | 200, AAA (maintenance/quality/license) |
| awesome-mcp-servers | punkpeye/awesome-mcp-servers | ✅ README 有条目 |
| PulseMCP | pulsemcp.com | ✅ 已索引（同步机制） |

### ❌ 未收录 / 待办

| 渠道 | 状态 | 操作 |
|------|------|------|
| Rodert/awesome-mcp | PR #19 已同步, mergeable clean | 评论已发待合并（2026-07-31） |
| LobeHub | ❌ 未收录 | mcp-market 无条目；需社区提交 |
| MCP.so | ❌ 404 | 付费墙 $39，跳过 |
| Smithery | ❌ 未收录 | 搜索页仅文本命中 |
| Official MCP Registry | ❌ 未上线 | 需 mcp-publisher 流程 |

### ⚠️ 需清理

| 项目 | 状态 |
|------|------|
| Glama 旧存档条目 | `lennney/agent-search-mcp-server` 仍在，maintenance **F** 拖累品牌，建议联系 Glama 移除或声明 archive |

## 社交声量

| 平台 | 状态 |
|------|------|
| Reddit / HN / dev.to / 掘金 / V2EX / 知乎 | 无提及（7-30 核查） |

## 已知数据陷阱

- npm API 下载量滞后约 2 天（7-31 查询时 7-30/31 显示 0）
- GitHub open_issues_count 把 PR 计入（5 个 open 全是 PR，0 个 issue）
