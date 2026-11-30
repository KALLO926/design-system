# LIM DESIGN 体系总览（v3.1）

一份文档看全：四层架构、统一五步门禁流水线与治理闭环。本版完成契约减负、9+6 双层 OKLCH `:root` 接口统一、`prd-gate` + `design-gate v3.1` 全状态门禁收口、B 端模式与原生动效双轨补齐及仓库工程规范化。

## 一、全景：四层

| 层 | 职责 | 核心物件 |
|---|---|---|
| 判断层 | 定义「什么算好、什么不许」 | `contract/design-contract.md`、`design-anti-examples.md`、`design-lessons.md`、`contract/anchors/`、`master/design-system-master.md` |
| 执行层 | 实际设计交付链 | `skills/runtime/` 编译卡 ＋ `master/templates/starter-compliance.css` ＋ `tools/`（见 `tools/README.md`）＋ `skills/SKILLS-ROUTING.md` |
| 资产与经验层 | 持续积累已验证模式、配方与审美资产 | `patterns/index.json`（UI 标准模式）、`research/recipes-index.json`（动效配方，高危默认屏蔽）、`aesthetics/`（源码目录、启发式、离线原语与拆解笔记） |
| 治理层 | 防膨胀、防冲突、量化闭环 | 契约双上限、规则代码化下沉（`design-gate.mjs` `G00`–`G19` + `aesthetics-lint.mjs` `L01`–`L10` + `repo-lint.mjs` `R01`–`R05`）、`contract/metrics-ledger.jsonl` ＋ `tools/weekly-report.mjs` 周五 4 指标复盘 |

## 二、判断层：分层加载

| 文件 | 现行定位 | 常规任务加载时机 | 容量约束 |
|---|---|---|---|
| `contract/design-contract.md` | **唯一判断正本**（仅收审美与验收红线） | 每次任务＋每日自学习**必读** | ≤95 行且 ≤4,500 字 |
| `contract/design-anti-examples.md` | 否决手法速查表（含聚合标本＋二阶默认） | 每次任务＋盲审标尺包**必读** | ≤80 行 |
| `contract/design-lessons.md` | 活跃教训缓冲区（已晋升项归档至 `contract/archive/`） | 开工按需扫读，周五强制分流 | ≤80 行 |
| `contract/anchors/` | 盲审反例锚点（仅放反例图，不放好样张防带偏） | 盲审子 Agent 启动时注入 | 总计 < 500KB（无图自动降级） |
| `master/design-system-master.md` | 流程、分级、15 槽 `:root` 契约与工具手册 | L2 启动、改流程、周五复盘**按需查阅** | 不随 L0/L1a 全量载入 |

## 三、执行层：统一五步门禁流水线（Gate 1–5）

| 门禁步 | 环节 | 入口 / 工具 | 核心产出与硬门槛 |
|---|---|---|---|
| **Gate 1** | **需求收敛与轻量 PRD** | `master/templates/PRODUCT.template.md` + `node tools/prd-gate.mjs` | 按 L1a（1–3 节）/ L1b·L2（全 8 节 Showcase/Tool 双轨）落盘 `PRODUCT.md`，须过 **`prd-gate` 零 P0** |
| **Gate 2** | **灵感发散、定调与资产构图** | `skills/runtime/step1-direction.md` + `query-aesthetics` + `seed-direction` + `color-tool` + `asset-tool` / `EGO Lite` | 真实参考量测 + 正交发散 + 同源选片 + `DESIGN.md`（无字剪影＋9+6 `:root` 色表）→ **✋ 带图/动图确认后写代码** |
| **Gate 3** | **精工实现与前置机检** | `master/templates/starter-compliance.css` + `node tools/design-gate.mjs` | 三层规则 `G00`–`G19`（P0 焦点真聚焦/对比度/压图/溢出/无障碍/图比例/离线字体；P1 靶标/弹窗/Token 等），**零 P0 放行** |
| **Gate 4** | **轻量语义审查** | `skills/runtime/step4-semantic-review.md` | 仅查机器查不出的 **6 项**语义问题（视线顺序、文案、边缘态、删除优先重构、真实认知摩擦、原创度/同源） |
| **Gate 5** | **受控校准盲审与复盘回流** | `tools/blind-review-pack.mjs` ＋ 无过程上下文子 Agent ＋ `tools/weekly-report.mjs` | L1b/L2 方向切片走 `(A,B)/(B,A)` 成对交换；交付走「盲读反推＋硬红线二值＋首屏延续核对」（熔断 ≤3 轮），结束后入账回填 |

## 四、任务流与分级（L0 / L1a / L1b / L2）

1. **分级**：L0 微调（`design-gate` 机检后交付）；L1a 体系内延展（PRD 1–3 节、复用母版、单轮锚定盲审）；L1b 常规新设计（2 个实质分化切片成对盲审筛选）；L2 旗舰级（3 个实质分化切片＋全量资产盘点＋完整五步门禁）。
2. **消费闭环**：L1a+ 开工前按场景运行 `node tools/query-aesthetics.mjs --stage step1-direction --surface <showcase|tool> --with-patterns --with-recipes`（核对 `break_when` 与 `conflicts_with`），使用 `node tools/color-tool.mjs --derive "<主色>" --mode both` 生成 9+6 双层 `:root` 契约块。
3. **双通道交付**：单文件 `.html`（换版本号防缓存 ＋ 离线降级系统栈，可选 `--vanilla-only` 直筛原生动效）＋ 工程/Space 版。

## 五、资产库与治理闭环（实时盘点运行 `npm run report -- --summary`）

- **模式库（`patterns/`）**：收录经 Playwright 双视口 `design-gate` 验证的展示型与 B 端高密度模式，维护含 `surface` / `used_in` 的机读索引 `patterns/index.json`。
- **做法卡（`research/recipes-index.json`）**：索引 `research/component-recipes.md`，支持原生 HTML/CSS/WAAPI 零依赖双轨筛选（`--vanilla-only`），高危装饰卡标记 `default_visible: false` 默认过滤。
- **审美与启发式库（`aesthetics/`）**：涵盖源码参考目录（`showcase-catalog.md` / `index.json`）、场景化启发式（`heuristics.json`）、单文件离线原语（`primitives/`）、拆解笔记（`notes/`）与视觉切片（`archetypes/`），配套 `query-aesthetics.mjs` v3.1 与 `npm run check` 一键门禁。
- **观测账本与周五 4 指标（`tools/weekly-report.mjs`）**：通过 `contract/metrics-ledger.jsonl` 自动追踪 kk 一次通过率、盲审平均返工轮次、规则代码化率与内库消费率，并回填 `validated_in` / `used_in`。
