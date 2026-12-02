# 2026-12-02 · Usepeeko 空间栖息地与活体软件剧场拆解

## 1. 学习样本与原站视觉原图/截图取证

- **来源样本**：`https://usepeeko.app/`（Mac / Windows 轻量多 Agent 桌面伴侣官网）
- **原站视觉原图/截图取证**：
  - 首屏与顶部刘海剧场：`<session-evidence>/step_2_shot_1.png`、`<session-evidence>/step_6_shot_2.png`
  - 原生软件窗口与破框角色实拍：`<session-evidence>/step_8_shot_4.png`、`<session-evidence>/final_step_394.png`
  - 全局皮肤联动与页脚入睡闭环：`<session-evidence>/step_226_shot_2_clean_packs_1440.png`、`<session-evidence>/step_226_shot_3_clean_footer_1440.png`

## 2. 资产层 vs 代码层与核验潘通色卡（PANTONE）

| 维度 | 资产层（Asset） | 代码层（Code） | 核验潘通色卡（PANTONE） |
|---|---|---|---|
| **视口栖息地** | 极简系统硬件锚点（原站为顶部 Mac 刘海） | 固定定位 + 随滚动动态更新状态与计数 | PANTONE 11-0601 TCX (`#FBFBFD`) + PANTONE Black 6 C (`#121212`) |
| **高精真窗口 + 破框主角** | 真实软件交互层 + 探出窗外的立体道具/角色 | 多层柔和环境阴影 + 窗后破框元素 | PANTONE 2727 C (`#0A66E6`) + Cool Gray 2 C (`#F3F5FA`) |
| **克制底色与首尾闭环** | 极净微冷白 `#FBFBFD` + `#121212` 灰度阶梯 | 顶栏零多余菜单、大字紧字距、页脚收束回静默休息态 | PANTONE 11-0601 TCX (`#FBFBFD`) + Cool Gray 9 C (`#555962`) |

## 3. 学前 vs 学后视觉 A/B 盲比考核

- **A（学前基线）**：HEIPC v4 品牌页（`<session-evidence>/heipc_v4_1_hero.png`）——采用抽象悬浮玻璃片，缺乏产品真身、缺少系统栖息地锚点，遮住文字后与具体软件形态脱节。
- **B（学后化用）**：HEIPC v5 活体剧场版（`<session-evidence>/heipc_v5_1_hero.png`、`<session-evidence>/heipc_v5_2_theater.png`、`<session-evidence>/heipc_v5_3_cleaned.png`、`<session-evidence>/heipc_v5_5_finale.png`）——不抄 Mac 刘海与怪兽造型，化用为 Windows 底部任务栏托盘常驻胶囊 + 首屏立体文件夹道具阵 + 高精无粗框原生软件主窗（一键清空 31.6 GB 同步联动底部托盘与首屏道具）+ 拟人对话确认窗 + 页脚“回托盘歇着了”首尾闭环。
- **真实浏览器交互动图录屏证据**：`<session-evidence>/heipc_v5_motion.gif`（展示首屏→主窗清理→对话确认→页脚托盘休息完整状态联动）。
- **无上下文视觉盲比结论**：**PASS**（首屏辨识度、产品真实感、交互惊喜感与首尾故事完整性均明显拉开档次）。

## 4. 反常识淘汰门与契约过滤（LIM DESIGN 兼容校准）

- **淘汰**：严禁照搬 Mac 顶部刘海或彩色大眼怪兽造型（仅属 Peeko 自身设定），严禁堆砌粗边框后台表单。
- **契约校准**：全页 0 粗边框表格、0 外链 CDN、内联 WOFF2 可变字体，通过 `design-gate.mjs --strict-tokens --offline` 零 P0 / 零 P1，全动效附 `prefers-reduced-motion` 降级。
