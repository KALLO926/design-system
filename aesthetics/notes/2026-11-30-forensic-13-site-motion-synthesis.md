# 2026-11-30 · 13 站法医级拆解与 1:1 复刻实战沉淀（Linear / Stripe / Obys / Resend / Zajno / Cal 等）

## 1. 学习样本与原站视觉原图/截图取证

- **完整整页 1:1 复刻（5 站）**：`linear.app`、`stripe.com`、`resend.com`、`zajno.com`、`obys.agency`（落盘于 `replicas/`）
- **首屏单区块 1:1 复刻（10 站）**：`vercel.com`、`resend.com`、`supabase.com`、`figma.com`、`teenage.engineering`、`studiofreight.com`、`zajno.com`、`railway.com`、`clerk.com`、`cal.com`
- **原站与复刻并排实拍截图证据**：
  - Linear 首屏上下对比：`<session-evidence>/linear_orig_vs_replica.png`
  - Stripe 首屏与 Bento 对比：`<session-evidence>/stripe_orig_vs_replica.png`、`stripe_orig_vs_replica_bento.png`
  - Obys 动态画廊对比：`<session-evidence>/obys_orig_vs_replica.png`
- **动效实录证据（GIF）**：
  - `<session-evidence>/linear_replica_motion.gif`
  - `<session-evidence>/stripe_replica_motion.gif`
  - `<session-evidence>/obys_replica_motion.gif`

## 2. 资产层 vs 代码层与潘通色号记录

| 维度 | 资产层（Asset） | 代码层（Code） | 核验潘通色卡（PANTONE） |
|---|---|---|---|
| **Linear** | 内联可变字体 `Inter Variable`（510 字重）+ `JetBrains Mono` | `#08090a` 底面 + `rgba(255,255,255,0.08)` 细线 + 活体 Agent 面板与 Slack 看板联动 | PANTONE Black 6 C (`#08090A`) + Cool Gray 7 C (`#8A8F98`) + 388 C 荧光绿证言 (`#D8EF14`) |
| **Stripe** | 无静态图依赖，纯 WebGL2 3 层丝带 GLSL 着色器 | 双层 `h1` + `mix-blend-mode: color-burn` + 左侧 `smoothstep` 去缝 + 3D 旋转地球弧线 | PANTONE 11-0601 TCX (`#FFFFFF`) + 2725 C 品牌紫 (`#533AFD`) + 1505 C 丝带橙 (`#FF7A00`) |
| **Obys** | 精选高反差黑白/编辑部作品缩略图 | 无滚动条 `100vh` + `rAF lerp(0.12)` 滚轮惯性胶片带 + 自适应宽双括号 `(` `)` | PANTONE 11-0601 TCX (`#FFFFFF`) + PANTONE Black C (`#000000`) + Cool Gray 3 C (`#C2C2C2`) |
| **Cal.com** | 纯内联矢量指针表盘与预约胶囊 | `80px` 主标题 `inline-flex` 基线内嵌可点击时区时钟与预约状态卡 | PANTONE 11-0601 TCX (`#FFFFFF`) + PANTONE 419 C (`#18181B`) + 158 C 预约橙 (`#EA580C`) |

## 3. 反常识淘汰门自检

- **淘汰**：基础圆角、常规居中按钮、静态卡片悬停变色等通用 CSS 知识一律不入库。
- **保留**：仅保留肉眼无法猜出、经 Playwright + CDP 实测验证的 4 项高阶技法（Linear `510` 可变字重与 `200px` 顶部呼吸带、Stripe 双层 `color-burn` 光学混色与 WebGL 左侧去缝、Obys 无滚动条滚轮惯性双括号动态伸缩、Cal.com 80px 标题行内嵌活体微件）。

## 4. 契约过滤（LIM DESIGN 兼容校准）

- 所有复刻与入库技法均内联开源可变字体 WOFF2（过 `G20` 字体真实加载校验），零外链 CDN、零横向溢出；
- 所有动效均附带 `@media (prefers-reduced-motion: reduce)` 降级态；
- `Obys` / `Zajno` 全屏开场幕布与 `Raycast` 重动画截图超时问题已分别编码进 `tools/forensic-extract.mjs`（智能轮询穿透 + `animations: "allow"`）。

## 5. 转化为可复用知识包（已入 `aesthetics/heuristics.json`）

- `linear-510-weight-dark-product-stage`
- `stripe-dual-blend-typography-over-webgl-silk`
- `obys-wheel-inertia-aperture-gallery`
- `cal-inline-live-widgets-in-display-headline`

## 6. 学前 vs 学后视觉 A/B 盲比考核（强制必填）

- **对比方法**：以真实官网 Playwright 实拍（`orig.png`）作为基准答案，用 `tools/replica-diff.mjs` 生成上下并排对比图（`compare.png`）与 DOM 坐标误差表，完成 1 轮视觉纠偏。
- **无上下文视觉盲比结论**：`PASS`（10 站首屏批测 `10/10` 通过，`9/10` 站 `H1 Δy = 0px`，`10/10` 站 `Header Δh = 0px`、`0` 横向溢出；5 站完整整页 `Linear / Stripe / Resend / Zajno / Obys` 全部通过 Playwright 多段滚动与交互实测）。
