# Changelog

All notable changes to the **LIM DESIGN** system are documented in this file.

## [3.1.0] - 2026-11-30

### Added
- **Gate 1 轻量 PRD 规范与机检**：新增 [master/templates/PRODUCT.template.md](master/templates/PRODUCT.template.md) 与 [tools/prd-gate.mjs](tools/prd-gate.mjs)。
- **Gate 2–5 确定性工具链**：新增 [tools/seed-direction.mjs](tools/seed-direction.mjs)、[tools/color-tool.mjs](tools/color-tool.mjs)（9+6 双层 OKLCH Token 派生，支持亮/暗双模）、[tools/asset-tool.mjs](tools/asset-tool.mjs)、[tools/design-gate.mjs](tools/design-gate.mjs)（`G00`–`G19` 双视口、真聚焦、遮罩合成、隐藏弹窗与暗色复测）、[tools/blind-review-pack.mjs](tools/blind-review-pack.mjs)、[tools/weekly-report.mjs](tools/weekly-report.mjs) 与 [tools/verify-v31-suite.mjs](tools/verify-v31-suite.mjs)。
- **零风格合规底板**：新增 [master/templates/starter-compliance.css](master/templates/starter-compliance.css) 及 [master/templates/DESIGN.template.md](master/templates/DESIGN.template.md)。
- **B 端高密度模式库（5 类）**：新增 `data-table-dense`、`filter-command-bar`、`inline-validation-form`、`detail-sheet-drawer`、`async-states-trio`，均经 Playwright 双视口 `design-gate` 全态验证（`0 P0 / 0 P1`）。
- **高频动效零依赖双轨**：在 [research/recipes-index.json](research/recipes-index.json) 为 15 张高频可见 `react-motion` 做法卡补充 CSS/WAAPI 原生写法（`vanilla_ready: true`），原生零依赖可用比例升至 `32.1%`（25/78）。
- **审美经验与原语库**：纳入 [aesthetics/](aesthetics/)（22 站目录、18 条场景化启发式、6 份离线原语、8 份拆解笔记）、[tools/query-aesthetics.mjs](tools/query-aesthetics.mjs) v3.1（支持 `--surface` / `--with-patterns` / `--with-recipes` / `--vanilla-only`）与 [tools/aesthetics-lint.mjs](tools/aesthetics-lint.mjs)（`L01`–`L10`）。
- **观测账本与反例锚点**：新增 [contract/metrics-ledger.jsonl](contract/metrics-ledger.jsonl) 与 [contract/anchors/](contract/anchors/)。
- **仓库工程规范**：新增 `.gitattributes`、`.editorconfig`、`.github/workflows/ci.yml` 与 `npm run check`，并将本地项目目录（`deliverables/`、`lianxi/`）规范排除出仓库。

### Changed
- **契约正本减负**：精简 [contract/design-contract.md](contract/design-contract.md) 至 62 行（余量 33 行），保持审美与验收红线零删减。
- **单一五步门禁流水线收口**：对齐 [README.md](README.md)、[overview/design-work-system-overview.md](overview/design-work-system-overview.md)、[master/design-system-master_v3.0.md](master/design-system-master_v3.0.md) 与 [skills/SKILLS-ROUTING.md](skills/SKILLS-ROUTING.md)。
- **技能降噪与冲突覆写**：将 `skills/taste-skill/` 冲突大文件迁至 [archive/skills-demoted/taste-skill/](archive/skills-demoted/taste-skill/)，为活跃外部技能补齐 `LOCAL-NOTE.md` 与 `skills/runtime/` 编译卡。
- **既有模式合规修复**：补齐 `patterns/shadcn-command.md` 与 `patterns/base-ui-switch.md` 焦点环、`16px` 输入、选中对比度与禁用态。

## [2.3.0] - 2026-11-25
- 落地四步门禁流水线、契约正本精简、模式库首批 6 条验证件与 `emil-motion` 合并，清退 `local_self_hosted_fonts`。

## [1.0.0] - 2026-11-21
- 设计工作体系初版发布：契约、总纲、14 项技能文档、模式库与调研资产。
