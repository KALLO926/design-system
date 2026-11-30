# 审美拆解笔记：Neue Academy Live · 配色阶梯 × 极端字阶 × 有机撕裂舞台与物理贴画

- **日期**：2026-11-28
- **在线预览**：https://www.theneue.academy/
- **源码入口**：站内真实静态资源拆解（`live.css?v=10`、`bits.js?v=3`、`sheet.js?v=4`、`grid.js?v=1`、`grain.js?v=3`）
- **技术栈**：HTML, CSS Custom Properties, Canvas 2D (`grid.js`), WebGL Simplex/FBM Shader (`sheet.js` / `grain.js`), 原生 Pointer Events 物理引擎 (`bits.js`)
- **题材语境**：Showcase（单屏发布预告 / 候补名单海报）
- **本次学习层级**：配色与排版关系（Color & Type）＋ 材质与 Shader ＋ 可拖拽抛掷物理交互原语（Interaction Physics）

---

## 1. 第一眼判断（看源码前）

- **唯一视觉重心**：单屏海报布局（1440×900 下总高 `926px`），以超大展示日期 `12.01`（`176px`）作为绝对视觉锚点，向下依次收束为 H1 标题、简短说明、倒计时、单行同心圆角表单与 3 行柔边渐隐报名动态。
- **空间与滚动节奏**：锁定单屏舞台，不规则手撕轮廓将中心内容面从蓝底工程网格中“切”出来，左右交界边缘压放 4 张可自由拖拽抛掷的拼贴贴画，建立三层空间景深。
- **它反掉了哪种平庸默认**：不做居中矩形白卡片，也不让前景贴片挡住按钮；前景文案层透明穿透，用户点空白处可直接抓起底层贴画在标题背后穿行。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式（资产 vs 代码） | 正确复刻路径 |
|---|---|---|
| **4 张手撕碎纸拼贴**（`.bit-01..04`） | **预制透明底位图资产**（`el-01..04.webp`，900×600 ~ 1060×673）：手撕白边、粗糙纸纹、手绘笔触与淡淡纸影全部烘焙在图片里 | **禁止用纯 SVG/CSS 硬画**；须用实拍扫描或 AI 生图抠透明底 WebP 资产，再套 `bits.js` 物理抛掷引擎 |
| **大纸张撕裂边缘与揭幕**（`sheet.js`） | **Figma 65 段静态矢量轮廓（`#sheet-path`）+ 512×512 扫描纸纹 + WebGL**：`9px` 高斯模糊蒙版经 5 倍频 FBM（`uRimFreq=9.0`）切割毛边 | 用 60+ 段长短错落不对称曲线（`L`/`C`/`V`）定轮廓，Shader 仅负责 `9px` 模糊腐蚀与双前沿中心双开揭幕 |
| **全页材质统一感**（`grain.js`） | **扫描纹理高通滤波 + `12 FPS` 微粒**：`opacity: 0.28; mix-blend-mode: overlay` 罩在全页顶层 | 仅在 `DESIGN.md` 明确印刷/拼贴材质依据并标 `data-ds-deliberate` 时启用，严禁常规业务页滥用 |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（严格用核验后的潘通色号记录，含 sRGB 近似映射）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 中心主舞台 (`bg`) | `PANTONE 11-0601 TCX` | `60%` | `#F4F5F0`（复刻时剥离原站发黄纸感，改用现代亮白棉纸面） |
  | 外围蓝格底 (`surface`) | `PANTONE 285 C` | `28%` | `#0072CE`（原站为 `#3F88F8` 蓝底配青蓝网格线） |
  | 暖炭主字与主 CTA (`ink-strong`) | `PANTONE Black 7 C` | `8%` | `#3D3935`（原站 5 级同色相暖炭阶梯，主 CTA 走中性极暗色压稳重心） |
  | 次级文字 (`muted`) | `PANTONE Warm Gray 11 C` | `2%` | `#6E6259`（实测对浅底对比度 `5.65:1 >= 4.5:1`） |
  | 语义关键词强调色 (`accent`) | `PANTONE 2728 C` | `2%` | `#0047BB`（原站 `#3B5BF0` 仅点缀标题关键词与报名微标） |
- **排版与容器关系**：全站仅 1 套几何无衬线（`Dazzed`）+ `tabular-nums`；`176px`（行高 `1.0`，字距 `-0.045em`）→ `50px`（`1.08`，`-0.035em`）→ `36px` → `16px`（`1.5`）的 `11:3:1` 极端倍率；表单外框 `16px` 配内部控件 `12px` 同心圆角；底部 3 行报名列表用 `mask-image` 柔边渐隐。
- **核心交互与物理机制**：穿透分层（`.page` `pointer-events: none`）、抓起缩放 `1.0 → 1.05 → 1.08` + 投影拉远 + `z-index` 置顶、水平速度驱动 ±12° 倾角、80ms 新鲜度甩手抛掷 + 指数阻尼 + 25% 越界 0.6 反弹 + 永久停驻；落地原语须补齐 `prefers-reduced-motion` 与无 WebGL Canvas 2D 兜底。

## 4. 契约过滤（对照 `contract/design-contract.md`）

- **剥离的表皮与硬伤**：剥离原站 `#F0F1E6` 复古做旧米黄纸感；原站 `.lbl`（`10px`）与 `.legal`（`11px`）低于 `12px` 底线，全大写宽字距 eyebrow 属二阶默认，落地须拉回 `>=12px`（移动端输入框 `>=16px`）。
- **保留的可迁移手法**：同色相墨色阶梯、中性极暗 CTA 让位语义强调色、单字体极端倍率负字距、同心圆角、穿透式物理抛掷贴片与 60+ 段曲线 + `9px` FBM 亮白纤维撕边。

## 5. 转化为可复用决策单元（已入 `aesthetics/heuristics.json`）

1. **`monochromatic-ink-ladder-and-neutral-cta`**（`step2-design` / `color-type` / `design-relation`）：强视觉背景页用同色相 4–5 级墨色阶梯 + 中性极暗主按钮，高饱和色仅留 2% 语义锚点。
2. **`single-font-extreme-scale-and-negative-tracking`**（`step2-design` / `color-type` / `design-relation`）：单字体靠 `8–11:3:1` 极端倍率、大字负字距紧行高、`tabular-nums` 与同心圆角建张力（移动端输入框 `>=16px`）。
3. **`passthrough-draggable-stickers-with-throw-physics`**（`step3-code` / `interaction-physics` / `asset-plus-code`）：穿透分层可拖拽抛掷贴片（`±12°` 倾角、`80ms` 新鲜度、`0.6` 反弹、永久停驻）；**单文件原语**：`aesthetics/primitives/torn-paper-collage.html`。
4. **`dual-layer-torn-paper-edge-reveal`**（`step3-code` / `material-shader` / `asset-plus-code`）：透明底位图碎纸 + 60+ 段非对称曲线 `9px` FBM(`9.0`) 亮白毛边 + `data-ds-deliberate` 高通 `overlay` 融合；**单文件原语**：`aesthetics/primitives/torn-paper-collage.html`。
