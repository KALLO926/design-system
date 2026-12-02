# patterns/ · LIM DESIGN LEARN 组件模式库

定位：隶属于 **LIM DESIGN LEARN · 组件模式线**（执行方法见 `skills/ui-pattern-learner/SKILL.md`，按需触发），与 `aesthetics/`（原理与交互原语线）互补。只有通过沙盒临摹、并排盲审（≤3 轮）及 `design-gate` 回跑校验的组件/区块模式才准入库；未通过的草稿直接丢弃，不在此留存。

## 结构
- 每条模式一个文件：`<pattern_id>.md`，即《UI 模式学习完成报告》（按 REPORT-TEMPLATE.md 模板填写：基础档案／审美解剖／Tokens 与差值表／纠偏记录／视觉禁忌／纯净代码）。pattern_id = `<source>-<对象名>`，对象不限于组件——区块、页面模式、排版系统、交互/状态系统都算，如 `linear-command-menu`、`stripe-pricing-section`。
- 沉淀形式只有完成报告（YAML 格式已停用），并须同步登记到机读索引 `patterns/index.json`。
- 临摹沙盒与过程截图属临时产物，**严禁纳入本纯体系仓库**。

## 检索与使用
- **机读索引优先**：做生产级工具类界面或任何 L1a+ 任务时，先查 `patterns/index.json`（含 `category` / `tags` / `stack` / `key_tokens` / `when_to_use` / `avoid_when`），命中后再读对应 `<pattern_id>.md` 的 Tokens 与纯净代码。
- 本库管「真实产品怎么做的」；做法卡（`research/recipes-index.json` / `component-recipes`）管动效机制；判断仍以 `design-contract.md` 为正本，冲突时契约优先。
- 模式里的通用结论（克制点、层级手段）可按契约晋升规则提进 design-lessons.md；anti_patterns 里的禁止手法可入 design-anti-examples.md。

## 索引
（按需学习入库时追加：pattern_id — 来源 — 一句话适用场景）

- `shadcn-command` — shadcn/ui 命令面板 — 键盘优先的命令菜单：选中只换 3.5% 明度底色、hover 即选中、空态不降灰（2026-11-22，五步法首轮）
- `radix-accordion` — Radix UI 手风琴 — 无边框折叠：分隔线是 1px 阴影＋间隙透底色、明度三档分层、焦点环框住整行、展开动效只动高度与箭头（2026-11-24，第 1 轮盲审即通过）
- `stripe-press-article` — Stripe Press〈Tacit〉文章页排版系统 — 深色长文：单墨色 #cac8d1、三档字阶 4.2:2:1、流体 calc 标题、正文链接 hover 零变化、390px 下正文死守 20px（2026-11-24，3 轮盲审通过；星形网格与 Georgia 代位问题记已知限制）
- `base-ui-switch` — Base UI Switch 开关 — 方形直角开关：轨道 36×20px、圆角 0、阴影 none、开/关黑白互换、滑块行程 16px、hover/active/disabled 零差值、focus-visible 2px outline（2026-11-25，第 1 轮盲审即通过）
- `checklist-design-home` — Checklist Design 首页清单列表 — 全站无边框无阴影：三级明度阶梯＋文字透明度阶梯分层、五色面板等明度 tint、药丸 hover 白 70%→纯白＋scale 1.04、圆角三档 12/16/24（2026-11-25，2 轮盲审通过；专有字体与图标占位、精选卡随机抽取记已知限制）
- `ramp-pricing` — Ramp 定价区三档卡片 — 全 weight 400 字阶、卡片圆角 8px 阴影 none、Plus 整圈 3px 柠檬黄边框、CTA hover 只变背景明度、原版 H1 源码显式 `<br>` 断行（2026-11-25，3 轮盲审结构层通过；脱敏改写、logo 标记缺失、卡高 +102px 记已知限制）
- `linear-home-hero` — Linear 首页首屏 Hero — 深色首屏零 CTA、H1 64/64 w510 上方 199px 纯空、导航 hover 灰→白＋8% 底、Sign up 米白→纯白、画框三档白边框与表面明度阶梯、移动端 0.5 缩放（2026-11-26，3 轮盲审结构层通过；字体代位、图标近似、文案脱敏记已知限制）
- `oatly-home-hero` — Oatly 首页首屏 Hero — 假浏览器窗口画框（1px 黑框＋方格纸）、巨字压图、零阴影零圆角、导航 5 列无分隔线、覆盖式子菜单（hover 后 hero 不动）、焦点环 2px 黑＋4px #98C5D3、移动端标签被裁成 14×14 粉块（原站缺陷）（2026-11-27，3 轮盲审结构层通过；照片、手绘 logo、专有字体记已知限制）
- `raycast-extension-showcase` — Raycast 首页扩展商店 — 深色分类陈列：标题左、pill 右，滑动胶囊只变颜色不变字重，卡片零边框零阴影零悬停（唯一差值是 chevron 圆环亮度），每张卡一个独立渐变，卷轴首次 +310 之后 +416、终点差 64px 禁用（2026-11-28，2 轮盲审结构层通过；Inter 代位、应用截图与品牌图标记已知限制）
- `data-table-dense` — 高密度可排序数据表（LIM B2B 基准）— 粘性表头、横向 1px 发丝线（无竖线斑马纹）、`tabular-nums` 右对齐、复选 `24×24px` 触控热区＋动态批量栏（2026-11-29，Playwright + `design-gate` 双视口全绿）
- `filter-command-bar` — 多条件紧凑筛选与搜索组合条（LIM B2B 基准）— `16px` 搜索框、环境选择、瞬时状态分段与 `24×24px` 可移除条件芯片＋结果计数（2026-11-29，Playwright + `design-gate` 双视口全绿）
- `inline-validation-form` — 复杂表单行内校验与防重提交（LIM B2B 基准）— `16px` 输入、失焦即验＋实时消错、`--ds-danger` 仅边/字（无红底洗版）、提交精确聚焦首个报错字段、不阻断粘贴（2026-11-29，Playwright + `design-gate` 双视口全绿）
- `detail-sheet-drawer` — 右侧详情抽屉（LIM B2B 基准）— 原生 `<dialog>.showModal()` + `overscroll-behavior: contain`、纯位移无透底淡入、Esc/背板关闭后焦点精确归还触发按钮（2026-11-29，Playwright 隐藏/打开全态 + `design-gate` 全绿）
- `async-states-trio` — 异步三态标准件（LIM B2B 基准）— 等高 64px 骨架加载（减动效静止）、带下一步主动作空态、仅红边局部错误恢复重试（2026-11-29，Playwright 三态切换 + `design-gate` 全绿）
