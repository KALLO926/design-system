# LIM DESIGN 体系总纲 · 设计交付与按需学习（v3.2）

版本：2026-12-02 v3.2（双模块架构收口：明确 **LIM DESIGN** 交付引擎与 **LIM DESIGN LEARN** 按需学习引擎边界，停用日常空转堆料；Gate 2 升级为先空手立意 + `--mode craft` 去皮肤手艺检索 + 先做透首屏确认再铺整页；Gate 4 升级为「设计师四问」；明确 `--ds-border` 仅限交互控件、布局分隔用 `--ds-border-subtle` 或留白）
定位：流程、分级、Token 接口与工具操作元规则总纲；审美与验收红线以 `contract/design-contract.md` 为唯一正本，冲突时以契约为准。（`v2.3` 与 `v2.2` 统一归档在 `archive/master/`。）

---

## 一、双模块架构与顶层纪律

体系由 **LIM DESIGN（设计交付引擎，保工程下限与体验稳定）** 与 **LIM DESIGN LEARN（按需学习引擎，项目缺口或点名时定向取证）** 两大模块构成，通过**共享中枢（`contract/` 契约＋教训＋反例＋锚点图、`patterns/` 模式库＋`index.json`、`research/` 调研资产＋`recipes-index.json`、`aesthetics/` 审美原理与原语库）**咬合运转：
1. **判断唯一正本**：`contract/design-contract.md`；kk 当场指令高于一切成文规则。
2. **第三方技能源码不改、运行时用编译卡**：常驻流水线默认读取无冲突的编译版指令卡（`skills/runtime/`）；调用流水线外第三方技能前必读同目录 `LOCAL-NOTE.md` 冲突覆写。
3. **确定性前置、概率性后置**：Gate 1 由 `tools/prd-gate.mjs` 拦截、Gate 3 由 `tools/design-gate.mjs` 在浏览器审查前拦截，未过零 P0 不得进入下阶段或盲审。
4. **判分与制作分离，校准替代裸打分**：制作方自评分不作数；视觉验收走**无过程上下文、带 ≤30 行标尺包与 `contract/anchors/` 锚点**的受控盲审。
5. **高颜值协作与防空转纪律**：真实视觉资产先行（禁 CSS 色块冒充插画）；品牌页先做透首屏并经用户确认再铺展整页；停止无目标日常堆料学习。

---

## 二、实战工作流（四级分级 + 统一五步门禁流水线）

### 2.1 四级任务分级

| 级别 | 适用范围 | 必须走的步骤 | 可跳过 / 降本规则 |
|---|---|---|---|
| **L0 小修/微调** | 改文案、调间距、修局部 Bug、微调已有组件 | 读契约 → 修改 → `design-gate` 机检 → 交付 | PRD、方向稿、全量调研、盲审 |
| **L1a 体系内延展** | 已有明确视觉语言/母版的新页面或功能页 | `PRODUCT.md`（1–3 节，`prd-gate`）→ 查内库 → 开工声明 + `:root` → 复用母版制作 → `design-gate` → 语义审查 → 单轮锚定盲审 | 联想探索、多方向切片 |
| **L1b 常规新设计** | 无现成母版的单页、功能模块、组件重构 | 完整 8 节 `PRODUCT.md`（`prd-gate`）→ 查内库 + 发散 → **2 个实质分化切片（成对盲审筛选）** → 全页实现 → Gate 3–5 全门验收 | 免做 3 版全页，方向稿仅做「首屏＋1 个核心区」 |
| **L2 旗舰/全新** | 全新品牌、大型官网、从零建视觉体系 | 完整 8 节 `PRODUCT.md`（`prd-gate`）→ 查内库＋真实参考＋发散 → **3 个实质分化切片（成对盲审筛选）** → 全量资产盘点 → Gate 3–5 全门验收 | 可派生独立视觉规范简报 |

### 2.2 统一五步门禁流水线（Gate 1–5）

| 门禁 | 环节与工具链 | 核心职责与确认门 |
|---|---|---|
| **Gate 1** | **需求与轻量 PRD**：`master/templates/PRODUCT.template.md` + `node tools/prd-gate.mjs <PRODUCT.md>` | L1a 填 1–3 节、L1b/L2 填全 8 节（Showcase/Tool 双轨：Appetite / `REQ-*` / `No-Gos` / `Rabbit Holes` / 四态业务语义 / Anti-Brief）；**须先跑通 `prd-gate` 零 P0** |
| **Gate 2** | **空手立意、定调与资产构图**：`skills/runtime/step1-direction.md` + `query-aesthetics.mjs --mode craft` + `seed-direction.mjs` + `color-tool.mjs` + `asset-tool.mjs` / EGO Lite + `DESIGN.template.md` | 包含工作室前置四子步：① 先空手立意（枪毙默认壳与后台 UI 味、从产品真相生长），再用 `--mode craft` 查去皮肤底层原理与模式；② 真实参考量测或 `seed-direction.mjs --count <2\|3> --type <showcase\|tool\|editorial\|commerce>` 正交发散 → **✋ 确认点 1（拍板后再拍图）**；③ `asset-tool.mjs` / `ego-flow-workflow.md`（`npm run flow:check`）同源资产选片；④ 落盘 `DESIGN.md`（无字剪影草图、Asset Manifest、9+6 色表）→ **✋ 确认点 2（先做透首屏并附可视化图/动图，拍板后再铺展整页）** |
| **Gate 3** | **精工实现与前置确定性机检**：`master/templates/starter-compliance.css` + `:root` 15 槽 + `node tools/design-gate.mjs <html\|url> [--strict-tokens] [--offline]` | 执行三层规则 `G00`–`G19`：核验 `:root` Token（`--ds-border` 仅用于交互控件，布局分隔改用 `--ds-border-subtle` 或留白）、模拟 Tab 真聚焦环、多层遮罩/底图对比度、隐藏 `<dialog>`/`[popover]` 展开扫描、WCAG 2.2 `24×24px` 触控靶标、横向溢出、图片比例与暗色自动复测（**零 P0 方可放行**） |
| **Gate 4** | **轻量语义审查**：`skills/runtime/step4-semantic-review.md` | 仅查机器查不出的 **6 项语义与认知问题**（视线顺序、文案主动动词、边缘态完整度、删除优先重构、真实认知摩擦、原创度/去壳与去后台 UI 味「设计师四问」） |
| **Gate 5** | **受控校准盲审与战后回流**：`tools/blind-review-pack.mjs` ＋ 隔离对话子 Agent ＋ `tools/weekly-report.mjs` ＋ `contract/anchors/` | L1b/L2 方向走 `(A,B)/(B,A)` 两次交换消偏盲评；交付走三阶段盲读标尺包；结束后跑 `weekly-report.mjs --record` 入账 `metrics-ledger.jsonl` 并自动回填 `validated_in` / `used_in` |

**仲裁序位**：整体审美成立与真实感 ＞ `design-gate` 硬红线（P0 阻断） ＞ `step4-semantic-review` 语义与无障碍触发器（P1 必改或留痕豁免） ＞ 细微调整建议（CANDIDATE）。

### 2.3 合规层 `:root` 双层 15-Token OKLCH 接口（`color-tool.mjs --derive --mode both` 一键派生）

仅锁接口槽位与对比度边界，不预设风格默认色；生成页面时在 `<style>` 顶部声明（核心 9 槽必填，`G00` 校验；状态 6 槽按需消费；有视觉破格标 `data-ds-deliberate="理由"`，不豁免 P0 客观底线）：

```css
:root { /* Core Required (9 Slots) — 必 declare，G00 校验 */
  --ds-bg-page: /* oklch(...) C<=0.02 */;
  --ds-bg-subtle: /* oklch(...) C<=0.02 */;
  --ds-bg-surface: /* oklch(...) C<=0.02 */;
  --ds-border: /* 控件/交互描边，对相邻面 >=3:1 */;
  --ds-accent: /* 唯一强调色，注明资产采样出处 */;
  --ds-text-muted: /* 次要文字，对底 >=4.5:1 */;
  --ds-text-primary: /* 核心正文/标题，对底 >=7:1 (底线 4.5:1) */;
  --ds-radius-unit: /* 本方向唯一圆角基数，如 0px / 4px / 6px / 12px */;
  --ds-ease: /* 本方向全站唯一缓动性格，如 cubic-bezier(0.22, 1, 0.36, 1) */;

  /* State Semantic (6 Slots) — 标准状态与反白，color-tool --derive 同步输出 */
  --ds-on-accent: /* 强调实底上的高对比文字 (>=4.5:1) */;
  --ds-accent-hover: /* 强调色悬停/按下明度偏移态 */;
  --ds-border-subtle: /* 纯视觉弱分隔发丝线（允许 <3:1） */;
  --ds-danger: /* 唯一错误警示色 (>=4.5:1)，仅用于边框与文字 */;
  --ds-scrim: /* 弹窗背板 / 压图渐变遮罩，如 oklch(0.14 0.005 H / 0.62) */;
  --ds-disabled-opacity: 0.5; /* 全站统一禁用透明度 */
}
```

### 2.4 受控盲审协议与标尺包（≤30 行，防带偏版）

1. **L1b / L2 方向筛选（成对比较）**：对切片 `(A, B)` 执行 `(A 左, B 右)` 与 `(B 左, A 右)` 两次盲评，两次结论一致方判定胜出，消除 VLM 位置偏见。
2. **交付验收标尺包（≤30 行，隔离制作对话与源码，不放全局好样张）**：

```markdown
## 受控盲审标尺包（先看图盲读，再对照本项目 PRODUCT.md + DESIGN.md；严禁向单一风格收敛）
- 第一阶段 · 盲读反推（只看默认态桌面＋手机截图，先回答再核对项目文档）：
  1. 第一眼最先落到哪里？（须命中本项目 `PRODUCT.md` 的唯一核心焦点，偏离即 FAIL）
  2. 遮住品牌名像什么品类/档次？是否符合本项目气质，有无像换皮模板？
  3. 画面是否过空（信息贫瘠）或过杂（噪音干扰核心任务）？
- 第二阶段 · 硬禁区 P0 二值表（对照 contract/anchors/anti-*.webp，任一 FAIL 驳回并标位置）：
  1. 纸面/档案风、PPT 式横带堆叠、无 `DESIGN.md` 依据的 AI 默认套路配色（墨绿/米黄/蓝紫光晕三件套）
  2. 多图主体/画风割裂、压图/压视频文字不可读、代码简笔画冒充核心产品资产
  3. 同图同文案换皮冒充多方向、假交互空壳或真实数据溢出撑破容器
- 第三阶段 · 延续性与场景匹配核对：
  - L1b/L2 对照本轮已选首屏切片：下方各区是否延续同等工艺，有无退化成通用三列卡片？
  - 密度匹配场景：展示型与高密度工具型各按 `PRODUCT.md` 评估，不默认“越空越极简越好”。
- 结论：仅输出 PASS / FAIL（含具体可定位缺陷）；返工熔断上限 ≤3 轮。
```

### 2.5 交付与回流
- **状态实测**：交付前制作方实测 hover/focus/selected/disabled 四态＋Tab 焦点路径；数据界面附空态/加载态/错误态截图。
- **双通道与防缓存**：单文件 `.html`（改版换 `_v2/_v3` 文件名；`--offline` 时中文降级系统栈并用 `asset-tool.mjs` 内联 WebP/SVG/WOFF2 子集）＋ 工程版；汇报先人话变化、后验证证据。
- **回流与记账**：kk 判定当轮入契约与 `anchors/`（否决入反例库）；项目教训入 `contract/design-lessons.md`（每项目 ≤2 条）；交付收尾运行 `node tools/weekly-report.mjs --record` 写入 `contract/metrics-ledger.jsonl` 并自动回填 `heuristics.json` (`validated_in`) 与 `patterns/index.json` (`used_in`)。

---

## 三、LIM DESIGN LEARN（按需学习体系）与量化复盘

> **运行模式（2026-12-02 定版）**：停用日常无人值守空转堆料；**LIM DESIGN LEARN** 默认采用**按需触发**（仅在项目遇到具体体验缺口或用户点名参考站时启动），双轨分工如下：

- **组件模式线（`patterns/` · `skills/ui-pattern-learner/SKILL.md`）**：管单个可复用商业组件/区块的像素级状态规范（Step 0 本地化 → Step 1 `getComputedStyle` 复核 → Step 2 状态差值/DOM 考古 → Step 3 三问解剖 → Step 4 沙盒临摹＋分层盲审 → Step 5 落盘完成报告＋第 6 节代码回跑 `design-gate` 校验＋同步更新 `patterns/index.json`）。
- **原理与原语线（`aesthetics/` · `forensic-extract` / `replica-diff` / `auto-learn`）**：管跨题材底层设计原理（`principle` + `variations`，去皮肤化写入 `heuristics.json`）与单文件离线交互原语（`primitives/`）；`auto-learn.mjs` 仅在用户显式开启定向采风时手动调用；任何新增资产须通过 `npm run check`（含 `aesthetics-lint` `L01`–`L10` 与回归测试）。
- **复盘 4 项量化指标**（按需运行 `node tools/weekly-report.mjs --summary` 产出）：
  1. **kk 一次通过率**（`< 70%` → 补齐标尺包/锚点图/反例库）；
  2. **盲审平均返工轮次**（`> 1.5` 轮 → 将高频驳回项下沉至 `tools/design-gate.mjs`）；
  3. **规则代码化率**（可机检红线数 ÷ 总硬红线数，保证契约常留 `≥ 20` 行余量）；
  4. **内库消费率**（连续 2 周 `< 30%` → 暂停泛化学习，优先优化 `index.json` 检索字段）。
