# LIM DESIGN（v3.2）

LIM DESIGN 是供 Agent 与工程流水线使用的个人设计体系。设计交付按项目需求定调，按需学习沉淀可复用模式、原理与动效做法。仓库收录体系规范、模板、资产与工具链。

从 [LIM DESIGN 主技能](skills/lim-design/SKILL.md) 开始。仓库约定见 [AGENTS.md](AGENTS.md)，模块关系见 [体系总览](overview/design-work-system-overview.md)，完整流程见 [体系总纲](master/design-system-master.md)。

## 快速开始与一键自检

环境要求为 Node.js `>= 20`。快速检查安装 npm 依赖即可运行，完整回归还需安装 Playwright 的 Chromium。

```bash
npm ci
npx playwright install chromium  # 首次运行浏览器回归前安装
npm run check:fast               # 仓库、资产和非浏览器回归
npm run check                    # 快速检查 + 必跑浏览器回归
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

## 查找并运行模式

```sh
npm run --silent query -- --mode craft --surface tool --stage step3-code --with-patterns --query "高密度数据表排序" --json
npm run --silent pattern:example -- data-table-dense > /tmp/lim-table.html
npm run gate:ui -- /tmp/lim-table.html --strict-tokens --offline --require-browser
```

查询返回适用条件、示例入口、浏览器检查范围和项目证据。复盘入口与更正方法见 [工具手册](tools/README.md)。

## 仓库工程规范与 CI

- **换行与编码**：由 [`.gitattributes`](.gitattributes) 与 [`.editorconfig`](.editorconfig) 统一为 `UTF-8` + `LF` + 2 空格缩进，二进制图片显式标为 `binary`。
- **持续集成与防回归**：[`.github/workflows/ci.yml`](.github/workflows/ci.yml) 在每次推送或 PR 到 `main` 时分别执行快速检查和 Chromium 浏览器回归，浏览器缺失会使该任务失败。
- **Gate 3 降级运行**：本地已装 Playwright 和 Chromium 时 `design-gate.mjs` 自动运行双视口＋隐藏弹窗＋暗色复测；本地 HTML 可用 `--static`，需要确认真实浏览器验收时加 `--require-browser`。

---

## 未收录（已由 `.gitignore` 规范排除）

- `deliverables/`、`lianxi/`、`replicas/`、`forensics/`——本地业务交付物、实战练习工程、第三方整页临摹副本与原始抓包缓存（保持本仓库纯设计体系、轻量可克隆）
- `node_modules/`、`.blind-review-pack/`、`*.tmp`、`*.log`、`.env*`——依赖、盲审临时包与环境敏感文件
- `impeccable` 96MB 工具本体（独立开源仓库）、Open Design 大体积二进制存档及已清退技能（如 `local_self_hosted_fonts`）

---

## 许可说明

`skills/` 下多个技能为第三方开源作品（MIT / Apache-2.0 / CC BY 等），各自署名与原文件归原作者所有。kk 自有文档与工具链（`aesthetics/`、`contract/`、`master/`、`overview/`、`patterns/`、`research/`、`tools/`）为其个人设计工作体系规范。
