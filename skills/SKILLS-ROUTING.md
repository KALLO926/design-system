# LIM DESIGN 技能路由与冲突覆写总表（SKILLS-ROUTING · v3.2）

日常任务从 [LIM DESIGN 主技能](lim-design/SKILL.md) 进入。完整门禁见 [体系总纲](../master/design-system-master.md)。选择专项技能时先读此表和对应的 `LOCAL-NOTE.md`，冲突以设计契约为准。

## 一、 按需触发或专项技能（须配备 `LOCAL-NOTE.md`）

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

## 二、已移出默认流水线 / 降级 / 归档清理

| 技能 | 现行状态 | 原因与处理 |
|---|---|---|
| `taste-skill` | **移出常驻（死重已归档）** | 与契约 4 处正面冲突（PPT/绿沙底/随机发牌/Stop Hook）；冗余大体积文件移至 `archive/skills-demoted/taste-skill/`，活跃区仅留文案参考 `copy-voice`/`copy-tells`/`copy-moves` 与 `LOCAL-NOTE.md` |
| `ui-ux-pro-max` | **移出常驻（点名查词典）** | 两次配色翻车；禁用 `--design-system` 与 `MASTER.md`，仅按需查 `--domain ux/chart/icons` |
| `web-design-guidelines` | **已由 `better-interface` 吸收（备查）** | 70%+ 与 `better-interface` 重合且含远端拉取/`Title Case` 冲突；已归档或只读本地 `command.md` |
| `local_self_hosted_fonts` | **已清退** | 与契约离线降级系统栈相反（2026-11-25 清退） |
