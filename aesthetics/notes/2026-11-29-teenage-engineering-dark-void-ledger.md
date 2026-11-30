# 审美拆解笔记：Teenage Engineering 暗黑负空间水平细线字标与红光 LED 规格账本

- **日期**：2026-11-29
- **在线预览**：https://teenage.engineering/
- **源码入口**：站内实时视觉截图 + CSS Bundles（`root.CjpT3LAa.css`、`te013.EFV_ohh2.css`、`layout.DeChRR7W.css`）
- **技术栈**：纯黑无框画布 + CAD 线框图标导航 + 水平细线字标 + 真实影棚硬件摄影（WebP Base64 内联）+ 镂空描边大字 + 红光 7 段 LED 编号规格账本
- **题材语境**：Industrial Hardware Showcase / Instrument Launch
- **本次学习层级**：构图骨架与视觉张力 Layout & Tension + 真实资产融合 Asset-Plus-Code

---

## 0. 视觉原图取证与反常识淘汰门（2026-11-29 强制必填）

- **原站视觉截图路径**（主 Agent 已亲自 `read_file` 审图）：
  - 首屏暗黑负空间与水平细线字标：`C:\Users\14589\.gemini\antigravity\brain\4dc12a3a-e5e5-4299-8764-7f0f6364db93\browser_sandbox\screenshots\step_12_shot_1_hero_desktop.png`
  - 滚屏镂空大字 + 红光 LED 编号规格账本（`01–10`）：`C:\Users\14589\.gemini\antigravity\brain\4dc12a3a-e5e5-4299-8764-7f0f6364db93\browser_sandbox\screenshots\step_12_shot_2_scrolled_desktop.png`
  - 商店高留白实拍网格：`C:\Users\14589\.gemini\antigravity\brain\4dc12a3a-e5e5-4299-8764-7f0f6364db93\browser_sandbox\screenshots\step_28_shot_2_store_grid.png`
- **反常识自检（核心增量证明）**：
  - 如果不写本条经验，普通 AI 接到「精密工业硬件/光学仪器官网」需求时，**几乎必然滑向深蓝灰 SaaS 模板**（居中胶囊标签 + 蓝白渐变 H1 + 一段套话 + 两个圆角 CTA 按钮 + 3 列圆角特性卡片，见下方基线图 A）。
  - 本次真正超出 AI 先验常识的视觉增量是**整套工业仪器展陈语法**：① 顶栏用无底无框的 CAD 线框图符 + 竖排小字取代常规导航栏与圆角 CTA；② 首屏上方 50%+ 纯黑 `#000000` 负空间只放紧凑的**水平 1px 细线分隔字标块 + 紧贴底行的微缩双语参数**，零套话、零按钮，硬件实拍从屏幕下缘无接缝切入；③ 特性区彻底放弃 3 列卡片，改用**镂空描边大字标 + 单列窄幅 `01–08` 红光 LED 编号细线账本**压在暗化微距摄影底图之上。
- **视觉主角还原方案**：严禁再借「资产层」跳过硬件主角并用 5 行几何线框应付；本次通过 Wikimedia Commons CC 授权真实影棚摄影（`Leica Q2 Monochrom (black background)` 与 `Close-up of the objective lenses of a microscope`）经 `tools/asset-tool.mjs --webp --data-uri` 压缩内联至单文件 HTML，页脚完整署名。

---

## 1. 第一眼判断（看原图后、看源码前）

- **唯一视觉重心**：首屏用超过 55% 的纯黑 `#000000` 真空压迫视线，把注意力死死锁在「居中紧凑细线字标」和「下方切入的哑光黑色硬件本体」上，其余所有 UI 装饰清零。
- **空间与滚动节奏**：极度克制的纯黑静谧首屏 → 零缝隙全出血双联微距对比带 → 深暗微距底图上的镂空大字 + 红色 LED 单列规格账本，三段之间完全不靠卡片和渐变过渡，而靠尺度反差（微缩 12px 参数 vs 118px 镂空标）与明暗呼吸感推进。
- **它反掉了哪种平庸默认**：彻底反掉了 AI 默认的「深色科技蓝渐变 + 居中营销文案 + 双 CTA 按钮 + 3×2 圆角图标卡片阵列」。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式（位图/扫描图/矢量路径 vs CSS/JS/Shader） | 正确复刻路径 |
|---|---|---|
| 底部切入的暗黑影棚硬件主角 | 高分辨率纯黑底棚拍 WebP 实拍图，依靠 `#000000` 背景自然无缝融合 | 使用真实纯黑底影棚摄影或生图，配合 `asset-tool.mjs --webp --data-uri` 压缩与径向羽化遮罩融合，严禁 5 行 SVG 线框占位 |
| 滚屏微距暗底背景 | 暗调微距动态模糊硬件摄影 + 径向暗角压暗 | 实拍微距图 + 暗化压暗滤镜与径向 `#000000` 暗角，确保前景白字与红字对比度 `>= 4.5:1` |
| CAD 线框图符顶栏与水平细线字标 | 极细 `1px` 几何 SVG 图符 + 紧凑细线账本排版（HTML/CSS 原生） | 100% 代码层复刻，使用真实语义 `<h1>` 且字重 `>= 400` 避免发虚 |
| 镂空描边大字 + 红光 LED `01–08` 规格账本 | SVG `fill="none" stroke` 镂空字 + 单列窄幅 `1px` 细线列表 + 红色等宽 `tabular-nums` LED 序号与实时读数条 | 100% 代码层复刻，并补充点击/悬停联动实时遥测读数交互 |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（严格用核验后的潘通色号记录，经 `tools/color-tool.mjs` 与联网双核验）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 主画布与负空间 (`bg`) | `PANTONE Black 6 C`（极黑基准） | `72%` | `#000000`（纯黑真空，与纯黑底棚拍硬件零接缝融合） |
  | 主文字与线框图符 (`ink-strong`) | `PANTONE 11-0601 TCX`（Bright White） | `10%` | `#F1F2F2`（vs `#000000` 对比度 `18.8:1`） |
  | 次级参数与细线 (`muted` / `border`) | `PANTONE Cool Gray 6 C` | `6%` | `#A1A7AF`（vs `#000000` 对比度 `8.4:1`）与 `rgba(241,242,242,0.36)` 发丝线 |
  | 硬件主体质感（非色块） | 哑光阳极氧化炭黑实拍 | `10%` | 实物材质过渡，非人工铺色 |
  | 唯一信号色（LED 编号与指示点） | `PANTONE 185 C` / `RAL 3020`（红光 LED）+ `PANTONE 165 C`（信号橙点） | `2%` | `#FF2E24`（vs `#000000` 对比度 `5.4:1`，仅用于 `01–08` 编号与读数）+ `#F05A24`（仅 8px 状态点） |
- **排版与容器关系**：全站仅 2 套字体栈（几何无衬线 + 等宽 `tabular-nums`），5 档受控字阶（`12 / 16 / 20 / 32 / 118px` 镂空标），全页 `0px` 锐利直角，零卡片阴影与圆角容器。
- **核心交互与物理机制**：双联微距缝隙跨缝模式开关（`FIELD / LAB` 切换左右景深焦点）+ 红光 LED `01–08` 规格行悬停/点击同步更新底部遥测读数条；支持键盘 `:focus-visible` 与 `prefers-reduced-motion: reduce`。

## 4. 契约过滤（对照 `contract/design-contract.md`）

- **剥离的表皮与硬伤**：
  1. 原站大量使用 `font-weight: 100` 极细字重且首页无语义 `<h1>`（把主字标做成 SVG 图片）——已改为真实 `<h1>` 与 `font-weight: 400/600` 清晰字重。
  2. 在 `<body>` 显式声明 `data-ds-deliberate="dark-void-industrial-staging"`，确保纯黑展陈舞台有明确题材依据而非无故全黑。
- **保留的可迁移手法**：CAD 线框图符顶栏、纯黑负空间水平细线字标 + 底部无缝切入实拍主角、跨缝双联微距带、镂空大字 + 红光 LED 单列细线规格账本。

## 5. 转化为可复用决策单元（已入 `aesthetics/heuristics.json`）

- **适用阶段（`stage`）**：`step1-direction`
- **知识类别（`kind`）**：`layout-rhythm`
- **资产协同方式（`asset_vs_code`）**：`asset-plus-code`
- **When**：需要打造精密硬件、光学/声学仪器或旗舰物理设备发布页，想彻底摆脱普通 AI 深蓝灰 SaaS 模板（渐变大字 + 双圆角按钮 + 3 列特性卡）
- **Instead of**：套用深蓝灰背景、居中胶囊标签、营销套话段落、双圆角 CTA 与 3×2 圆角图标特性卡片阵列
- **Do**：采用「暗黑负空间工业展陈语法」（标 `data-ds-deliberate`）：顶栏用无底无框的 CAD 线框图符 + 竖排小字；首屏上方 50%+ 纯黑 `#000000` 负空间居中放置紧凑的水平 1px 细线分隔字标块（贴附 2 行微缩参数，零套话零按钮），真实纯黑底影棚硬件实拍从下缘无缝切入；特性区弃用卡片阵列，改用镂空描边大字标 + 单列窄幅 `01–08` 红光 LED 等宽编号细线账本压在暗化微距摄影底图之上
- **Break when**：缺乏高质量纯黑底硬件实拍/影棚生图素材（严禁拿 5 行几何线框占位），或面向高频交易、长文阅读、亲和消费品等需要高信息吞吐或明快亮底的业务页
- **单文件可执行原语**：`aesthetics/primitives/industrial-dark-void-ledger.html`

---

## 6. 学前 vs 学后视觉 A/B 盲比考核（强制必填）

- **全新跨题材考题**：`KRONOS M-01` 精密工业光学与单色成像系统发布页（非音乐/合成器题材）
- **学前基线图（Baseline，普通 AI 裸做）**：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\ab_baseline_hero.png`
- **学后实验图（Treatment，应用本次所学 + Wikimedia CC 真实影棚素材）**：
  - 首屏：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\ab_treatment_hero.png`
  - 滚屏红光 LED 账本：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\ab_treatment_ledger.png`
- **无上下文视觉盲比结论**：`PASS`（无上下文视觉评审员在不知 A/B 身份前提下打分：基线 A 均分 **2.1 / 10**，判定为普通深蓝 SaaS 模板；实验 B 均分 **8.3 / 10**，在视觉权威感、负空间张力、排版原创度与硬件材质真实感 4 个维度全面拉开多个档次；同时已按评审指出的细节修正了底部读数条在 340px 下的折行问题）。
