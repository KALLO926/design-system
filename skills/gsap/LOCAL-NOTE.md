# 本地定位说明（2026-11-29 补齐 · WU-05）

- **现行定位**：点名参考（仅当 `kk` 点名或任务需要复杂滚动叙事/时间轴编排时启用，按场景只读本目录主正文或对应单一 `references/` 文件）。
- **与本地契约的冲突覆写（一律以 `contract/design-contract.md` 为准）**：
  1. **严禁单文件 CDN 外链（`--offline`）**：若做离线单文件 `.html` 交付，不得引入 CDN GSAP 脚本，应优先用原生 CSS Scroll-driven Animations / WAAPI 实现。
  2. **统一性格与时长红线**：常规 UI 状态过渡严禁使用 `> 0.5s` 超时动画；滚动映射须标注 `data-ds-scroll-narrative` 且提供 `@media (prefers-reduced-motion: reduce)` 静态等价态。
  3. **动效必附动图**：任何涉及 GSAP 编排的方案展示均须导出真实播放 GIF / WebP 给 `kk` 审阅。
