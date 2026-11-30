# 审美拆解笔记：Codrops · Stop Motion Crayon Cursor

- **日期**：2026-11-28
- **在线预览**：https://tympanus.net/Tutorials/StopMotionCrayonCursor/
- **源码入口**：站内编译产物实测（`assets/index-30c4c0cb.css`、`assets/index-4308ca7c.js`），基于 `p5.js (WEBGL)` + `p5.brush`
- **技术栈**：HTML, CSS, Vite, p5.js (WebGL), p5.brush
- **题材语境**：Showcase（单屏创意互动海报 / 艺术实验）
- **本次学习层级**：交互与动效原语（Interaction Physics）＋ 单屏视觉重心编排

---

## 1. 第一眼判断（看源码前）

- **唯一视觉重心**：整屏无滚动（`100vh`），高饱和绯红底配深栗棕墨色，上半屏悬浮一只持续轻微抖动的蜡笔排线梯形，底部锚定超大粗圆定制 SVG 标题 “Draw”，中间大片纯色负空间完全让渡给用户下笔涂鸦。
- **空间与滚动节奏**：锁定单屏海报构图，顶栏极简导航贴顶、说明文案与 Logo 压底，无多余卡片网格或次级卖点堆砌。
- **它反掉了哪种平庸默认**：平时只给一个 `5px` 极小蜡笔圆点并保留 OS 原生光标，只有**按住拖拽**或**悬停中心多边形**时才展开戏剧放大（`+100px` 排线圆 + 多边形变形），松手延迟 `300ms` 后从笔尾队列头逐帧抽离回缩，而非平庸的 `opacity` 淡出。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式（资产 vs 代码） | 正确复刻路径 |
|---|---|---|
| **底部大字标 “Draw” 与底标** | 预制定制内联 SVG 矢量字标（`#title svg`）+ Google Fonts `Inter` | 定制标题字标属品牌视觉资产；正文与 UI 遵循系统字体栈或项目 `DESIGN.md` |
| **蜡笔排线、定格沸腾感与轨迹回缩** | 纯代码机制：`p5.brush` WebGL 程序化笔刷（无外部纸纹图）、原生 `rAF` 阻尼插值 × `p.frameRate(30)` 双循环解耦、射线法 `inPolygon()` 与 `shift()` 队列回缩 | 剥离 `p5.js`/WebGL 重依赖，改用零依赖原生 Canvas 2D + `dt` 无关帧率阻尼 + Pointer Events 独立复现 |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（严格用核验后的潘通色号记录，含 sRGB 近似映射）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 页面主底 (`bg`) | `PANTONE 213 C` | `84%` | `#E31C79`（原站为更偏红的 `#FC0E49` 高饱和绯红单底） |
  | 主字与主线条 (`ink-strong`) | `PANTONE Black 7 C` | `11%` | `#3D3935`（原站为深栗棕 `#7A200C`，与底色保持同色温高反差） |
  | 光标与高亮排线 (`accent`) | `PANTONE 806 C` | `5%` | `#FF3EB5`（原站为浅粉 `#FF7EBE` / `#FFAABF`，仅作动态光标与排线高亮） |
- **排版与容器关系**：全站仅 1 套无衬线字体（`Inter`）配 1 个定制 SVG 展示标题；顶栏与正文采用流体 `rem`（`0.069444vw`），无边框、无阴影，全靠单底纯色负空间聚焦画布。
- **核心交互与物理机制**：
  1. **双循环解耦**：输入采样与阻尼 lerp（`0.08`）跑原生 `requestAnimationFrame` 保跟手，视觉渲染独立限频 `12–30 FPS` 产生有机线条沸腾感；
  2. **射线命中 + 顶点插值变形**：`inPolygon()` 命中中心多边形后在 `rest`/`hover` 顶点间插值变形并弹性放大光标圆；
  3. **队列头回缩**：松手 `300ms` 后逐帧 `shift()` 抽离轨迹点；落地原语须补齐 Pointer Events、多指隔离与 `prefers-reduced-motion` 静态态。

## 4. 契约过滤（对照 `contract/design-contract.md`）

- **剥离的表皮与硬伤**：原站缺失 `prefers-reduced-motion`、流体 `vw` 在 `1216px` 把正文缩到 `10.13px`（低于 `12px` 底线）、仅绑 `mouse` 事件缺触控、2× DPR 全屏 WebGL 重绘开销偏高。
- **保留的可迁移手法**：双循环解耦（跟手输入 × 独立限频定格渲染）、被动极小光标 + 触发式放大、队列头物理回缩轨迹。

## 5. 转化为可复用决策单元（已入 `aesthetics/heuristics.json`）

1. **`dual-loop-stop-motion-rendering`**（`step3-code` / `interaction-physics` / `code-only`）  
   - **When**：需要在创意展示页实现手绘、定格动画或复古胶片质感，但直接压低整页帧率会导致交互发粘卡顿。  
   - **Instead of**：全局降帧拖慢指针响应，或直接贴一张静态纸纹/噪点 PNG 假装手作质感。  
   - **Do**：用双循环解耦：输入采样与阻尼插值跑原生 `requestAnimationFrame`，渲染层独立限频至 `12–30 FPS` 产生有机线条沸腾感；补齐 `prefers-reduced-motion` 与 Pointer Events。  
   - **Break when**：高密度工具页、长文阅读区或低性能移动设备。  
   - **单文件原语**：`aesthetics/primitives/stop-motion-crayon-cursor.html`
2. **`retracting-trail-and-triggered-cursor`**（`step3-code` / `interaction-physics` / `code-only`）  
   - **When**：创意首屏或交互画布需要自定义光标与拖尾反馈，但不想滑向廉价满屏粒子特效。  
   - **Instead of**：隐藏原生指针、鼠标一动就满屏吐粒子，或松手后平庸地 `opacity` 淡出。  
   - **Do**：保留原生指针，平时仅显示极小阻尼跟随点，仅按住拖拽或命中主体时展开绘制与放大；松手 `300ms` 后队列头逐帧 `shift()` 抽离回缩，并在 `prefers-reduced-motion` 下提供无抖动静态等价态。  
   - **Break when**：需要持久留痕的实用绘图白板或常规生产力界面。  
   - **单文件原语**：`aesthetics/primitives/stop-motion-crayon-cursor.html`
