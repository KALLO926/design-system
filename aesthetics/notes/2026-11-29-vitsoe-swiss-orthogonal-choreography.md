# 审美拆解笔记：Vitsœ（Dieter Rams）瑞士正交非对称四幕品牌叙事母版

- **日期**：2026-11-29
- **在线预览**：https://www.vitsoe.com/gb
- **源码入口**：站内实时四屏截图 + `screen-responsive.css` 计算样式量测
- **技术栈**：纯白正交瑞士网格（`0px` 圆角）+ 单字体家族字重反差（`700` vs `400`）+ 彩色至黑白纪实摄影冷暖换气 + 全页唯一朱红图形印记 + 原生 `<dialog>` 测算交互
- **题材语境**：Showcase / Architectural & Enduring Consumer Brand Homepage
- **本次学习层级**：整页四幕编排母版（Page Archetype）+ 潘通配比公式 + 同源摄影节奏

---

## 0. 视觉原图取证与反常识淘汰门（2026-11-29 强制必填）

- **原站视觉截图路径**（主 Agent 已亲自 `read_file` 审阅连续四屏并压缩入库为 `<47KB` 构图切片）：
  - 第 1 幕（`1:2` 非对称首屏 + 双栏先字后图）：`aesthetics/archetypes/vitsoe-swiss-editorial/slice-act1-hero-pair.webp`
  - 第 2 幕（`1px` 细线 + 字重降级 4 栏宣言）：`aesthetics/archetypes/vitsoe-swiss-editorial/slice-act2-manifesto.webp`
  - 第 3 幕（黑白纪实切换 + 唯一朱红图形印记引语）：`aesthetics/archetypes/vitsoe-swiss-editorial/slice-act3-bw-quote.webp`
- **反常识自检（核心增量证明）**：
  - 前置已主动筛除改版后退化为常规 SaaS 备忘录风的 `amie.so`。
  - 如果不挂载本四元知识包，普通 AI 做浅色品牌官网几乎必然退化为「居中胶囊标签 + 大标题 + 双胶囊按钮 + 3 列圆角阴影商品卡 + 3 列图标特性卡 + 3 列五星评价卡」（见对照组 A 截图，盲评仅 `2.0 / 10`）。
  - 本次真正超出 AI 先验常识的**四幕整站编排增量**：① **首屏去 Banner 化**：用 `32% : 65%`（`1:2`）左窄文右实景图取代居中口号横幅，紧接 `90px` 纯白呼吸带落入 **「先标题文案、后 `16:9` 实景图」** 的双栏并列（反转普通卡片上图下文的套路）；② **字重反差无框宣言**：用一条 `1px solid #C2C2C2` 细线切入 4 等栏宣言，刻意把宣言小标题从产品名的 `700` 粗体降为 **`32px / 400` 常规体**，零图标、零底色、零边框立住智识感；③ **彩色转黑白摄影换气 + 单点朱红印记**：第 3 幕服务区主动切换为**高反差黑白纪实工作照**打破全彩审美疲劳，并在引语左栏投放**全页唯一一枚高饱和朱红几何印记**（`PANTONE 485 C`）配右侧 `32px / 400` 大引语；④ **尾屏 `140px` 静默留白 + `#F0F0F0` 底面微移收口**。
- **视觉主角还原方案**：严格走 `tools/ego-flow-workflow.md`（`ego-browser` 静默调用 `flow.google.com` `Nano Banana 2.1` `x1` 0 点数高清直出），按统一几何与材质不变量（本色喷砂阳极氧化铝竖轨 + 微穿孔平板 + 欧洲现代自然采光室内 + 第 3 幕徕卡黑白纪实）生成 4 张 `1376×768` 专属实景图，经 `asset-tool.mjs --webp --data-uri` 压缩内联。

---

## 1. 第一眼判断（看原图后、看源码前）

- **唯一视觉重心**：第 1 幕视线直接落向右侧占 2/3 宽度的温暖生活空间实景图，左侧 1/3 文字安静退居次位，不靠彩色按钮抢戏。
- **空间与滚动节奏**：`1:2` 偏重 → `1:1` 均衡双栏 → `1:1:1:1` 四栏纯文字宣言 → `1:2` 黑白纪实 → `1:2` 图形印记引语 → `1:1:1:1` 手记条 → `140px` 大留白入浅灰页脚。每一幕都在变换网格列数与图文冷暖，全页找不到一处重复的 3 列卡片阵。
- **它反掉了哪种平庸默认**：彻底消灭了浅色网站的「圆角阴影卡片感、胶囊标签、五星好评框、深色突兀页脚」。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式（位图/扫描图/矢量路径 vs CSS/JS/Shader） | 正确复刻路径 |
|---|---|---|
| 前两幕温暖建筑室内产品实景（3 张 `16:9`） | 真实建筑自然光室内摄影（产品融入书架、沙发与窗边真实居住场景） | 用 Google Flow `Nano Banana 2.1` `16:9` 生成同色温同材质系列实景图并内联 WebP |
| 第 3 幕服务规划纪实照（1 张 `16:9`） | 刻意抽去彩色的黑白工作室纪实摄影，为中段制造视觉换气 | 单独生成高反差黑白工作室规划纪实照，与前序暖调室内照形成冷暖节奏对比 |
| 第 3 幕引语左栏唯一朱红印记 | 独立 `140×80px` 纯矢量 SVG 品牌图形（`#D72000`） | 按新品牌语义精绘简洁正交/声波 SVG 印记，全页仅在此处点亮一次 `PANTONE 485 C` |
| 四幕非对称网格、`1px` 细线与字重反差 | 原生 CSS Grid（`1046px–1094px` 版心、`0px` 圆角、`700` vs `400` 字重对比） | 100% 代码层复刻，配套原生 `<dialog>` 房间配置测算器 |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（经 `tools/color-tool.mjs` 与联网双核验）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 主页面画布 (`bg-page`) | `PANTONE 11-0601 TCX`（Bright White） | `76%` | `#FFFFFF`（`oklch(1.000 0 0)`，C=0） |
  | 页脚微移底面 (`bg-subtle`) | `PANTONE 11-0601 TCX`（极浅冷白灰） | `12%` | `#F0F0F0`（ΔE=2.89，温和替代生硬黑底页脚） |
  | 分幕水平细线 (`border-subtle`) | `PANTONE 427 C` | `2%` | `#C2C2C2`（ΔE=4.3，`1px` 贯穿全版心分隔各幕） |
  | 主标题与正文 (`text-primary`) | `PANTONE Black 6 C`（纯黑基准） | `6%` | `#000000`（vs `#FFFFFF` 对比度 `21:1`） |
  | 次级说明与注脚 (`text-muted`) | `PANTONE Cool Gray 11 C` | `2%` | `#525252`（ΔE=2.62，vs `#FFFFFF` 对比度 `7.8:1`） |
  | 编辑部行动链接 (`accent`) | `PANTONE 285 C`（工程蓝） | `1%` | `#006AA8`（vs `#FFFFFF` 对比度 `5.8:1`，仅用于文字链接） |
  | 全页唯一视觉印记 (`stamp`) | `PANTONE 485 C`（瑞士朱红） | `1%` | `#D72000`（前两幕严格克制不用，仅在第 3 幕引语左栏出现 1 次） |
- **排版与容器关系**：全站仅 1 套几何无衬线字体、4 档受控字阶（`14 / 16 / 19 / 32–36px`），产品名用 `700` 粗体，哲学宣言与引语降为 `32px / 400` 常规体；全站 `0px` 正交直角，无阴影无卡片框。
- **核心交互与物理机制**：图片悬停仅做 `opacity: 0.92` 克制暗化（不做廉价放大裁剪），页脚矩形按钮悬停做黑白硬反转，点击测算链接唤起原生 `<dialog>` 实时计算轨道数与透明总价（`tabular-nums`）。

## 4. 契约过滤（对照 `contract/design-contract.md`）

- **剥离的表皮与硬伤**：
  1. 原站所有行动链接带 `→` 箭头尾缀（命中 `step1-direction.md` 二阶默认规避项）——迁移时全部改为纯净无箭头蓝色编辑部文字链接（悬停浮现细底线），且触控靶标补齐 `min-height: 26px` 通过 WCAG 2.2 `G19`。
  2. 原站部分辅助灰字 `#747474` 对比度偏紧——统一收深至 `#525252`（`7.8:1`）。
- **保留的可迁移手法**：双层报头、`1:2 → 1:1（先字后图）→ 4 栏字重降级宣言 → 1:2 黑白纪实 → 1:2 单点朱红印记引语 → 4 栏手记 → 140px 留白入 #F0F0F0 页脚` 完整四幕整站编排。

## 5. 转化为可复用四元知识包（已入 `aesthetics/heuristics.json`）

- **ID**：`swiss-orthogonal-four-act-editorial-brand`（`step1-direction` / `layout-rhythm` / `asset-plus-code`）
- **多屏叙事骨架（`archetype_skeleton`）**：`双层无框报头 -> Act1 [1:2 左窄文右16:9暖调室内图 + 90px留白 + 1:1 双栏先字后图] -> Act2 [1px #C2C2C2细线 + 4等栏32px/400字重降级无框宣言] -> Act3 [1:2 黑白纪实服务照换气 + 1:2 单枚PANTONE 485 C朱红图形印记配32px引语] -> Act4 [4栏顶线手记 + 140px深留白 + #F0F0F0浅灰页脚]`
- **潘通配比公式（`pantone_formula`）**：`76% PANTONE 11-0601 TCX (#FFFFFF) + 12% 浅灰底 (#F0F0F0) + 6% 纯黑墨 (#000000) + 2% PANTONE Cool Gray 11 C (#525252) + 2% PANTONE 427 C 细线 (#C2C2C2) + 1% PANTONE 285 C 链接蓝 (#006AA8) + 1% PANTONE 485 C 唯一印记红 (#D72000)`
- **必看构图参考切片（`visual_slices`）**：
  - `aesthetics/archetypes/vitsoe-swiss-editorial/slice-act1-hero-pair.webp`
  - `aesthetics/archetypes/vitsoe-swiss-editorial/slice-act2-manifesto.webp`
  - `aesthetics/archetypes/vitsoe-swiss-editorial/slice-act3-bw-quote.webp`
- **单文件可执行原语**：`aesthetics/primitives/swiss-orthogonal-editorial-choreography.html`

---

## 6. 学前 vs 学后视觉 A/B 盲比考核（强制必填）

- **全新跨题材考题**：`KOKU` 建筑模块化声学系统品牌官网（完整 4 屏整站）
- **学前基线图（对照组 A，未挂载四元包裸做）**：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\koku_ab_baseline.png`
- **学后实验图（实验组 B，挂载图文骨四元包 + Google Flow 4 张同源高清实景图）**：
  - 第 1 幕：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\koku_ab_act1.png`
  - 第 2 幕：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\koku_ab_act2.png`
  - 第 3 幕：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\koku_ab_act3.png`
  - 第 4 幕：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\koku_ab_act4.png`
- **无上下文视觉盲比结论**：`PASS`（无上下文首席视觉评审对全站 4 屏连续截图盲评：对照组 A 均分 **2.0 / 10 REJECT**，实验组 B 均分 **8.9 / 10 PASS**；评审指出的首屏 H1 孤字“统”、宣言断行与页脚工程字样 4 处细节已在最终落盘原语中全部修平）。
