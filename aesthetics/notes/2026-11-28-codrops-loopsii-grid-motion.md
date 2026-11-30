# 审美拆解笔记：Codrops · Building Loopsii（滑动网格 × 物理便签 × 几何时钟）

- **日期**：2026-11-28
- **在线预览**：https://tympanus.net/codrops/2026/11/28/loopsii/
- **源码入口**：Codrops 深度工程拆解文章（Stas Bondar / Oleksandr Burdin，Astro + Svelte + GSAP + OGL WebGL2 + WebGPU）
- **技术栈**：Astro, Svelte, Tailwind CSS, Lenis, GSAP (ScrollTrigger/MorphSVG/MotionPath), OGL (WebGL2), WebGPU
- **题材语境**：Creative SaaS Showcase（高互动自由职业工具产品发布页）
- **本次学习层级**：响应式网格动效原语（Interaction Physics）＋ GPU 渲染优化（Material Shader）＋ 色彩占比分工

---

## 1. 第一眼判断（看源码前）

- **唯一视觉重心**：首屏以精密发丝线建筑网格框住一片高反差几何滑块阵列，正中锚定不动的一枚珊瑚橙圆标（Loopsii 标识）；几何块按节奏轻快滑动与变形，但整体保持克制秩序，从全屏加载器到首屏网格像素级无缝衔接。
- **空间与滚动节奏**：连续滚动叙事，关键元素跨区衔接（首屏中心标滚动时平滑缩放到下一区轨道中心、顶部导航条滚到底部变形为页脚卡片），打破传统“一节一页横条带堆叠”。
- **它反掉了哪种平庸默认**：
  - 不写死像素位移（resize 就崩），而是把网格坐标做成无单位 CSS 变量；
  - 不用假进度条加载器，而是用 `min(动画进度, 真实加载进度)` 诚实封顶并在再次访问时跳过。

## 2. 资产层 vs 代码层取证（强制必填，禁止盲猜硬画）

| 视觉/交互部位 | 真实实现方式（资产 vs 代码） | 正确复刻路径 |
|---|---|---|
| **品牌标识与 8 枚阶段图标** | 预制定制矢量路径 + `lottie-web` 标识动画 + 定制无衬线/手写注记字体 | 图标与字体属品牌资产层，不可靠代码硬拼；手写注记仅做极少量人工点缀 |
| **暗部模糊背景与页脚人物** | 1 张 7KB 清晰 WebP 原图 + 1 条打包「人物+深度图」单路 MP4 视频（防帧漂移） | 小图一次 GPU 模糊 + 抖动消色带；双通道打包单视频彻底解决多视频同步漂移 |
| **滑动网格、卷边便签、240Hz 时钟** | 纯代码与着色器机制：CSS `--col`/`--row` 可逆编排、圆柱卷边解析法线 Shader、240Hz 固定步长刚体物理 | 全部机制可剥离视觉皮肤，直接抽象为跨项目可复用交互/渲染原语 |

## 3. 配色、排版与源码机制拆解

- **配色色卡组合（严格用核验后的潘通色号记录，含 sRGB 映射）**：
  | 功能角色 | 潘通色号（主标识） | 面积占比 | 对应 sRGB / 备注 |
  |---|---|---|---|
  | 页面主底 (`bg`) | `PANTONE 11-0601 TCX` | `52%` | `#F4F5F0`（暖石白主画布与网格底） |
  | 主字/卡面/黑框 (`ink-strong`) | `PANTONE Black 6 C` | `16%` | `#101820`（配纯白卡片面，高对比标题与发丝线） |
  | 能量主强调色 (`accent`) | `PANTONE 380 C` | `11%` | `#DBE442`（加载器、便签背面、高能 CTA 提示） |
  | 品牌焦点色 (`focal`) | `PANTONE 164 C` | `7%` | `#FF8040`（中心圆标、秒针与关键几何块） |
  | 冷静氛围底 (`cool-field`) | `PANTONE 543 C` | `7%` | `#A4C7E2`（时钟与页脚冷蓝衬底） |
  | 辅助中性绿 (`muted-green`) | `PANTONE 557 C` | `4%` | `#85B09A`（几何块与仪表面板标签） |
  | 柔暖辅助色 (`warm-tint`) | `PANTONE 156 C` | `3%` | `#EFBE7D`（几何块点缀） |
- **排版与容器关系**：主字体采用紧凑字距几何无衬线（Neo-Grotesk），极少量手写体作情绪注记（如 `"Save 17%"`），网格交点用 4 角圆点配极小等宽/大写微标锚定。
- **核心交互与工程机制**：
  1. **网格单位 CSS 变量 + 可逆编排**：JS 只补间 `--col`/`--row`，CSS 计算 `translate(calc(100% * (var(--col) - var(--col0))), ...)`，3 步前进 + 3 步倒放零漂移归位；
  2. **帧尾批量读布局**：等 Lenis/GSAP 写完后在帧尾统一 `getBoundingClientRect()`，杜绝滚动跨区变形时的 layout thrashing；
  3. **240Hz 固定步长刚体物理 + 速度封顶 + 休眠态**：60Hz/120Hz 屏幕手感一致，重叠修正脉冲封顶防堆积物沸腾抖动；
  4. **小清晰图一次 GPU 模糊 + 8-bit 抖动消色带**：7KB WebP 启动时离屏模糊一次，滚动零重绘且无暗部色带。

## 4. 契约过滤（对照 `contract/design-contract.md`）

- **剥离的表皮与风险**：全屏加载器与多色几何滑块仅适合高创意品牌发布页，且原站包含鼠尾草绿（`PANTONE 557 C`）与高彩度色块，常规业务页须严格回归 `DESIGN.md` 单强调色克制纪律，并补齐 `prefers-reduced-motion` 静态降级。
- **保留的可迁移手法**：网格单位 CSS 变量可逆编排、帧尾批量读布局、7KB 清晰图一次 GPU 模糊消色带、240Hz 固定步长刚体物理。

## 5. 转化为可复用决策单元（已入 `aesthetics/heuristics.json`）

1. `grid-unit-css-vars-reversible-choreography`（`step3-code` / `interaction-physics` / `code-only`）
2. `small-sharp-image-once-gpu-blur-dither`（`step3-code` / `material-shader` / `asset-plus-code`）
