# AGENTS.md — LIM DESIGN 仓库智能体入口约定

本仓库为 **纯设计体系正本（Pure Design System Repository）**，严禁将业务交付物、练习页面、第三方整页临摹或本机绝对路径提交入库。

## 1. 必读顺序（按需加载）
1. **每次任务必读**：`contract/design-contract.md`（唯一判断正本）与 `contract/design-anti-examples.md`（否决红线）。
2. **执行流水线（Gate 1–5）**：`skills/runtime/step1-direction.md` → `master/templates/starter-compliance.css` → `skills/runtime/step4-semantic-review.md`；完整分级与规则见 `master/design-system-master.md`。
3. **调用流水线外第三方技能前**：先读 `skills/SKILLS-ROUTING.md` 及同目录 `LOCAL-NOTE.md`。

## 2. 双模块与三库选型速查（别走错目录）
- **LIM DESIGN（设计交付引擎）**：核心规范 `contract/` + `master/`、运行时编译卡 `skills/runtime/`、门禁工具链 `tools/`。
- **LIM DESIGN LEARN（按需学习引擎）**：默认按需触发（停用日常空转堆料），双轨沉淀：
  - **组件/模式级（`patterns/`）**：由 `skills/ui-pattern-learner/SKILL.md` 负责，产出经 `design-gate` 验证的生产组件与 B 端表单/表格/抽屉/命令面板（索引 `patterns/index.json`）；
  - **原理/手法/原语级（`aesthetics/`）**：由 `forensic-extract` / `replica-diff` / `query-aesthetics` 负责，沉淀去皮肤化底层原理与离线物理交互原语；原创项目通过 `npm run query -- --mode craft --surface <showcase|tool> --with-patterns --with-recipes` 一次跨三库检索；
  - **微交互与动效配方**：查 `research/component-recipes.md`（索引 `research/recipes-index.json`）。

## 3. 仓库边界与提交硬门禁
- **严禁入库目录**（已写入 `.gitignore`）：`deliverables/`、`lianxi/`、`replicas/`、`forensics/`、`.blind-review-pack/`。
- **严禁写入本机路径**：所有文档与脚本禁止写入个人用户目录绝对路径或硬编码本地盘符路径（由 `npm run lint:repo` 自动拦截）。
- **文档不硬写动态计数**：实时资产数量统一通过 `npm run report -- --summary` 查看，不在入口文档抄死数字。
- **修改体系后必跑全检**：`npm run check`（依次执行 `repo-lint` + `aesthetics-lint` + `test` + `verify:v31`，全部零报错方可提交）。

## 4. 能力边界与务实协作规范（定版）
- **明确本库定位（保下限与工程稳定）**：本仓库负责兜住工程质量（离线字体、零溢出、对比度、焦点环、零控制台报错、`patterns/` 常规组件与清晰原型），**不负责**替代专业美术资产生产，也不指望靠堆砌文字经验条目自动获得人类设计师直觉。
- **停止空转堆料**：现有 `aesthetics/` 条目与反例库已足够覆盖常规校验，不再为了“学习积累”继续批量新增文字口诀或拆解笔记；工程门禁全绿仅代表无工程硬伤，不等于审美达标。
- **高颜值页面协作纪律**：① 真实视觉资产先行（真产品界面、实拍或统一画风生图），禁止拿 CSS 渐变方块冒充定制插画；② **先做透首屏并经用户确认，再向下铺展整页**，避免一次性闷头生成长页后整页返工；③ 布局分隔仅用 `--ds-border-subtle` 或留白，`--ds-border`（≥3:1）严格留给真实交互控件。
