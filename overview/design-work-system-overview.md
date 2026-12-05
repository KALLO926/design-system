# LIM DESIGN 体系总览

```mermaid
flowchart TB
  A["AGENTS.md → LIM DESIGN 主技能"] --> D["设计交付<br/>新设计、局部修改、界面审查"]
  A --> L["按需学习<br/>有明确缺口或用户点名"]
  R["设计契约、体系总纲<br/>项目 PRODUCT.md / DESIGN.md"] --> D
  R --> L
  L --> K["共享资产<br/>组件模式、设计原理与原语、动效配方"]
  K --> Q["结构化检索与可运行示例"]
  Q --> D
  D --> G["PRD 门禁、UI 门禁与浏览器回归<br/>依任务级别安排人工评审"]
  G --> B["复盘账本<br/>引用、项目验证、用户签收"]
  B --> Q
```

| 要找什么 | 入口 |
|---|---|
| 规则与完整流程 | [判断契约](../contract/design-contract.md)、[反例](../contract/design-anti-examples.md)、[总纲](../master/design-system-master.md) |
| 按任务开始工作 | [LIM 主技能](../skills/lim-design/SKILL.md)、[专项技能路由](../skills/SKILLS-ROUTING.md) |
| 可复用界面和原理 | [模式索引](../patterns/index.json)、[审美原理](../aesthetics/heuristics.json)、[动效配方](../research/recipes-index.json) |
| 运行与验收 | [工具手册](../tools/README.md)、[共享 Token 定义](../tools/token-slots.mjs)、[GitHub CI](../.github/workflows/ci.yml) |
| 复盘 | [项目账本](../contract/metrics-ledger.jsonl)与 [复盘工具](../tools/weekly-report.mjs) |

结构化检索从资产文件和账本生成结果。示例与浏览器回归读取同一份 HTML，项目验证结论从有证据的账本记录派生。历史规则和降级技能放在 `archive/`。
