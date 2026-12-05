# tools/ · 确定性门禁与辅助工具链索引

本目录所有脚本均运行于 Node.js `>= 20`（大部分零外部依赖，色彩/图片/视觉对比复用根目录 `culori` / `sharp` / `svgo` 及可选 Playwright）。

## 1. LIM DESIGN · 五步门禁核心（Gate 1–5）

| 脚本 | 对应 npm 命令 | 职责 | 退出码约定 |
|---|---|---|---|
| `prd-gate.mjs` | `npm run gate:prd -- <PRODUCT.md>` | Gate 1 轻量 PRD 确定性机检（按 L1a/L1b/L2 校验占位符、空泛词、`REQ-*`、No-Gos 与硬体检） | `0` PASS / `1` FAIL |
| `design-gate.mjs` | `npm run gate:ui -- <html\|url> [--strict-tokens] [--offline]` | Gate 3 确定性 UI 机检（`G00`–`G19` 双视口、真聚焦、遮罩对比、隐藏弹窗与暗色复测；无浏览器自动降级 `--static`） | `0` PASS / `1` FAIL |
| `blind-review-pack.mjs` | `npm run review:pack -- --target <html> --project <dir>` | Gate 5 盲审素材打包（单页截图或 `--pair` 位置交换拼接图 + ≤30 行无污染标尺指令） | `0` 成功 / `1` 失败 |
| `weekly-report.mjs` | `npm run report -- --summary \| --record ...` | Gate 5 入账、从有效记录汇总引用、验证证据、签收和复盘指标 | `0` 成功 / `1` 参数或校验失败 |

## 2. LIM DESIGN · 检索、发散与视觉派生（Gate 2）

| 脚本 | 对应 npm 命令 | 职责 |
|---|---|---|
| `query-aesthetics.mjs` | `npm run query -- --mode craft --surface tool --with-patterns --with-recipes [--vanilla-only]` | 跨 `aesthetics/heuristics.json` + `patterns/index.json` + `research/recipes-index.json` 联合检索与回写；`--mode craft` 自动过滤整站皮肤与同源限流，仅输出底层原理与手艺 |
| `seed-direction.mjs` | `npm run seed -- --count 2 --type showcase` | 外部正交方向发散器（强制 ≥3 轴分化、内置契约硬禁区过滤） |
| `color-tool.mjs` | `npm run color -- --derive "#1D4ED8" --mode both` | OKLCH 转换、WCAG 对比度、CIE ΔE 2000 潘通匹配与 9+6 双层 `:root` Token 一键派生 |
| `asset-tool.mjs` | `npm run asset -- --webp <in> --out <out>` | 单文件离线资产处理（WebP 压缩/DataURI、`vtracer` 矢量化、`svgo`、WOFF2 字体子集化） |
| `ego-flow-check.mjs` + `ego-flow-workflow.md` | `npm run flow:check` | EGO Lite 静默 Google Flow 登录态与点数巡检 |

## 3. LIM DESIGN LEARN · 按需取证与定向学习工具（日常定时默认暂停）

| 脚本 | 对应 npm 命令 | 职责 |
|---|---|---|
| `auto-learn.mjs` | `npm run learn:discover` / `npm run learn:pick` | 按需采风源发现、轮换选材与学习日志回写（仅用户显式开启时手动运行） |
| `forensic-extract.mjs` | `npm run learn:extract -- <url> --full` | Playwright + CDP 官网计算态样式、字体与坐标框抓取 |
| `replica-diff.mjs` | `npm run learn:diff -- <replica.html> <forensicsDir>` | 原站 vs 复刻页面坐标差值计算与上下视觉拼图 |

## 4. 仓库治理与自动化测试

| 脚本 | 对应 npm 命令 | 职责 |
|---|---|---|
| `repo-lint.mjs` | `npm run lint:repo` | 校验仓库边界、脚本与链接、原语体积、模式报告和索引一致性 |
| `aesthetics-lint.mjs` | `npm run lint` | 校验 `aesthetics/` 资产完整性（`L01`–`L10`） |
| `test-learning-system.mjs` | `npm test` | 学习与检索引擎五轮正向/负向对抗、召回基准、回写幂等与沙盒测试 |
| `verify-v31-suite.mjs` | `npm run verify:v31` | 账本、三库检索、Token 与配方索引回归，随后运行浏览器回归 |
| `verify-browser.mjs` | `npm run check:browser` | Playwright 双视口门禁及数据表、详情抽屉与原生配方交互实测 |

`npm run check` 依次执行 `npm run check:fast` 和 `npm run check:browser`。首次实测先运行 `npx playwright install chromium`。本机装有兼容的系统 Chromium 时，也可用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 指定其可执行文件。

## 5. 模式复用与验证证据

- `query --mode craft` 默认返回适用条件、原理、失效边界和可用示例。用 `--details` 展开实现，用 `--all` 查看研究案例。阶段过滤作用于三库，配方属于实现阶段 `step3-code`。
- `npm run --silent pattern:example -- <模式 ID>` 输出独立 HTML。重定向到项目工作区或临时文件即可运行。浏览器回归读取同一段代码。
- `report --record` 的 `--used-heuristics`、`--used-patterns`、`--used-recipes` 记录引用。通过 `--validated-heuristics` 或 `--validated-patterns` 指定已在项目验证的条目，并提供 `--evidence`。验证资产须在相应引用列表里。
- `--signoff pending|accepted|changes-requested` 单独记录用户验收状态。`--kk-first-pass` 保留首次评审结果。
- 用相同项目和版本重新提交完整记录可以更正。用 `report -- --retract <记录 ID>` 撤回，查询和统计随有效账本记录重算。`query --validate` 的显式经验验证同样写入账本，返回的 `recordId` 可用于撤回。
