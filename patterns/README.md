# UI 模式库

[机读索引](index.json)登记每份模式报告的稳定 ID、场景、阶段、适用条件和失效边界。可复用条目标为 `reusable`，Linear、Oatly、Raycast 的来源研究标为 `reference`。

```sh
npm run --silent query -- --mode craft --surface tool --stage step3-code --with-patterns --query "高密度数据表排序" --json
npm run --silent pattern:example -- data-table-dense > /tmp/lim-table.html
```

有浏览器回归的条目会列出 `example`、共享的报告第 6 节以及检查范围。示例导出与浏览器套件读取同一份代码。查询中的 `used_in` 和 `validated_in` 分别表示项目引用和有证据的项目验证。

新增模式按 [学习指引](../skills/ui-pattern-learner/SKILL.md) 和 [报告模板](REPORT-TEMPLATE.md) 编写，同步更新索引并运行 `npm run check`。源站快照、临摹沙盒和过程截图保留在项目工作区。
