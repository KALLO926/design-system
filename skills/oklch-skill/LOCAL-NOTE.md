# 本地定位说明（2026-11-29 补齐 · WU-05）

- **现行定位**：Gate 2 色彩理论与 P3 色域参考手册，**确定性配色计算一律优先使用 `node tools/color-tool.mjs --derive "<主色>" --mode both`** 生成 9+6 双层 OKLCH Token。
- **与本地契约的冲突覆写（一律以 `contract/design-contract.md` 为准）**：
  1. **不输出 Tailwind `@theme`**：单文件 `.html` 交付采用标准 `:root` 9+6 `--ds-*` CSS 变量接口，不使用本包中面向 Tailwind v4 的 `@theme` 语法。
  2. **底面彩度与 AI 默认色红线**：无项目 `PRODUCT.md`/`DESIGN.md` 明确品牌色块依据时，页面/微底/浮层彩度严格压在 `C ≤ 0.02`，且禁滑向墨绿/米黄底；强调色必须注明从自有实拍/资产采样的真实部位。
  3. **对比度实测口径**：以真实浏览器 WCAG AA（正文 `≥ 4.5:1`、控件与大字 `≥ 3:1`）为准，`design-gate.mjs` 为强制前置门禁。
