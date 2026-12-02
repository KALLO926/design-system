# aesthetics/ · LIM DESIGN LEARN 原理与交互原语线

定位：隶属于 **LIM DESIGN LEARN（按需学习引擎）** 的**中宏观审美原理与可执行交互原语模块**（双轨覆盖：**带公开源码的交互/网页案例** ＋ **海报/品牌平面构图与色彩案例**）。不存可直接照搬的换皮模板，也不再为了“学习积累”每日空转堆料；仅在**项目遇到具体体验缺口或用户点名定向取证时按需触发**，把优秀案例去皮肤化拆解为**可按场景精准调用的底层原理（`principle`/`variations`）与离线交互原语（`primitives/`）**。

---

## 一、在 LIM DESIGN LEARN 中的分工与交接边界

| 目录 / 模块 | 定位 | 协同与交接关系 |
|---|---|---|
| `aesthetics/`（本区） | **LIM DESIGN LEARN · 原理与交互原语线**（构图骨架、去皮肤原理、潘通色卡关系、离线物理原语） | 聚焦跨题材底层原理与原生交互机制；原创项目默认通过 `query-aesthetics --mode craft` 过滤整站皮肤仅召回原理与手艺；发现值得沉淀为生产级组件模式的候选时，记入 `research/learning-sources.md` 交由 `ui-pattern-learner` 走沙盒临摹 |
| `patterns/` | **LIM DESIGN LEARN · 组件模式线**（方法：`skills/ui-pattern-learner/SKILL.md`） | 与本区互补：`patterns/` 管单个可复用商业组件/区块的精确像素、状态与 `design-gate` 校验，`aesthetics/` 管跨题材决策原理与原生交互原语 |
| `research/learning-sources.md` | **按需学习选材池**（无源码的真实上线产品本体） | 发现渠道（如 Minimal Gallery）只用于按需发现单页本体，严禁把目录索引站本身放入学习队列 |
| `contract/design-contract.md` | **审美判断正本** | 冲突时一律以契约为准；未跨项目验证的候选规律先记入 `heuristics.json`（`draft`）或 `contract/design-lessons.md`，经 ≥2 个不同题材实战验证（`verified`）后再提案晋升至 `contract/design-contract.md`（由 kk 拍板） |

---

## 二、目录结构

- `README.md`：本区定位、学习方法与任务转化闭环。
- `showcase-catalog.md`：按 5 大类别整理的**带公开源码**优秀网页集合（含审美观察点与契约避坑提示）。
- `index.json`：源码集合的机读索引，按 `study_layer`（学习层级）与 `best_for_stage`（适用流水线阶段）标注（实时资产数运行 `npm run report -- --summary` 查看）。
- `heuristics.json`：**核心经验库**——按设计难题/触发场景索引的去皮肤化决策单元（`when` / `principle` / `variations` / `instead_of` / `do` / `break_when`），供 Agent 做设计时通过 `--mode craft` 检索消费。
- `primitives/`：**可执行交互原语库（程序化记忆）**——剥离原站皮肤与重依赖后，用原生轻量代码重写并经浏览器实测跑通的交互机制模块（如双循环定格笔触、物理回缩轨迹），与 `heuristics.json` 的 `primitive` 字段双向绑定，确保不仅“懂道理”，还能“真做得出同样手感”。
- `archetypes/`：**代表性视觉原型切片图（WebP）**——配合拆解笔记与启发式留存的关键区块紧凑视觉切片，避免引用不可移植的本机临时截图路径。
- `auto-learn/`：**按需采风工具目录（日常定时默认暂停）**——含多源候选队列（`queue.json`）、手动采风执行手册（`PLAYBOOK.md`）与历史学习日志（`daily-log.md`），仅在用户显式开启定向采风时由 `tools/auto-learn.mjs` 驱动。
- `notes/STUDY-TEMPLATE.md`：单篇源码审美拆解笔记模板（拆解记录存放在 `notes/<YYYY-MM-DD>-<slug>.md`）。

---

## 三、七条实战铁律（2026-11-29 底层重构：防「学废话、做线框、假考核」）

1. **看图优先，严禁只读 CSS 文本写拆解**：动手前主 Agent 必须亲自读取原站首屏与核心区块高清截图，先判断画面视觉重心、负空间压迫感、字体性格与材质关系，再去查 DOM/CSS 印证；禁止只看子代理文字参数报告写拆解。
2. **查清「资产层 vs 代码层」，但严禁借「资产层」跳过视觉主角**：辨清边界是为了选对生产手段（实拍 / 生图 + `asset-tool.mjs` 压缩内联 / 精绘矢量 + 代码机制）；虚构品牌或专属硬件主角禁止拿带第三方品牌标的图库照冒充，本地生图遇 `429` 时强制按 `tools/ego-flow-workflow.md` 执行 `npm run flow:check` 走 `flow.google.com`（`Nano Banana 2.1` `x1`）静默接力，**严禁改用几行 `<rect><circle>` 简陋线框糊弄**。
3. **反常识淘汰门（拒收 CSS 基础废话）**：每条待写入 `heuristics.json` 的经验必须先回答「如果不写这条，AI 裸做会不会本来就这么写？」——凡是通用前端常识（如 0px 圆角、白底浅灰卡、hover 放大、toast/抽屉滑出），**一律拒收不入库**。
4. **剥离表皮、保留手法，不拿契约一刀切误杀**：契约防的是廉价模板表皮（如做旧发黄纸感、网红流光），背后的空间构图、穿透分层、边缘腐蚀和物理反馈手法可换材质完整吸收；同时严禁为迎合机检全绿而把页面阉割成寡淡白灰线框。
5. **四类能力分开学、分别落盘**：
   - 配色与排版 → 配色记录严格遵循 **2026-11-28 kk 明令**，以**核验后的潘通色号（`PANTONE ... C/TCX`）+ 面积占比 + 功能角色 + sRGB/OKLCH 映射**记成色卡组合（禁凭记忆编造色号）；排版记倍率、负字距与同心圆角关系，不背死 px；
   - 交互与物理 → 只写文字不算学会，必须独立重写并跑通可执行原语（`primitives/`）；
   - 真实材质感 → 仅当题材与产品材质资产有明确依据（并走 `data-ds-deliberate` 声明）时，才采用「真实位图/生图资产 + 边缘腐蚀 Shader + 低透明 `overlay` 融合层」协同；严禁在常规页面默认另贴无关噪点或做旧纸感；
   - 避坑边界 → 统一写成 `When / Instead of / Do / Break when` 进 `heuristics.json`。
6. **视觉 A/B 盲比淘汰门（不拿功能测试当审美考核）**：每次深度学习必须对**全新跨题材命题**分别产出「学前裸做基线页」与「应用所学后的实验页」，两张全屏截图并排交给无上下文评审（并向 kk 展示原图对比）；**若肉眼拉不开明显档次，直接判 0 分失败，删除本次笔记/原语/经验，不准入库**。
7. **原语默认交付单文件 `.html`（资产 Base64 内联）**：脱离本地服务与命令行，双击 `file://` 即可零 CORS 报错直接运行复验。

---

## 四、任务调用、治理门禁与回流闭环（确保学完真的用得上）

### 1. 设计任务中按阶段一键召回（跨三库加权排序 + `--mode craft` 去皮肤 + `--surface` 场景过滤）
支持中英文词边界分词、领域同义词扩展、去皮肤模式（`--mode craft`，过滤整站皮肤与同源限流）、场景过滤（`--surface showcase|tool|both`）与跨库联合检索（`--with-patterns` / `--with-recipes` / `--vanilla-only`）：
- **Step 1 定向构图期**：`node tools/query-aesthetics.mjs --mode craft --stage step1-direction --surface <showcase|tool> --query "<题材/难题>" --with-patterns`
- **Step 2 细化配色与排版**：`node tools/query-aesthetics.mjs --mode craft --stage step2-design --query "<关键词>"`
- **Step 3 编码与交互实现**：`node tools/query-aesthetics.mjs --mode craft --stage step3-code --query "<关键词>" --with-recipes --vanilla-only`（命中带 `primitive` 的条目，直接读单文件原语代码改写）

### 2. 战后一键回流与置信度晋升
- 实战生效回写（幂等去重，满 2 个不同项目自动升 `confidence: verified`）：  
  `node tools/query-aesthetics.mjs --validate <id> --project <项目名>`（或直接运行 `node tools/weekly-report.mjs --record ...` 一并记账回填）
- 实战踩坑补边界：`node tools/query-aesthetics.mjs --add-break <id> --note "<边界说明>"`
- 淘汰过时/翻车经验：`node tools/query-aesthetics.mjs --deprecate <id> --reason "<原因>"`

### 3. 自动化治理门禁（每次新增笔记/原语/经验后必跑）
- `npm run check`：一键执行 `repo-lint.mjs`（`R01`–`R05`）＋ `aesthetics-lint.mjs`（`L01`–`L10`）＋ `test-learning-system.mjs` ＋ `verify-v31-suite.mjs`。

### 4. 色彩校验与单文件资产处理（`package.json` 工具链）
- **色彩与潘通核对（`culori`）**：
  - `node tools/color-tool.mjs --inspect "#3F88F8"`（OKLCH 转换 + 底面彩度检测 + CIE ΔE 2000 潘通色号匹配）
  - `node tools/color-tool.mjs --contrast "#101820" "#F4F5F0"`（WCAG 正文/控件对比度校验）
  - `node tools/color-tool.mjs --derive "#0047BB" --mode light`（从品牌主色派生合规 `:root` 亮/暗双模 Token）
- **单文件资产压缩与矢量化（`sharp` + `svgo` + `vtracer` + `fonttools`）**：
  - `node tools/asset-tool.mjs --webp <in.png> --out <out.webp> --max 960 --quality 85 [--data-uri]`
  - `node tools/asset-tool.mjs --trace <in.png> --out <out.svg> [--colormode color|binary]`
  - `node tools/asset-tool.mjs --svgo <in.svg> --out <out.svg> [--data-uri]`
  - `node tools/asset-tool.mjs --subset-font <in.ttf> --text "标题字符" --out <out.woff2> [--css "FontName"]`
