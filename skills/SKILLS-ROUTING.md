# LIM DESIGN 技能路由与冲突覆写总表（SKILLS-ROUTING · v3.2）

> **阅读原则**：常驻流水线按 **Gate 1–5** 顺序直接读取 `skills/runtime/` 编译卡与 `tools/` 脚本门禁；调用流水线外第三方技能前，必先读本表及同目录 `LOCAL-NOTE.md`。与 `contract/design-contract.md` 冲突时一律以契约为准。

---

## 一、统一五步门禁流水线（Gate 1–5 · LIM DESIGN 默认启用）

| 门禁步 | 入口文件 / 编译卡 / 工具 | 角色 | 职责与前置硬条件 |
|---|---|---|---|
| **Gate 1** | `master/templates/PRODUCT.template.md` ＋ `tools/prd-gate.mjs` | **轻量 PRD 与机检门** | L1a 填 1–3 节、L1b/L2 填全 8 节（Showcase/Tool 双轨）；**零 P0 `PASS`** 方可进入 Gate 2 |
| **Gate 2** | `skills/runtime/step1-direction.md` ＋ `query-aesthetics --mode craft` / `seed-direction` / `color-tool` / `asset-tool` / `ego-flow` | **空手立意、发散与视觉定调** | 先空手立意（枪毙默认壳与后台 UI 味）→ `--mode craft` 跨三库调手艺 → 正交发散 → 同源选片 → 落盘 `DESIGN.md`（无字剪影＋9+6 色板）→ **✋ 先做透首屏并带图/动图确认** |
| **Gate 3** | `master/templates/starter-compliance.css` ＋ `tools/design-gate.mjs`（辅以 `impeccable` / `unslop`） | **精工实现与确定性机检门** | 内联合规底板与 9+6 OKLCH Token（`--ds-border` 仅限交互控件）；运行 `design-gate` 三层分流 `G00`–`G19`（Playwright 双视口＋隐藏弹窗＋暗色态 / `--static`），**零 P0 放行** |
| **Gate 4** | `skills/runtime/step4-semantic-review.md` | **轻量语义审查编译卡** | 精简自 `better-interface`（吸收 `web-design-guidelines` 工程项、移除悬空转交），人工/Agent 只查机器查不出的 **6 项**语义问题（含去壳与去后台 UI 味「设计师四问」）；L2 疑难按需下钻 `better-interface/references/` |
| **Gate 5** | 无过程上下文盲审子 Agent ＋ `blind-review-pack` ＋ `weekly-report` ＋ `contract/anchors/` | **受控校准盲审与回流** | L1b/L2 方向切片走 `(A,B)/(B,A)` 成对比较；交付走盲读反推＋硬红线二值＋首屏延续核对（≤3 轮）；战后跑 `weekly-report.mjs --record` 入账并回填 `validated_in` / `used_in` |

---

## 二、流水线外 · 按需触发或专项技能（须配备 `LOCAL-NOTE.md`）

| 技能 | 定位 | 关键覆写（详见各自 `LOCAL-NOTE.md`） |
|---|---|---|
| `ui-pattern-learner` | **LIM DESIGN LEARN 组件模式线**（按需触发，停用日常空转） | 负责 `patterns/` 生产级组件/区块模式沉淀；Step 5 第 6 节纯净代码强制回跑 `design-gate.mjs` 校验，并同步更新 `patterns/index.json` |
| `unslop`（完整 9-pass） | 去 AI 味专项改造 | 点名触发；不覆盖契约配色、禁止纸面风与单文件中文系统栈规则 |
| `impeccable`（全命令模式） | 后台/重构/多模式专项 | 仅点名或复杂后台 Operate/Read 重设计时按需调子命令 |
| `prototype`（`emilkowalski/prototype`） | 多方向可视化原型探索 | L1b/L2 方向发散按需触发；使用项目 `DESIGN.md` Token，禁止为展示换皮 |
| `make-interfaces-feel-better` | UI 细节手感与精致度精修 | 布局就绪后点名触发；禁止用无对比度浅阴影替代 `>=3:1` 交互边框 |
| `oklch-skill` | OKLCH 配色参考 | 配合 `tools/color-tool.mjs` 构建单项目 9+6 Token，不得突破契约 `C<=0.02` 底面规范（无依据时） |
| `gsap` | 复杂滚动/时间轴动效 | 点名触发；须遵守契约“全站唯一缓动性格”、`<=0.5s` 状态动效与 `prefers-reduced-motion` |
| `emil-design-eng` | 界面质感与交互手感 | 点名触发；按契约单缓动与禁用不叠加多重对比降级，交付动效配动图 |
| `emil-motion` | Emil 动效组（9 合 1） | 点名参考，路由见其 `SKILL.md`；禁止超长非叙事入场与多性格混用 |
| `continuous-motion-audit` | 存量应用连续过渡动效优化（Web/桌面/移动端） | 按需点名触发；先盘点输出 ≤10 处割裂跳变清单、人工挑号后逐项改造；常规状态守契约 `<=0.5s`（桌面端 2/3 时长、不缩整窗）、错峰防重影、可打断且配 `prefers-reduced-motion` |
| `gemini-web-agent`（全局 · Google Flow） | 专属主视觉生图（0 点数 2K） | 走 EGO Lite 静默工作流（`tools/ego-flow-workflow.md` + `tools/ego-flow-check.mjs`），接力本地 429 限流 |
| `yu-apple-design` | 宇苹果风格网页参考包 | 仅点名启用，不作任何项目默认皮肤 |
| `claude-skill-web-clone` | 网站复刻专项 | 点名触发；禁抄第三方受版权商标/外链资产到自主品牌项目 |
| `local-anatomy` | 术语/机制交互式等距图 | 点名解释原理任务触发；禁止用作产品首屏商业装饰 |
| `frontend-design` | Step 1 上游原件保留 | 已编译入 `skills/runtime/step1-direction.md`，仅作升级溯源对照 |

---

## 三、已移出默认流水线 / 降级 / 归档清理

| 技能 | 现行状态 | 原因与处理 |
|---|---|---|
| `taste-skill` | **移出常驻（死重已归档）** | 与契约 4 处正面冲突（PPT/绿沙底/随机发牌/Stop Hook）；冗余大体积文件移至 `archive/skills-demoted/taste-skill/`，活跃区仅留文案参考 `copy-voice`/`copy-tells`/`copy-moves` 与 `LOCAL-NOTE.md` |
| `ui-ux-pro-max` | **移出常驻（点名查词典）** | 两次配色翻车；禁用 `--design-system` 与 `MASTER.md`，仅按需查 `--domain ux/chart/icons` |
| `web-design-guidelines` | **已由 `better-interface` 吸收（备查）** | 70%+ 与 `better-interface` 重合且含远端拉取/`Title Case` 冲突；已归档或只读本地 `command.md` |
| `local_self_hosted_fonts` | **已清退** | 与契约离线降级系统栈相反（2026-11-25 清退） |
