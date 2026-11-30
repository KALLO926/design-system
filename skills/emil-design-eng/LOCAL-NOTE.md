# 本地定位说明（2026-11-29 补齐 · WU-05）

- **现行定位**：流水线外点名参考（交互细腻度、光学对齐、微交互手感与组件工程细节）。布局与 Gate 1/2 方向定调完成前不启用。
- **与本地契约的冲突覆写（一律以 `contract/design-contract.md` 为准）**：
  1. **单一缓动性格**：上游包含 `scale(0.95)` 等常见技巧与动画建议——全站只许采用项目 `DESIGN.md` 已定死的一种 `--ds-ease`，状态动效上限 `≤ 0.5s` 且必配 `@media (prefers-reduced-motion: reduce)`。
  2. **禁用强制表格式复述限制**：上游要求输出固定 Before/After 表格——进入本项目 Gate 4 审查时改按 `skills/runtime/step4-semantic-review.md` 六项语义输出。
  3. **交互对比度底线**：任何边框、按压或选中反馈必须保证真浏览器实测 `≥ 3:1` 对比度与独立 `:focus-visible` 焦点环。
