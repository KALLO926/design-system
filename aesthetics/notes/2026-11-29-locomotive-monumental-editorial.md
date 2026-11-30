# 审美拆解笔记：Locomotive（4 届 Awwwards 年度代理机构）纪念碑式衬线劈裂交互与坐标尾屏

- **日期**：2026-11-29
- **在线预览**：https://locomotive.ca/en
- **源码入口**：站内实时四屏截图 + `main.css` 计算样式与动效曲线实测
- **技术栈**：纯钴蓝全出血主视觉 + 交互式水平像素马赛克带 + `mix-blend-mode: difference` 自动反色 + `104px` 纪念碑高反差衬线 + 悬浮正中劈裂插图列表 + 坐标 CAD 图符巨型尾屏
- **题材语境**：Showcase / Creative Agency & Cultural Exhibition
- **本次学习层级**：当代获奖级视觉张力 + 整站四幕编排母版 + 非对称劈裂微交互原语

---

## 0. 视觉原图取证与反常识淘汰门（2026-11-29 强制必填）

- **原站视觉截图路径**（主 Agent 已亲自 `read_file` 审阅并导出 `<34KB` 构图切片）：
  - 第 1 幕（纯钴蓝像素马赛克首屏 + `difference` 反色）：`aesthetics/archetypes/locomotive-monumental-editorial/slice-act1-cobalt-hero.webp`
  - 第 3 幕（110px 细线作品列表正中劈裂插图 + `UNIT` 宣言）：`aesthetics/archetypes/locomotive-monumental-editorial/slice-act3-split-work.webp`
  - 第 4 幕（纪念碑坐标与 CAD 图符尾屏）：`aesthetics/archetypes/locomotive-monumental-editorial/slice-act4-coords-footer.webp`
- **反常识自检（核心增量证明）**：
  - 普通 AI 永远不会把高反差巨型衬线（`~104px`）与极细 `1px` 几何 CAD 线框图符（`[ARC | SND/EXP]`、经纬度双箭头、电话方格）直接混排在同一行文字基线上；更不会用「悬停/点击从居中标题正中央平滑劈开插入矩形图（入场 `0.45s` / 退场 `0.2s` 五次方缓动）」来取代常规作品卡片网格。
- **视觉主角还原方案**：通过 Google Flow（`Nano Banana 2.1` `x1` 0 点数高清）为跨题材命题「SOLSTICE ARCHIVE 建筑与声音艺术双年展」专属生成 3 张 `1376×768` 高张力视觉资产（钴蓝建筑雕塑剪影、纯黑悬空青铜声学共振环、暮色水池混凝土美术馆），经 `asset-tool.mjs` 压缩内联。

---

## 1. 第一眼判断（看原图后、看源码前）

- **唯一视觉重心**：首屏靠高饱和电光钴蓝摄影 + 居中水平大颗粒像素马赛克条 + 底部自动反色橙白的巨型衬线标题瞬间制造当代艺术展级视觉冲击。
- **空间与滚动节奏**：电光钴蓝暗调全出血首屏 → 突然硬切纯白 `#FFFFFF` 画布托举黑底雕塑单卡 → 104px 全宽细线劈裂作品列表 → 巨型坐标海报尾屏，节奏大开大合、零常规卡片感。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式 | 正确复刻路径 |
|---|---|---|
| 钴蓝主视觉与水平像素马赛克带 | 全出血摄影/视频 + 实时低分辨率像素采样渲染层 | Flow 专属钴蓝主视觉 + 原生 2D Canvas 实时低分辨率马赛克采样带（随指针 X 偏移，含 `prefers-reduced-motion` 静态降级） |
| 巨型衬线嵌入 CAD 线框图符 | 行内 `height: 0.72em` 极细矢量 SVG 图符与衬线文字同基线混排 | 100% 代码层原生 SVG + `Didot/Bodoni` 高反差衬线复刻 |
| 居中标题正中劈裂插图交互 | 左右两段 `<span>` 中间夹 `width: 0 -> 210px` 内联图框，入场 `0.45s` / 退场 `0.2s` `cubic-bezier(0.23, 1, 0.32, 1)` | 100% 代码层 CSS 过渡 + 点击展开策展注记 |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（经 `tools/color-tool.mjs` 核验）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 主页面画布 (`bg-page`) | `PANTONE 11-0601 TCX` | `72%` | `#FFFFFF`（纯白编辑部画布） |
  | 主文字与细线 (`text-primary`) | `PANTONE Black 6 C`（纯黑） | `14%` | `#000000`（`21:1` 对比度，含黑底雕塑单卡） |
  | 首屏电光钴蓝氛围 (`accent`) | `PANTONE 2728 C`（电光钴蓝基准） | `11%` | `#312DFB` / `#041038` |
  | `difference` 反色信号橙 | `PANTONE 164 C` / `165 C` | `3%` | `#FF8500`（由纯白文字叠在钴蓝上通过 `mix-blend-mode: difference` 自然反色生成） |

## 4. 契约过滤（对照 `contract/design-contract.md`）

- 剥离了原站全局 `difference` 顶栏在白底文字上方容易发虚的问题（滚动离开首屏后自动切换为实白底黑字顶栏），并用整数 `px` 字阶通过 `design-gate --strict-tokens --offline` 零 P0 / 零 P1 校验。

## 5. 转化为可复用四元知识包（已入 `aesthetics/heuristics.json`）

- **ID**：`locomotive-cobalt-hero-and-split-title-reveal`（`step1-direction` / `layout-rhythm` / `asset-plus-code`）
- **单文件可执行原语**：`aesthetics/primitives/locomotive-editorial-split-hover.html`

---

## 6. 学前 vs 学后视觉 A/B 盲比考核（强制必填）

- **全新跨题材考题**：`SOLSTICE ARCHIVE` 2026 建筑与声音艺术双年展官网
- **视觉实拍证据**：
  - 首屏钴蓝像素马赛克与反色字标：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_loco_hero.png`
  - 作品行正中劈裂插图展开态：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_loco_split.png`
  - 巨型坐标与 CAD 图符海报尾屏：`C:\Users\14589\.gemini\antigravity\brain\7bd24e0d-4b93-42b3-a50c-65a3fd81fcd9\award_loco_footer.png`
- **无上下文视觉盲比结论**：`PASS`（无上下文 Awwwards 评审打分 **8.0 / 10 PASS**，确认具备当代获奖级编辑部张力与辨识度；评审指出的未展开标题词间距缺失与顶栏透字已原地修平）。
