# Step 4 运行时编译卡 · 轻量语义与工程审查

> 编译来源：`skills/better-interface/SKILL.md` + `LOCAL-NOTE.md`（已剔除上游 `interface-review` 悬空转交逻辑，并将可机检项全部移交第 3 步 `tools/design-gate.mjs`）。
> **前提**：必须先通过 `tools/design-gate.mjs`（零 P0）才允许进入本步。`design-gate.mjs PASS` 仅证明无工程与无障碍硬伤，不代表审美成立或差异化达标。

## 1. 本步只查机器查不出来的 6 项语义问题

| 域 | 核心检查点（只查人工/语义判断） | 触发等级 |
|---|---|---|
| **1. 信息架构与视线顺序** | 每屏是否只有一个第一眼视觉重心；分组是否靠距离而非框线/底色；卡片嵌套是否 `≤2` 层；有无 PPT 式横带堆叠或同构卡片阵 | P1 |
| **2. 文案清晰度与去套话** | CTA 是否用主动动词（“保存修改”而非“提交”）；前后端状态命名是否一致；是否去除感叹号、空洞营销词（赋能/颠覆/Magic）与无来源信任徽章 | P1 |
| **3. 边缘态与交互语义完整** | 空态是否给出下一步行动引导；报错是否明确原因与恢复路径；超长文本/大数字溢出是否不撑破布局；破坏性操作是否有确认或撤销；AI 结论是否附来源或置信度说明；状态含义是否不单靠颜色表达（须有图标/文字/描边配合） | HIGH (触发器) |
| **4. 删除优先重构（Cheapest Fix）** | 按 **①删除 → ②用原生 HTML 控件 → ③复用现有 `--ds-*` token → ④修正数值 → ⑤最后才新增** 顺序提出修改；能删掉的分隔线/包装容器/冗余动效直接标为删除项 | P1 / CANDIDATE |
| **5. 真实认知摩擦与工程语义** | 表单是否不阻断 `onPaste`；日期/货币是否本地化（`Intl.*`）；截断文本是否提供完整值查看路径；仅靠滚动边缘或无提示折叠藏住的关键控件必须暴露 | HIGH (触发器) |
| **6. 原创度、素材同源与防换皮** | 遮字后是否退化为 AI 填表模板；多版本是否同图同文案换皮；同页照片色温/光影/画风是否割裂；照片上是否存在生硬黑块/色块“膏药”压字压主体；文案是否充斥假品牌公关套话 | HIGH (触发器) |

## 2. 按需下钻规则（不再全量加载 35 个文件）
- **常规任务（L1a / L1b）**：仅凭本卡完成审查即可，不加载 `skills/better-interface/references/`。
- **复杂任务（L2）或命中特定疑难**：按域按需只读对应的单文件模块：
  - 复杂表单/键盘焦点/ARIA → `skills/better-interface/references/better-accessibility.md`
  - 复杂表格/多栏排版 → `skills/better-interface/references/better-layout.md`
  - 长文/混排/OpenType → `skills/better-interface/references/better-typography.md`
  - 复杂错误与空态文案 → `skills/better-interface/references/better-writing.md`

## 3. 输出格式（精简证据表）
仅输出存在问题的行（无问题则直接声明 `Semantic Review: PASS`），每行必填：
`| 级别 (HIGH/P1/CANDIDATE) | 域 | 位置 (selector/line) | 现状 | 最小改动（优先删除/原生） | 原因 |`
