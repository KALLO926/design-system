# Step 1 运行时编译卡 · 需求、灵感与实现定调（三段解耦版）

> 编译来源：`skills/frontend-design/SKILL.md` + `skills/gemini-frontend-design/SKILL.md`（已剔除上游与本体系冲突的 `forest` 深绿底、外链字体及 AI 图优先规则；上游原文件保留供查阅）。
> **阅读纪律**：严格按 **Part A（需求）→ Part B（灵感与定义）→ Part C（写代码时再看）** 推进；Part A/B 未完成并确认前，不碰 HTML/CSS。

---

## Part A · 需求收敛与轻量 PRD 机检（不碰代码）

1. **模糊需求轻量追问（最多 3 问）**：若用户输入只有一句话或充斥“高级/极简/现代”等空泛词，先用 ≤3 个高信息量问题对齐：**① 具体受众、问题假设与复杂度胃口（Appetite）；② 分幕叙事或工作台视图结构与明确不做（No-Gos / Rabbit Holes）；③ 最讨厌什么风格（明确避免 → 取而代之）**。
2. **落盘 `PRODUCT.md` 并跑确定性机检**：按 `master/templates/PRODUCT.template.md` 分级填写（L1a 仅填 1–3 节并豁免第 8 节；L1b/L2 填全 8 节，含 Showcase/Tool 双轨结构、`REQ-*` + `Done When`、四态业务语义与真实内容口径），**必须运行 `node tools/prd-gate.mjs <PRODUCT.md>` 取得 `PASS`（零 P0）**，方可进入 Part B。

---

## Part B · 灵感发散与视觉定调（不碰代码）

1. **按阶段查机读内库（≤1 分钟，强绑定召回防遗忘）**：
   - **定向与构图期（本步）**：按项目语境运行 `node tools/query-aesthetics.mjs --stage step1-direction --surface <showcase|tool|both> --with-patterns` 与 `--stage step2-design`（或按题材加 `--query "<关键词>"`）精准召回可迁移经验与已验证模式；**若命中条目含 `visual_slices`（原站构图切片），主 Agent 必须先 `read_file` 看图建立空间比例与疏密感（严禁只读文字总结直接盲写 CSS，严禁抄原文案与皮肤）**；采用前必须逐条核对 `break_when` 与 `conflicts_with`（互斥宏观骨架同一页面只选其一），并将采用的条目 ID 写入《开工声明》内库引用（无适用项亦须说明原因）；**此阶段不看具体组件源码**。
   - **编码实现期（进入 Part C 后）**：运行 `node tools/query-aesthetics.mjs --stage step3-code --surface <showcase|tool> --with-patterns --with-recipes --query "<关键词>"`（单文件 `.html` 可加 `--vanilla-only` 直筛原生/CSS·WAAPI 写法），配合 `patterns/index.json` 与 `research/recipes-index.json`（默认过滤 `default_visible: false` 的 17 张高危装饰卡）。
   - **战后回流**：交付验收后运行 `node tools/weekly-report.mjs --record --project <项目名> ...` 写入 `contract/metrics-ledger.jsonl` 并自动回填 `heuristics.json` (`validated_in`) 与 `patterns/index.json` (`used_in`)；需单独追加边界或淘汰条目时跑 `--add-break` / `--deprecate` 并执行 `node tools/aesthetics-lint.mjs` 过门禁。
2. **外部发散与真实参考双轨**：
   - **有真实参考站时（法医级抓包 + 并排纠偏）**：先运行 `npm run learn:extract -- <url> --full`（Playwright + CDP 自动穿透开场幕布，提取计算态字重/OpenType/色值、WebGL/mix-blend-mode 与 DOM 坐标框）；复刻或迁移核心区后用 `npm run learn:diff -- <replica.html> <forensicsDir>` 生成原站 vs 复刻上下对比图与坐标差值，至少完成 1 轮视觉纠偏，再抽离技法卡入 `aesthetics/heuristics.json`。
   - **无明确参考、需要多方向发散（L1b 做 2 个 / L2 做 3 个）、或触发「连否熔断」时**：运行外部随机发散脚本获取正交候选（已内置契约硬禁区过滤）：
     `node tools/seed-direction.mjs --count <2|3> --type <showcase|tool|editorial|commerce>`
3. **实质分化与连否熔断**：
   - **取消默认脸（禁同图换皮）**：多方向切片（仅做「首屏＋1 个核心区」）须在**骨架 / 字体 / 排版 / 色彩 / 质感**中至少 3 项实质分化；缺差异化视觉资产时禁止强行出多版，应先对齐 1 个真实参考锚点再单点精雕。
   - **连否熔断**：若用户连续 2 轮否决“丑 / 雷同 / AI 味”，立即终止盲目批量出稿，先向用户对齐 1–2 个真实参考官网与审美重心后再写代码。
   - **明确规避二阶默认**：
     - 奶油底 `#F4F1EA` + 陶土色 + 衬线标题；
     - 近黑底 + 单一酸绿信号色；
     - 墨绿 / 鼠尾草绿 / 米黄 / 暖米作底色或主色；
     - 全大写追踪小标签（eyebrow）、`01/02/03` 无序编号、标题单字变色/斜体、`→` 尾缀按钮；
     - 统一 `rgba(0,0,0,.1)` 阴影卡片阵列。
4. **落盘 `DESIGN.md`（锁定无字骨架与资产清单）**：按 `master/templates/DESIGN.template.md` 写明胜出理由、**首屏与下方 2–3 区的无字剪影草图**、**素材资产清单（Asset Manifest）**及色/字/空间/动效口径，获确认后再进入 Part C。

---

## Part C · 实现期硬约束（方向确认、开始写代码时再看）

### 1. 首屏空间与 Hero 原型
- **工具/面板类页面直入工作区**：新闻首页、仪表盘、文档、工具、索引页**禁止**做 `100vh` 营销 Banner，首屏直接呈现内容或操作台。
- **需要 Hero 时放弃 `50/50` 对半模板**，按题材自由构图（以下 4 种仅为打破默认模板的启发示例，切勿机械“四选一”）：
  1. **纪念碑居中标题 + 宽幅交互舞台**：`h1` 占视口 70%–92%，下方紧接 80%–100% 宽交互工作台或主视觉；
  2. **全幅摄影 / 活画布接管**：`min-height: 100dvh` 从 `y=0` 出血，文字锚定在高对比净区；
  3. **前景遮挡纵深分层**：超大字排在抠图主体后方，形成 `z-index` 纵深；
  4. **海报式色块 / 边角张力**：大字阶贴边或跨区张力构图（仍须遵守全页一底到底）。
- **图文叠压禁令**：严禁在摄影照片上直接盖不透明或重度黑底矩形“膏药块”放字；压图文字必须落在画面原生负空间或柔和无边界渐隐过渡区内，且不得裁压主体轮廓。
- **Hero 文案纪律**：`h1` 辅助文案 `≤ 25` 词（1–2 短行），仅 1 个主 CTA（最多 1 个次按钮），**严禁**在 Hero 底部追加 3–4 列 KPI 条或横线分隔带。

### 2. 排版、色彩与动效硬约束
- **字阶与字体**：全站字体家族 `≤ 2`；字重用 `400`/`500`/`600`/`700` 按需拉开层级，正文避免 `<400` 过细字重且禁止 `:hover` 改字重防抖动；英文 UI 标签默认 Sentence case；正文 `≥12px`、单行 `≤ 65ch`（机检红线 `75ch`），移动端输入框 `≥16px`（防 iOS 自动缩放）；禁 Emoji（🚀💡⚡️等）充当正式 UI 图标；B 端/数据界面 KPI 与表格数字用 `tabular-nums` 并规划空态/报错/溢出兜底；联网原型允许使用外部字体，仅离线单文件交付（`--offline`）禁外链并降级系统栈。
- **色彩、资产与素材视觉同源律**：开工前运行 `node tools/color-tool.mjs --derive "<主色>" --mode both` 落盘 `:root` 9+6 双层 OKLCH 契约块（底面 `C ≤ 0.02`），全页一底到底，单一强调色从自有/实拍资产采样；并在样式顶部内联 `master/templates/starter-compliance.css` 零风格合规底板；素材优先级 `实拍 ＞ 授权图库 ＞ AI 生成 ＞ 代码绘图`。同页所有照片须保证色温、布光、时代感与锐度同源统一，严禁将低质感生活抓拍/HDR 风景照与精修棚拍图混拼。
- **动效**：全站只许 1 种缓动性格（`--ds-ease`），常规过渡 `140–240ms`（上限 `≤ 0.5s`），只动 `transform`/`opacity`/`color`；必须提供 `@media (prefers-reduced-motion: reduce)`。
- **浏览器原生交互原语优先（单文件 `.html` 铁律）**：弹窗用 `<dialog>` + `::backdrop`；菜单/浮层用 `popover` + `popovertarget`；互斥折叠用 `<details name="...">`；显隐过渡用 `@starting-style` + `transition-behavior: allow-discrete`，禁止手搓残缺 JS + `z-index: 9999`。
- **规范护底线、不锁创意（语境与破格）**：先确立创意概念与视觉重心，再对照规范做兜底体检——规范绝不能反过来压死思维与表现力。按《开工声明》锁定 `Showcase` 或 `Tool` 语境；明确视觉意图需要突破常规参数时，通过 `data-ds-deliberate="..."` 显式声明破格（对比度、焦点环、无障碍名与防溢出底线除外）。

### 3. 动笔前三步自检
1. 先写《开工声明 v3》并确认 `PRODUCT.md`（过简报体检）、`DESIGN.md`（含无字剪影与资产清单）及内库引用已落盘；
2. 用一句话验证方案独特度：如果把品牌名换成同行，这套骨架与色彩是否依然成立？若成立，重写方向后再写代码；
3. **遮字剪影自检**：遮掉所有文字后，版面是否退化为“顶栏→大图+标语→3栏→左图右文→页脚”的 AI 填表模板？多版并排是否撞脸？若是，先重做构图再写代码。
