# 审美拆解笔记：Basement Studio（Awwwards SOTD / Developer Award）暗黑新粗野双模工作台与全幅字标

- **日期**：2026-11-29
- **在线预览**：https://basement.studio/
- **源码入口**：站内实时四屏截图 + 编译样式表与 DOM 几何量测
- **技术栈**：纯黑 OLED 画布 + `38px` 微型网格顶栏 + 国际安全橙（`#FF4D00`）单点信号 + 真实可切换 `HUMAN | MACHINE` 双视图 + 四角定位点（`.with-dots`）伙伴矩阵 + 非对称三区作品行与定制等宽悬浮光标 + 全幅拉伸巨型 SVG 尾标
- **题材语境**：Showcase / Engineering Studio & Frontier Tech Lab
- **本次学习层级**：当代暗黑新粗野视觉架构 + 人机双模交互原语

---

## 0. 视觉原图取证与反常识淘汰门（2026-11-29 强制必填）

- **原站视觉截图路径**（主 Agent 已亲自 `read_file` 审阅并导出 `<35KB` 构图切片）：
  - 第 1 幕（暗黑 3D 工作室首屏 + 底部 `HUMAN | MACHINE` 胶囊）：`aesthetics/archetypes/basement-brutalist-dual-mode/slice-act1-studio-hero.webp`
  - 第 2 幕（87px 极紧行高宣言 + 四角定位点 6 列矩阵）：`aesthetics/archetypes/basement-brutalist-dual-mode/slice-act2-manifesto-dots.webp`
  - 第 3 幕（非对称 3 区作品行 + 定制等宽悬浮光标）：`aesthetics/archetypes/basement-brutalist-dual-mode/slice-act3-asymmetric-projects.webp`
- **反常识自检（核心增量证明）**：
  - 普通 AI 做暗黑科技官网必滑向深蓝紫渐变、弥散发光圆角卡与居中 3 列特性。Basement Studio 用「纯 OLED 黑 `#000000` + 柔化 `#E6E6E6` 防眩光白字 + 不到 2% 面积的 `PANTONE 165 C` 国际安全橙 + 0.90 极紧行高 `-0.04em` 粗体宣言 + 四角 2px 定位点矩阵 + 真实可切换的 `HUMAN | MACHINE` 机器 JSON 视图 + 11 倍字阶差全幅拉伸 SVG 尾标」建立出极强的前沿工程实验室辨识度。
- **视觉主角还原方案**：通过 Google Flow（`Nano Banana 2.1` `x1` 0 点数高清）为跨题材命题「ORBITAL FOUNDRY 商业航天推进器与星载算力实验室」专属生成 3 张 `1376×768` 高质感主视觉（夜间碳纤维卫星与橙光遥测控制台实验室、纯黑 3D 打印钛合金火箭喷口粒子羽流、日光石材星载控制终端），经 `asset-tool.mjs` 压缩内联。

---

## 1. 第一眼判断（看原图后、看源码前）

- **唯一视觉重心**：首屏不放任何大标题和 CTA 按钮，用整屏暗黑工业实验室实景 + 中心一抹橙光控制终端直接立住品牌气场，只留顶部 `38px` 极细导航条和底部居中 `HUMAN | MACHINE` 模式切换胶囊。
- **空间与滚动节奏**：100vh 暗黑实景首屏 → 86px 极紧行高宣言 + 四角定位点 6 列矩阵 → 非对称 `7:3:2` 三区作品行（暗黑喷口与亮白平板形成强烈明暗节拍）→ 全幅贴边 `ORBITAL.26` 巨型尾标收口。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式 | 正确复刻路径 |
|---|---|---|
| 夜间暗黑实验室全屏主视觉与任务媒体图 | WebGL 3D 场景 / 高反差产品摄影 | Flow 同源暗黑航天实验室实景 + 钛合金喷口单色粒子羽流 + 亮白石材终端（明暗交替节拍） |
| 四角 `2px` 定位点矩阵（`.with-dots`） | 纯 CSS 4 层 `linear-gradient` 定位点 + `1px` 低透明边框 | 100% 代码层零图片纯 CSS 复刻 |
| `HUMAN \| MACHINE` 双视图切换与悬浮光标 | 底部固定胶囊切换人类视觉页与机器可读 JSON 规范页（含 `steps(6)` 闪烁过渡）+ 指针跟随 `[Inspect ...]` 等宽光标 | 100% 原生 JS/CSS 复刻，支持 `prefers-reduced-motion` |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（经 `tools/color-tool.mjs` 核验）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 主画布 (`bg-page`) | `PANTONE Black 6 C`（纯 OLED 黑） | `86%` | `#000000` |
  | 柔化主文字 (`text-primary`) | `PANTONE 663 C`（柔化浅灰白） | `7%` | `#E6E6E6`（ΔE=2.87，避免纯白在黑底产生眩光晕边） |
  | 次级大字与说明 (`ink-secondary`) | `PANTONE 427 C` | `4%` | `#C4C4C4`（ΔE=3.82） |
  | 弱辅助与细线 (`text-muted`) | `PANTONE Cool Gray 9 C` | `1.5%` | `#9A9A9A`（vs `#000` `7.4:1`）+ `rgba(230,230,230,0.16)` 细线 |
  | 唯一高信号强调色 (`accent`) | `PANTONE 165 C`（国际安全橙） | `1.5%` | `#FF4D00`（ΔE=4.6，仅用于在线圆点、活跃 `HUMAN` 态与悬浮光标框） |

## 4. 契约过滤（对照 `contract/design-contract.md`）

- 剔除了原站口语脏词与低对比 `#757575` 弱灰，收紧至 `#9A9A9A`（对比度 `7.4:1`），补齐顶栏触控高度与 `128px` 页脚底部余量防止悬浮胶囊遮挡链接，通过 `design-gate --strict-tokens --offline` 零 P0 / 零 P1 校验。

## 5. 转化为可复用四元知识包（已入 `aesthetics/heuristics.json`）

- **ID**：`basement-oled-brutalist-dual-mode-foundry`（`step1-direction` / `layout-rhythm` / `asset-plus-code`）
- **单文件可执行原语**：`aesthetics/primitives/basement-brutalist-dual-mode.html`

---

## 6. 学前 vs 学后视觉 A/B 盲比考核（强制必填）

- **全新跨题材考题**：`ORBITAL FOUNDRY` 商业航天推进器与星载算力实验室官网
- **视觉实拍证据**：
  - 首屏暗黑实验室与 `HUMAN | MACHINE` 胶囊：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_bsmnt_hero.png`
  - 非对称作品行与 `[Inspect Valkyrie-9]` 悬浮光标：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_bsmnt_missions.png`
  - 全幅 `ORBITAL.26` 尾标：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_bsmnt_footer.png`
  - 真实 `MACHINE` 机器视图切换：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_bsmnt_machine.png`
- **无上下文视觉盲比结论**：`PASS`（无上下文 Awwwards 评审打分 **8.5 / 10 PASS**，验证悬浮光标、人机双视图切换与全幅尾标全部达标；已按评审建议将页脚底部留白加至 `128px` 避免与悬浮胶囊贴近）。
- **2026-11-30 字体真实加载与真动效深度重构补验**：
  - 通过 `tools/asset-tool.mjs --subset-font` 内联开源可变字体 `SpaceGrotesk`（12.9 KB）与 `JetBrainsMono`（30.5 KB）WOFF2，零系统字体回退；`design-gate.mjs` 新增 **`G20`** 门禁校验实测 `displayFontLoaded: { family: "SpaceGrotesk", loaded: true }`，桌面与移动端均 **0 P0 / 0 P1**。
  - 补齐 6 项真实交互与动效：首屏 3D 透视视差 + 实时 HUD 坐标、NumberFlow 式纵向滚轮数字、`Telemetry (5)` 实时遥测浮层 + Web Audio 5 柱均衡器、作品行弹簧滞后光标 + `<dialog>` 任务检视抽屉与试车推力实时滑块、`ORBITAL.26` 非压缩真字体尾标，以及 **15 帧像素块 Canvas 快门擦除**切入 `MACHINE` 多端点 JSON 视图。
  - **可播放动效实录证据（GIF）**：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\orbital_motion_proof.gif`（Playwright 实录 22 帧交互全链路）。
