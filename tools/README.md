# tools/ · 确定性门禁与辅助工具链索引

本目录所有脚本均运行于 Node.js `>= 20`（大部分零外部依赖，色彩/图片/视觉对比复用根目录 `culori` / `sharp` / `svgo` 及可选 Playwright）。

## 1. LIM DESIGN · 五步门禁核心（Gate 1–5）

| 脚本 | 对应 npm 命令 | 职责 | 退出码约定 |
|---|---|---|---|
| `prd-gate.mjs` | `npm run gate:prd -- <PRODUCT.md>` | Gate 1 轻量 PRD 确定性机检（按 L1a/L1b/L2 校验占位符、空泛词、`REQ-*`、No-Gos 与硬体检） | `0` PASS / `1` FAIL |
| `design-gate.mjs` | `npm run gate:ui -- <html\|url> [--strict-tokens] [--offline]` | Gate 3 确定性 UI 机检（`G00`–`G19` 双视口、真聚焦、遮罩对比、隐藏弹窗与暗色复测；无浏览器自动降级 `--static`） | `0` PASS / `1` FAIL |
| `blind-review-pack.mjs` | `npm run review:pack -- --target <html> --project <dir>` | Gate 5 盲审素材打包（单页截图或 `--pair` 位置交换拼接图 + ≤30 行无污染标尺指令） | `0` 成功 / `1` 失败 |
| `weekly-report.mjs` | `npm run report -- --summary \| --record ...` | Gate 5 复盘入账 `contract/metrics-ledger.jsonl`、自动回填 `validated_in`/`used_in` 并计算 4 项量化指标 | `0` 成功 / `1` 参数或校验失败 |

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
| `repo-lint.mjs` | `npm run lint:repo` | 校验零本机隐私路径、纯体系 `.gitignore` 边界、`package.json` 脚本完整性、自有文档零死链与原语体积护栏 |
| `aesthetics-lint.mjs` | `npm run lint` | 校验 `aesthetics/` 资产完整性（`L01`–`L10`） |
| `test-learning-system.mjs` | `npm test` | 学习与检索引擎五轮正向/负向对抗、召回基准、回写幂等与沙盒测试 |
| `verify-v31-suite.mjs` | `npm run verify:v31` | 账本统计、三库场景与 `--mode craft` 检索、B 端模式与原生做法卡 Playwright 实测套件 |

> 一键执行全量门禁：`npm run check`（`lint:repo` → `lint` → `test` → `verify:v31`）。
