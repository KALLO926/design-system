---
name: lim-design
description: 使用 LIM DESIGN 设计新页面、修改现有界面、审查 UI，或研究明确的模式缺口。按任务加载交付门禁、项目规范和可复用资产。
---

# LIM DESIGN

先读 [设计契约](../../contract/design-contract.md) 与 [反例库](../../contract/design-anti-examples.md)。项目侧的 `PRODUCT.md` 定义需求，`DESIGN.md` 定义视觉意图和取值。

| 任务 | 加载与执行 |
|---|---|
| 新设计或体系内延展 | 在 [总纲](../../master/design-system-master.md) 选 L1a / L1b / L2，按对应步骤做需求、定调与验证。定调时读 [方向指引](../runtime/step1-direction.md)，语义审查时读 [评审指引](../runtime/step4-semantic-review.md)。 |
| 局部修改 | 按总纲 L0 读取相关项目规则，修改后运行适用的 UI 门禁和行为检查。 |
| 审查已有界面 | 明确范围并运行 UI 门禁，按评审指引检查语义。报告列出具体位置、影响与复现方式。 |
| 按需学习 | 由当前项目缺口或用户点名触发。组件走 [模式学习](../ui-pattern-learner/SKILL.md)，原理与动效按 [资产目录](../../overview/design-work-system-overview.md) 查找。 |

查复用做法时，先指定 `tool` 或 `showcase` 和实际问题。

```sh
npm run --silent query -- --mode craft --surface tool --stage step3-code --with-patterns --with-recipes --query "抽屉关闭焦点归还" --json
npm run --silent pattern:example -- detail-sheet-drawer > /tmp/lim-drawer.html
npm run gate:ui -- /tmp/lim-drawer.html --strict-tokens --offline --require-browser
```

从查询结果查看示例来源、浏览器检查范围和项目证据。交付后按 [工具手册](../../tools/README.md) 记录引用、验证与签收。调用专项技能前读 [技能路由](../SKILLS-ROUTING.md) 和对应的本地说明。
