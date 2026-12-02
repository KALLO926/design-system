# LIM DESIGN（v3.2）

kk 的个人设计工作体系（**LIM DESIGN**）纯体系仓库，供 AI Agent 与工程流水线直接读取和校验。体系由两大模块与共享中枢构成：
- **LIM DESIGN（核心设计交付体系）**：单项目 `PRODUCT.md` + `DESIGN.md` 独立定调、双层 15-Token OKLCH 接口、统一五步门禁流水线（`prd-gate` → 先空手立意＋`--mode craft` 调手艺 → `design-gate G00–G19` → `step4` 设计师四问 → 校准盲审）与去冲突运行时编译卡（`skills/runtime/`），负责**保工程下限与体验稳定**。
- **LIM DESIGN LEARN（按需取证与资产沉淀体系）**：默认**按需触发**（项目遇到缺口或用户点名时定向启动，停用日常空转堆料），双轨沉淀组件模式（`patterns/`）与去皮肤化原理/原语（`aesthetics/`）。

> 本仓库**只收录设计体系本体**（规范、模板、模式库、做法卡、审美经验与确定性门禁工具链），不包含业务交付物、练习工程或第三方网站临摹副本；Agent 入口见 [AGENTS.md](AGENTS.md)，版本演进见 [CHANGELOG.md](CHANGELOG.md)。

---

## 快速开始与一键自检

环境要求：Node.js `>= 20`（安装依赖后即可离线运行全部门禁与测试；Playwright 可选，缺省自动回退静态校验）。

```bash
npm ci                       # 安装 culori / sharp / svgo
npm run check                # 一键运行全量门禁（repo-lint + aesthetics-lint + test + verify:v31）
npm run report -- --summary  # 查看实时资产盘点与复盘 4 项量化指标
```

常用工作流命令（全部脚本说明见 [tools/README.md](tools/README.md)）：

```bash
npm run gate:prd -- <PRODUCT.md>                                                             # Gate 1: 轻量 PRD 机检
npm run query -- --mode craft --surface tool --with-patterns --with-recipes --vanilla-only   # Gate 2: 去皮肤跨三库联合查
npm run color -- --derive "#1D4ED8" --mode both                                              # Gate 2: 9+6 双层 OKLCH Token
npm run gate:ui -- <target.html> --strict-tokens --offline                                   # Gate 3: G00-G19 双视口/暗色/弹窗机检
npm run review:pack -- --target <target.html> --project <dir>                                # Gate 5: 无上下文盲审素材包
```

---

## 给 Agent 的阅读顺序（分层结构）

1. `AGENTS.md`——AI Agent 快速入口：必读顺序、三库选型速查与提交硬门禁。
2. `overview/design-work-system-overview.md`——体系总览：四层架构、统一五步门禁流水线与治理闭环。
3. `master/design-system-master.md`——**体系总纲现行正本**：五步门禁流程、四级分级（L0 / L1a / L1b / L2）、单项目 PRD/视觉模板（`master/templates/`）、双层 15 槽 `:root` Token 契约、成对+锚定盲审与周五量化复盘。（历史旧版统一归档在 `archive/master/`。）
4. `contract/`——判断与观测层：
   - `design-contract.md`——**设计契约，全部设计判断的正本**（≤95 行 / ≤4,500 字）。与其他文件冲突时以契约为准（kk 当场指令除外）。
   - `design-anti-examples.md`——反例库：被否决过的手法清单，命中即不许交付。
   - `design-lessons.md`——教训活跃缓冲区（上限 80 行，周五复盘分流）。
   - `anchors/`——盲审反例锚点（仅存已否决反例图，不放好样张防趋同；无图时自动降级）。
   - `metrics-ledger.jsonl`——交付复盘观测账本（供 `tools/weekly-report.mjs` 统计与回填）。
   - `archive/`——已晋升教训的历史归档，只查不读。
5. `skills/SKILLS-ROUTING.md`——**技能路由总表**：常驻流水线直接读取 `skills/runtime/`（`step1-direction.md` / `step4-semantic-review.md`）无冲突编译卡；调用流水线外技能前先读路由表与同目录 `LOCAL-NOTE.md`。
6. `tools/`——**确定性工具链**（详见 `tools/README.md`）：覆盖 `prd-gate`、`seed-direction`、`color-tool`、`asset-tool`、`design-gate`、`blind-review-pack`、`weekly-report`、`query-aesthetics`、`repo-lint`、`aesthetics-lint` 及回归测试套件。
7. `patterns/`——**生产级已验证 UI 模式库**：常规组件与 B 端高密度标准件及机读索引 `patterns/index.json`（含 `surface`/`used_in`）。
8. `research/`——**动效配方与调研库**：`research/component-recipes.md` 与 `research/recipes-index.json`（含原生 CSS/WAAPI 双轨与高危装饰默认屏蔽）、配色调研与选材池。
9. `aesthetics/`——**审美经验与交互原语库**：公开源码参考目录（`showcase-catalog.md` / `index.json`）、场景化可迁移启发式（`heuristics.json`）、离线单文件原语（`primitives/`）、拆解笔记（`notes/`）及视觉切片（`archetypes/`）。实时数量统一运行 `npm run report -- --summary` 查看。
10. `archive/`——历史归档区：集中存放历史旧版总纲（`archive/master/`）与已降级封存的冲突技能原件（`archive/skills-demoted/`），避免污染现行工作区上下文。

---

## 仓库工程规范与 CI

- **换行与编码**：由 [`.gitattributes`](.gitattributes) 与 [`.editorconfig`](.editorconfig) 统一为 `UTF-8` + `LF` + 2 空格缩进，二进制图片显式标为 `binary`。
- **持续集成与防回归**：[`.github/workflows/ci.yml`](.github/workflows/ci.yml) 在每次推送或 PR 到 `main` 时自动执行 `npm ci && npm run check`（含 `repo-lint` 拦截本机隐私路径与非体系目录入库）。
- **Gate 3 降级运行**：本地已装 Playwright 时 `design-gate.mjs` 自动运行双视口＋隐藏弹窗＋暗色复测；无浏览器环境自动降级为 `--static` 静态引擎（支持 `--inject` 注入脚本）。

---

## 未收录（已由 `.gitignore` 规范排除）

- `deliverables/`、`lianxi/`、`replicas/`、`forensics/`——本地业务交付物、实战练习工程、第三方整页临摹副本与原始抓包缓存（保持本仓库纯设计体系、轻量可克隆）
- `node_modules/`、`.blind-review-pack/`、`*.tmp`、`*.log`、`.env*`——依赖、盲审临时包与环境敏感文件
- `impeccable` 96MB 工具本体（独立开源仓库）、Open Design 大体积二进制存档及已清退技能（如 `local_self_hosted_fonts`）

---

## 许可说明

`skills/` 下多个技能为第三方开源作品（MIT / Apache-2.0 / CC BY 等），各自署名与原文件归原作者所有。kk 自有文档与工具链（`aesthetics/`、`contract/`、`master/`、`overview/`、`patterns/`、`research/`、`tools/`）为其个人设计工作体系规范。
