# 按需采风与定向学习手册（LIM DESIGN LEARN · On-Demand Playbook）

> **运行状态（2026-12-02 定版）：日常定时自动学习默认暂停。**
> 遵循 `AGENTS.md`「停止空转堆料」原则：不再为了“学习积累”每日无人值守批量新增文字口诀或拆解笔记。本手册仅在**项目遇到具体体验缺口、或用户明确点名定向采风/拆解**时按需手动触发。

定位：隶属于 **LIM DESIGN LEARN 原理与交互原语线**，在按需触发时完成「**搜集或指定对象（网站 / 海报 / 交互）→ 拆解验证 → 去皮肤化转化为底层原理（`principle`/`variations`）与离线原语 → 门禁验收**」闭环。

---

## 一、按需执行流水线（5 步）

1. **Step 1 · 自动搜集去重入队（仅收单案例叶节点，过滤广告与目录站）**
   ```bash
   node tools/auto-learn.mjs --discover --limit 6
   ```
   从 `queue.json` 已启用的公开 RSS 源（Codrops、BP&O、Fonts In Use、Smashing Design）抓取最新网站、海报排版与交互单案例，自动过滤会议广告/纯水文、跨库去重并入队；目录索引站仅存 `discovery_channels`，严禁直接进入 `queue[]`。

2. **Step 2 · 均衡轮换挑选今日学习目标**
   ```bash
   node tools/auto-learn.mjs --pick
   ```
   按品类轮换（`web-design` / `poster-typography` / `interactive-motion` 交替，避免连续偏向单一类型）输出今日 **1 个深度对象** + **2 个轻采样对象**（与 `ui-pattern-learner` 共享每日总预算，不重复叠加）。

3. **Step 3 · 分类拆解与知识转化（严守 `aesthetics/README.md` 七条铁律）**
   - **深度对象（1 个）**：
     - **前置看图与反常识过滤**：主 Agent 必须先读取原站高清截图，确认存在「超出 AI 先验常识的视觉/编排/交互增量」再落盘；凡是基础 CSS/JS 常识（圆角、浅灰底、hover 缩放、普通 toast），直接 `--status skipped` 放弃，不准注水入库。
     - **网站设计 / 创意交互类（`web-design` / `interactive-motion`）**：先看图再查「资产层 vs 代码层」（视觉主角必须配真实高质量素材，虚构品牌/专属产品本地生图遇 `429` 时强制按 `tools/ego-flow-workflow.md` 跑 `npm run flow:check` 调 Flow `Nano Banana 2.1` `x1` 接力，严禁几何线框占位）→ 按 `STUDY-TEMPLATE.md` 写入拆解笔记（含第 0 节原图/反常识自检、核验潘通色卡表与第 6 节 A/B 盲比考核）→ 提炼 1–2 条真正高增量的 `When / Instead of / Do / Break when` 写入 `heuristics.json`（v2.1，互斥项对称写 `conflicts_with`）→ 交互机制类同步落盘单文件原语 `aesthetics/primitives/<slug>.html`（资产经 `asset-tool.mjs` 压缩 Base64 内联）。
     - **海报 / 平面排版类（`poster-typography`）**：严禁照搬海报图形与做旧纸感，只拆解可迁移到网页 Hero / 展示页的结构关系（视觉重心、非对称网格、字阶倍率、色温阶梯），按模板严格用核验过的潘通色号（`PANTONE ... C/U/TCX`）+ 面积占比记录色卡组合，提炼 `design-relation` 经验写入 `heuristics.json`（同步维护对称 `conflicts_with`）。
   - **轻采样对象（2 个）**：只做 3 分钟快扫（看 1 个最亮眼的排版/色彩/交互点），不写完整笔记与原语，直接执行 `node tools/auto-learn.mjs --mark <id> --status sampled --note "<1行观察>"`（脚本会自动幂等追加 `daily-log.md`，勿再手工重复写入）。

4. **Step 4 · 视觉 A/B 盲比 + 自动化门禁验收（任一不通过不得入库）**
   - **视觉 A/B 盲比（核心考核）**：用全新跨题材命题产出「学前裸做基线图」与「学后实验图」，并排截图盲审确认肉眼档次明显提升，结果写入笔记第 6 节；若拉不开档次，直接回滚删除本次产物，不准入库。
   - **自动化代码门禁**：
     ```bash
     node tools/aesthetics-lint.mjs
     node tools/test-learning-system.mjs
     ```
     若新增单文件 `.html` 原语，须额外通过 `node tools/design-gate.mjs <primitive.html> --offline` 与浏览器实测（有明确视觉依据时用 `data-ds-deliberate` 声明，严禁为迎合全绿阉割成简陋线框）。

5. **Step 5 · 状态回写与日报落盘**
   ```bash
   node tools/auto-learn.mjs --mark <id> --status learned --note "<笔记与经验ID>"
   # 轻采样完成：--status sampled
   # 遇登录墙/超时/纯广告：--status skipped --note "<原因>"
   ```

---

## 二、何时触发本手册（按需启用约定）

- **默认状态**：不挂载定时任务，不每日空转执行。
- **触发条件**：仅当真实项目出现明确设计/交互缺口，或用户主动点名“采风 / 拆解某参考站”时，手动运行上述 5 步（或直接用 `npm run learn:extract` / `npm run learn:diff` 针对指定 URL 做定向取证）。
- 每次按需学习结束后，汇总「本次对象、新增原理/原语 ID、门禁结果」写入 `aesthetics/auto-learn/daily-log.md`。
