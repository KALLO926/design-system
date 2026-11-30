# AGENTS.md — LIM DESIGN 仓库智能体入口约定

本仓库为 **纯设计体系正本（Pure Design System Repository）**，严禁将业务交付物、练习页面、第三方整页临摹或本机绝对路径提交入库。

## 1. 必读顺序（按需加载）
1. **每次任务必读**：`contract/design-contract.md`（唯一判断正本）与 `contract/design-anti-examples.md`（否决红线）。
2. **执行流水线（Gate 1–5）**：`skills/runtime/step1-direction.md` → `master/templates/starter-compliance.css` → `skills/runtime/step4-semantic-review.md`；完整分级与规则见 `master/design-system-master.md`。
3. **调用流水线外第三方技能前**：先读 `skills/SKILLS-ROUTING.md` 及同目录 `LOCAL-NOTE.md`。

## 2. 三库选型速查（别走错目录）
- **常规生产组件 / B 端表单 / 表格 / 抽屉 / 命令面板** → 查 `patterns/`（索引 `patterns/index.json`）
- **微交互与动效机制（滚动进度、开关、滑块、Toast、数字滚动）** → 查 `research/component-recipes.md`（索引 `research/recipes-index.json`）
- **跨题材审美决策、视觉骨架与物理交互原语** → 查 `aesthetics/`（通过 `npm run query -- --surface <showcase|tool> --with-patterns --with-recipes` 一次跨三库检索）

## 3. 仓库边界与提交硬门禁
- **严禁入库目录**（已写入 `.gitignore`）：`deliverables/`、`lianxi/`、`replicas/`、`forensics/`、`.blind-review-pack/`。
- **严禁写入本机路径**：所有文档与脚本禁止写入个人用户目录绝对路径或硬编码本地盘符路径（由 `npm run lint:repo` 自动拦截）。
- **文档不硬写动态计数**：实时资产数量统一通过 `npm run report -- --summary` 查看，不在入口文档抄死数字。
- **修改体系后必跑全检**：`npm run check`（依次执行 `repo-lint` + `aesthetics-lint` + `test` + `verify:v31`，全部零报错方可提交）。
