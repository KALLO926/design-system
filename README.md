# LIM DESIGN（v3.1）

kk 的个人设计工作体系（LIM DESIGN）纯体系仓库，供 AI Agent 与工程流水线直接读取和校验。采用**单项目 `PRODUCT.md` + `DESIGN.md` 独立定调**、**双层 15-Token OKLCH 接口**、**统一五步门禁流水线（`prd-gate` → `seed/color/asset` → `design-gate G00–G19` → `step4` → 校准盲审）**与**去冲突运行时编译卡（`skills/runtime/`）**。

> 本仓库**只收录设计体系本体**（规范、模板、模式库、做法卡、审美经验与确定性门禁工具链），不包含任何具体业务交付物或练习工程；版本演进见 [CHANGELOG.md](CHANGELOG.md)。

---

## 快速开始与一键自检

环境要求：Node.js `>= 20`（安装依赖后即可离线运行全部门禁与测试；Playwright 可选，缺省自动回退静态校验）。

```bash
npm ci                    # 安装 culori / sharp / svgo
npm run check             # 一键运行全量门禁（aesthetics-lint + 46 项基线测试 + v3.1 专项回归）
npm run report -- --summary  # 查看观测账本与周五 4 项量化指标
```

常用工作流命令：

```bash
npm run gate:prd -- <PRODUCT.md>                                     # Gate 1: 轻量 PRD 机检
npm run query -- --surface tool --with-patterns --with-recipes --vanilla-only  # Gate 2: 按场景联合查三库
npm run color -- --derive "#1D4ED8" --mode both                      # Gate 2: 生成 9+6 双层 OKLCH Token
npm run gate:ui -- <target.html> --strict-tokens --offline           # Gate 3: G00-G19 双视口/暗色/弹窗机检
npm run review:pack -- --target <target.html> --project <dir>        # Gate 5: 生成无上下文盲审素材包
```

---

## 给 Agent 的阅读顺序（分层结构）

1. `overview/design-work-system-overview.md`——体系总览：四层架构、统一五步门禁流水线与治理闭环。
2. `master/design-system-master_v3.0.md`——**体系总纲现行版**：五步门禁流程、四级分级（L0 / L1a / L1b / L2）、单项目 PRD/视觉模板（`master/templates/`）、双层 15 槽 `:root` Token 契约、成对+锚定盲审与周五量化复盘。（`v2.3.md` / `v2.2.md` 为历史存档。）
3. `contract/`——判断与观测层：
   - `design-contract.md`——**设计契约，全部设计判断的正本**（≤95 行 / ≤4,500 字，当前 62 行）。与其他文件冲突时以契约为准（kk 当场指令除外）。
   - `design-anti-examples.md`——反例库：被否决过的手法清单，命中即不许交付。
   - `design-lessons.md`——教训活跃缓冲区（上限 80 行，周五复盘分流）。
   - `anchors/`——盲审反例锚点（仅存已否决反例图，不放好样张防趋同；无图时自动降级）。
   - `metrics-ledger.jsonl`——交付复盘观测账本（供 `tools/weekly-report.mjs` 统计与回填）。
   - `archive/`——已晋升教训的历史归档，只查不读。
4. `skills/SKILLS-ROUTING.md`——**技能路由总表**：常驻流水线直接读取 `skills/runtime/`（`step1-direction.md` / `step4-semantic-review.md`）无冲突编译卡；调用流水线外技能前先读路由表与同目录 `LOCAL-NOTE.md`。
5. `tools/prd-gate.mjs`——**Gate 1 · 轻量设计 PRD 确定性机检门**：按 `L1a / L1b / L2` 分级拦截未填占位符、空泛套话词、缺失 `REQ-*` / `Done When` / `No-Gos` / `Rabbit Holes` 与未达标体检项。
6. `tools/seed-direction.mjs`——**Gate 2 · 外部随机方向发散器**：为 L1b/L2 生成 2–3 组正交候选方向（强制 ≥3 项视觉轴分化、色彩去重、内置契约硬禁区过滤，支持 `--type`、`--seed` 与 `--json`）。
7. `tools/design-gate.mjs`——**Gate 3 · 前置确定性机检门（v3.1）**：三层分流检查 `G00`–`G19`（P0 焦环真聚焦/对比度/压图/横向溢出/无障碍名/图片拉伸/离线字体；P1 Token 缺失/字重/行宽/输入框 `<16px`/Emoji/卡片嵌套/`24×24px` 触控靶标/`tabular-nums` 等；Advisory 彩度/绿黄底/深色带/字号圆角/模糊），含隐藏 `<dialog>`/`[popover]` 展开扫描与暗色模式自动复测。
8. `tools/blind-review-pack.mjs` + `tools/weekly-report.mjs`——**校准盲审与观测账本**：一键生成无上下文盲审截图/成对拼图与 `≤30` 行标尺指令包；`weekly-report.mjs` 写入 `contract/metrics-ledger.jsonl` 并计算周五 4 指标。
9. `tools/color-tool.mjs` + `tools/asset-tool.mjs` + `tools/ego-flow-workflow.md`——**色彩与资产工具链**：`color-tool.mjs` 输出标准 9+6 双层 15 槽 `oklch()` Token（支持亮/暗双模与潘通 ΔE 2000 匹配）；`asset-tool.mjs` 集成 `sharp` / `svgo` / `vtracer` / `fonttools`；`ego-flow-workflow.md` 提供静默生图流程规范。
10. `patterns/`——已验证 UI 模式库（11 条，含 5 条 Playwright 全绿验证的 B 端高密度模式）与含 `surface`/`used_in` 字段的机读索引 `patterns/index.json`。
11. `research/`——做法卡 78 张及机读索引 `research/recipes-index.json`（25 张支持零依赖 HTML/CSS/WAAPI 落地，含 15 张 `vanilla_ready` 双轨升级；17 张高危装饰卡默认屏蔽）、配色调研与学习素材池状态表。
12. `aesthetics/`——**审美经验与原语库**：22 站源码参考目录（`showcase-catalog.md` / `index.json`）、18 条场景化可迁移启发式（`heuristics.json` v2.1，由 `tools/query-aesthetics.mjs --surface --with-patterns --with-recipes` 跨三库联合召回与回写）、6 份单文件离线原语（`primitives/`）、8 份拆解笔记（`notes/`）及自动学习目录（`auto-learn/` + `tools/auto-learn.mjs`），配套 `tools/aesthetics-lint.mjs`（`L01`–`L10`）与自动化回归套件。
13. `archive/`——已降级封存的冲突外部技能原件（如 `archive/skills-demoted/taste-skill/`），仅作溯源留档，避免污染活跃技能上下文。

---

## 仓库工程规范与 CI

- **换行与编码**：由 [`.gitattributes`](.gitattributes) 与 [`.editorconfig`](.editorconfig) 统一为 `UTF-8` + `LF` + 2 空格缩进，二进制图片显式标记为 `binary`。
- **持续集成**：[`.github/workflows/ci.yml`](.github/workflows/ci.yml) 在每次推送或 PR 到 `main` 时自动执行 `npm ci && npm run check`。
- **Gate 3 降级运行**：本地已安装 Playwright 时 `design-gate.mjs` 自动运行双视口＋隐藏弹窗＋暗色复测；无浏览器环境自动降级为 `--static` 静态引擎（支持 `--inject` 注入脚本）。

---

## 未收录（已由 `.gitignore` 规范排除）

- `deliverables/`、`lianxi/`——本地业务交付物、实战练习工程与过程录屏 GIF（保持本仓库纯设计体系、轻量可克隆）
- `node_modules/`、`.blind-review-pack/`、`*.tmp`、`*.log`、`.env*`——依赖、盲审临时包与环境敏感文件
- `impeccable` 96MB 工具本体（独立开源仓库）、Open Design 大体积二进制存档及已清退技能（如 `local_self_hosted_fonts`）

---

## 许可说明

`skills/` 下多个技能为第三方开源作品（MIT / Apache-2.0 / CC BY 等），各自的 LICENSE 与署名文件均原样保留，权利归原作者。kk 自有文档与工具链（`aesthetics/`、`contract/`、`master/`、`overview/`、`patterns/`、`research/`、`tools/`）为其个人工作规范。
