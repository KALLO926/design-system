# AGENTS.md — LIM DESIGN 仓库智能体入口约定

本仓库为 **纯设计体系正本（Pure Design System Repository）**，严禁将业务交付物、练习页面、第三方整页临摹或本机绝对路径提交入库。

## 1. 单一入口

每次任务先读 [设计契约](contract/design-contract.md) 与 [反例库](contract/design-anti-examples.md)。设计、局部修改、界面审查和按需学习从 [LIM DESIGN 主技能](skills/lim-design/SKILL.md) 进入。完整分级与门禁见 [体系总纲](master/design-system-master.md)。

## 2. 仓库边界与提交硬门禁
- **严禁入库目录**（已写入 `.gitignore`）：`deliverables/`、`lianxi/`、`replicas/`、`forensics/`、`.blind-review-pack/`。
- **严禁写入本机路径**：所有文档与脚本禁止写入个人用户目录绝对路径或硬编码本地盘符路径（由 `npm run lint:repo` 自动拦截）。
- **文档不硬写动态计数**：实时资产数量统一通过 `npm run report -- --summary` 查看，不在入口文档抄死数字。
- **修改体系后必跑全检**：`npm run check`（依次执行 `check:fast` 与 `check:browser`，浏览器回归需安装 Chromium，全部零报错方可提交）。

## 3. 能力边界与务实协作规范（定版）
- **明确本库定位（保下限与工程稳定）**：本仓库负责兜住工程质量（离线字体、零溢出、对比度、焦点环、零控制台报错、`patterns/` 常规组件与清晰原型），**不负责**替代专业美术资产生产，也不指望靠堆砌文字经验条目自动获得人类设计师直觉。
- **停止空转堆料**：现有 `aesthetics/` 条目与反例库已足够覆盖常规校验，不再为了“学习积累”继续批量新增文字口诀或拆解笔记；工程门禁全绿仅代表无工程硬伤，不等于审美达标。
- **高颜值页面协作纪律**：① 真实视觉资产先行（真产品界面、实拍或统一画风生图），禁止拿 CSS 渐变方块冒充定制插画；② **先做透首屏并经用户确认，再向下铺展整页**，避免一次性闷头生成长页后整页返工；③ 布局分隔仅用 `--ds-border-subtle` 或留白，`--ds-border`（≥3:1）严格留给真实交互控件。
