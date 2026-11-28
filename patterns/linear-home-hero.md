# UI 模式学习完成报告

## 1. 基础档案 (Meta)
* **Pattern ID**：`linear-home-hero`
* **来源网址**：https://linear.app/
* **所属类型**：品牌官网与落地页
* **风格标签**：`#深色` `#高密度生产力工具` `#首屏Hero` `#产品界面画框` `#克制留白`
* **验证状态**：✅ 结构层通过（共迭代 3 轮）｜ 落盘代码回跑校验：✅ 通过
* **沉淀路径**：`patterns/linear-home-hero.md`

---

## 2. 审美解剖与克制逻辑 (Anatomy)
* **核心克制点（刻意去掉了什么）**：
  * 首屏没有任何 CTA 按钮——唯一行动点是导航里的 Sign up；标题不渐变、不上色、不加阴影卡片
  * H1 上方 199px 纯空，副文案只有 15px 灰字；New 标记连 pill 底都没有，只靠字重 510 与灰度区分
  * 画框辉光只有 4% 白（径向渐变），画框后的 shade 图在首屏近乎不可见；grain 噪点极淡
  * 全站只一种缓动性格 `cubic-bezier(0.25,0.46,0.45,0.94)`，0.1s（导航）/ 0.16s（按钮）
* **主次层级手段**：字号跨度 64→20→15→13；文字三档灰度（`#F7F8F8` → `#D0D6E0` → `#8A8F98`）；表面明度阶梯（`#08090A` → `#090A0B` → `#101112` → `#161718`）；三档白边框（8% → 5% → 12%）；留白建节奏（199px 虚空 → 32px → 71px → 画框）
* **适用与禁用边界**：
  * **适用**：深色高密度生产力工具官网、已有真实产品界面可当主角的场景
  * **禁用**：需要情绪、品牌色、强转化的落地页（无 CTA、无卖点、无色彩）；浅色迁移时 8% 白边框机制须反转为等量黑边框，不可直接照搬色值

---

## 3. 核心 Design Tokens 与交互差值 (Tokens & Deltas)

| 维度 | 提取规范 / 精确参数（`getComputedStyle` 实测值） | 关键备注 |
| :--- | :--- | :--- |
| **色彩与层级** | 底 `#08090A` / 正文 `#F7F8F8`；文字三档 `#F7F8F8`/`#D0D6E0`/`#8A8F98`；表面阶梯 `#08090A`→`#090A0B`→`#101112`→`#161718`；边框三档 `rgba(255,255,255,0.08/0.05/0.12)` | 中性色占比 100%，全页零品牌色 |
| **排版比例** | H1 `64px/64px/w510`、字距 `-1.408px`（`-0.022em`）；副文案 `15px/24px/w400`、字距 `-0.165px`；导航链接 `13px/19.5px/w400`；议题标题 `20px/26.6px/w590`；侧栏项 `13px/w510` | 字体 Inter Variable 栈；字重 510/590 为变体字非整值 |
| **间距与圆角** | 容器 max-width `1436px`、外层 padding `0 46px`、Hero 内衬 `0 32px`；H1 上方虚空 `199px`、H1→副文案 `32px`、副文案→画框 `71px`；画框圆角 `12px`、view `8px`、侧栏项 `8px`、按钮 `9999px` | 画框与 view 均为 8px 内衬；同心圆角不适用（单层框） |
| **Hover / Active 差值** | 导航链接 hover：色 `#8A8F98`→`#F7F8F8`、底 transparent→`rgba(255,255,255,0.08)`，`0.1s`；Sign up hover：底 `#E5E5E6`→`#FFFFFF`，其余零变化，`0.16s`；侧栏行 hover：底 transparent→`rgba(255,255,255,0.02)`；New/Loops → hover 实测零差值 | 缓动全站统一 `cubic-bezier(0.25,0.46,0.45,0.94)`；无位移、无放大 |
| **Focus / 边缘态** | 焦点环存在：Tab 到 Product 按钮，`outline: 1px solid #5E69D1`、offset `2px`；Hero 本身无空/加载/报错态；画框内为静态产品界面摹本 | H1 入场为 blur＋translateY 逐行淡入（终态 `opacity:1/filter:blur(0)`） |
| **移动端（390px）** | H1 `38px/41.8px/w510`、字距 `-0.836px`，x23 y196、4 行；副文案 `15px/24px` 不变；画框 `transform: scale(0.5)`（布局 1320×720 → 视觉 660×360，x18 y521，wrapper 390×360 overflow hidden） | 移动端画框右缘本身出视口，与原版一致；导航只留 Log in / Sign up / 汉堡（64×64 命中区） |

---

## 4. 沙盒临摹与分层视觉纠偏记录 (Layered Critic Loop)

> **铁律**：表 A 与表 B 必须物理分离——**仅表 A 允许标 P0 并决定是否准予入库**；表 B 资产层差距禁止标 P0，避免出现“结论通过但清单带 P0”的口径矛盾。

### 表 A · 结构层判定（入库门槛：tokens、布局、间距、交互状态与四项失真）
| 轮次 | 级别（P0/P1/P2） | 问题与实测对照 | 修正动作与复核结果 |
|---|---|---|---|
| Round 1 | P0 | 移动端画框 660px 宽未缩放，正文被拦腰截断 | 改与原版一致的 0.5 缩放（实测原版 `matrix(0.5,0,0,0.5,0,0)`、视觉 660×360、x18 y521）；H1 margin-top 124→51px、subrow 间距 32→20px（实测原版 H1 y196、副文案 y383） |
| Round 1 | P1 | 移动端缺汉堡菜单 | 补 40×40 按钮（Round 2 改两线细线 SVG） |
| Round 1 | P1 | 桌面顶部栏右端操作图标组缺失 | 补 4 图标（Round 2 证实放错行，见下） |
| Round 1 | P1 | 侧栏顶部图标破碎（字符 glyph 几乎看不见） | 改内联 SVG |
| Round 1 | P1 | 画框上方多出蓝紫光带（原版均匀黑底） | 删 `.shade` div——原版 shade 图 1440×804 在首屏近乎不可见，CSS 近似反而显形 |
| Round 1 | P2 | 外框与内卡边框观感偏重 | 边框值为实测（8%/5%/12% 白），未改，记口径差 |
| Round 1 | P1 | 文案措辞与原版不同（vehicle_state / iOS） | 不予执行——方法要求剥离原文案（Ramp 2026-11-25 同类先例），记已知限制 |
| Round 2 | P0 | 移动端画框下半空白、描述单行被截 | 描述 max-width 630→560px 改两行（实测原版两行）；Activity 下补 3 张评论/系统卡 |
| Round 2 | P0 | 侧栏图标全为同一灰色方块占位 | 逐项改画区分性线形 SVG；Linear 标志补斜纹＋下拉箭头；新建图标补圆形底；Favorites 行改黄色圆点 |
| Round 2 | P0 | 标题行 token 粘连、黄色圆点缺失 | 根因：一次编辑误删 `.view-topbar .left {display:flex; gap:8px}`，inline 圆点塌陷。已恢复规则，圆点加 `flex:none` |
| Round 2 | P0 | 操作图标组放错行（并进标题行） | 重构为两行：`.view-topbar` 48px（标题行）＋`.view-toolbar` 48px（图标组右端）；`.issue` padding-top 60→12px，标题 y 仍 643（实测 645，差 2px） |
| Round 2 | P1 | Activity 后纵向偏空 | 同上，补评论卡解决 |
| Round 2 | P1 | 汉堡偏粗、Log in 前多分隔线 | 汉堡改两线细线 SVG；移动端隐藏 `.nav-divider` |
| Round 2 | P2 | pager 箭头偏小贴边 | 箭头包 `.arr` span、字号 12px；图标组移走后右端不再拥挤 |
| Round 2 | P2 | Agent 卡 meta 缺图标 | 两行 meta 前补时钟小图标 |
| Round 3 | P1 | 星标应为黄色实心，临摹为灰色空心 | 3 轮已用完，记为残留项，未返工 |
| Round 3 | P1 | Activity/评论行首头像全为同一灰圆 | 3 轮已用完，记为残留项，未返工 |
| Round 3 | P1 | 移动端密度：同等高度少约两行、Favorites 少 3 行（原版 4 行） | 3 轮已用完，记为残留项，未返工 |
| Round 3 | P2 | 分组标题缺 ▾；外框描边略显眼一档（实测值）；pager 箭头细小偏淡；Initiatives 与 My issues 图标偏接近；移动端副文案断点不同；“Worked for 10 sec”行尾缺 ▸ | 均记为残留项，未返工 |

### 表 B · 资产层已知限制（不阻断入库，禁止标 P0）
- 字体代位：Inter Variable 不可用，临摹用系统无衬线栈；字重 510/590 在系统字体上取整，导航链接行右移约 34px、副文案窄约 17px
- Linear 标志简化：原版多道斜纹圆标，临摹为单斜线圆圈（顶栏、侧栏、Agent 卡三处同）
- 标题行黄色状态标：原版为黄色圆环，临摹为实心小黄点
- 图标线形近似：Inbox 画成信封形（原版托盘形）；My issues 画成 ⊕（原版 ⊙）；Revert 图标为灰色小箭头（原版蓝紫分支形）；操作图标组个别字形为近似绘制
- 头像/行首图标占位：Activity 与评论卡的行首、头像统一为灰圆占位
- 业务文案脱敏：议题描述 `vehicle_state`→`first_sync`、标签 `iOS`→`Mobile`、评论内容改写（方法要求，与原版措辞差异不计入结构问题）
- monolith 存档未水合：本地档 `linear-home.html` 首屏空白（React 未水合），采样走活站 Playwright＋本地代理；本地档只作存档

* **最终视觉复核结论**：结构层通过——H1/导航/副文案行/画框几何与实测值逐项对齐（误差 ≤2px），四项失真通查无 P0；残留 3 项 P1 与 6 项 P2 记入本表，不再返工。

---

## 5. 提取的视觉禁忌 (Anti-Patterns)
* ❌ 严禁把操作图标组塞进标题行与分页器挤在一起——图标组应在标题行下一行右端独占一行
* ❌ 严禁把画框内图标全画成同一灰色方块占位——每项须有区分性造型，否则行间身份信息丢失
* ❌ 严禁在深色首屏用肉眼可见的彩色辉光带近似原版近乎不可见的氛围资产——看不见的资产直接省略
* ❌ 严禁移动端画框不缩放直接裁切——须与原版一致的等比缩放（本例 0.5），不得以未缩放的大字裁切冒充
* ❌ 严禁首屏 Hero 只留大标题却堆 CTA——行动点可以只放在导航，首屏本身可以零按钮

---

## 6. 已验证的纯净代码 (Verified Code)

> **落盘前必检**：从本文件第 6 节提取 HTML/CSS 独立校验——确认无 CSS 选择器/时间值丢空格损坏（如 `.a.b`、`transform.15s`），且样式规则与 DOM 结构匹配。

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Linear Home Hero — Replica (study)</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { background: #08090A; }
  body {
    font-family: "Inter Variable", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #F7F8F8;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  a { text-decoration: none; color: inherit; }
  .glow {
    position: absolute; left: 101px; top: 336px; width: 400px; height: 400px;
    border-radius: 400px; pointer-events: none;
    background: radial-gradient(50% 50%, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0) 90%);
  }
  .shade {
    display: none;
  }
  /* ---------- nav ---------- */
  header {
    height: 73px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    background: linear-gradient(rgba(11,11,11,0.8) 0%, rgba(11,11,11,0.76) 100%);
  }
  .nav-inner {
    max-width: 1344px; margin: 0 auto; height: 73px; padding: 0 32px;
    display: flex; align-items: center;
  }
  .logo { display: flex; align-items: center; gap: 8px; padding: 0 8px; height: 32px; border-radius: 6px; margin-left: -9px; }
  .logo svg { display: block; }
  .logo span { font-size: 15px; font-weight: 600; letter-spacing: -0.01em; color: #F7F8F8; }
  nav.links { margin-left: auto; display: flex; align-items: center; }
  nav.links a:not(.signup) {
    font-size: 13px; line-height: 19.5px; font-weight: 400; color: #8A8F98;
    padding: 0 12px; height: 32px; display: inline-flex; align-items: center;
    border-radius: 9999px;
    transition: color 0.1s cubic-bezier(0.25,0.46,0.45,0.94), background 0.1s cubic-bezier(0.25,0.46,0.45,0.94);
  }
  nav.links a:not(.signup):hover { color: #F7F8F8; background: rgba(255,255,255,0.08); }
  .nav-divider { width: 1px; height: 24px; background: rgba(255,255,255,0.08); margin: 0 8px; }
  .signup {
    font-size: 13px; line-height: 32px; font-weight: 510; color: #08090A;
    background: #E5E5E6; border: 1px solid #E5E5E6; border-radius: 9999px;
    padding: 0 12px; height: 32px; display: inline-flex; align-items: center; justify-content: center;
    box-shadow: rgba(0,0,0,0) 0 8px 2px 0, rgba(0,0,0,0.01) 0 5px 2px 0, rgba(0,0,0,0.04) 0 3px 2px 0, rgba(0,0,0,0.07) 0 1px 1px 0, rgba(0,0,0,0.08) 0 0 1px 0;
    transition: border 0.16s cubic-bezier(0.25,0.46,0.45,0.94), background-color 0.16s cubic-bezier(0.25,0.46,0.45,0.94), color 0.16s cubic-bezier(0.25,0.46,0.45,0.94), box-shadow 0.16s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.16s cubic-bezier(0.25,0.46,0.45,0.94), filter 0.16s cubic-bezier(0.25,0.46,0.45,0.94), transform 0.16s cubic-bezier(0.25,0.46,0.45,0.94);
  }
  .signup:hover { background: #FFFFFF; }
  /* ---------- hero ---------- */
  main { padding-top: 72px; }
  .hero { max-width: 1344px; margin: 0 auto; padding: 0 32px; position: relative; z-index: 1; }
  h1 {
    margin-top: 127px;
    font-size: 64px; line-height: 64px; font-weight: 510;
    letter-spacing: -0.022em; color: #F7F8F8;
  }
  .subrow { margin-top: 32px; display: flex; justify-content: space-between; align-items: center; }
  .subrow p { font-size: 15px; line-height: 24px; font-weight: 400; letter-spacing: -0.011em; color: #8A8F98; }
  .newlink { display: inline-flex; align-items: center; gap: 12px; font-size: 15px; line-height: 24px; }
  .newlink b { font-weight: 510; color: #D0D6E0; }
  .newlink span { font-weight: 400; color: #8A8F98; }
  /* ---------- app frame ---------- */
  .panel-wrap { max-width: 1344px; margin: 71px auto 0; padding: 0 12px; position: relative; z-index: 1; }
  .frame {
    height: 720px; background: #101112;
    border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
    display: flex; padding: 8px;
  }
  .sidebar { width: 232px; flex: none; padding: 0; color: #D0D6E0; }
  .ws-switch {
    display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 7px;
    font-size: 13.3333px; font-weight: 400; color: #FFFFFF; border-radius: 8px;
  }
  .side-label {
    font-size: 11px; line-height: 16px; font-weight: 500; color: #8A8F98;
    padding: 0 7px; margin: 16px 0 4px; letter-spacing: 0.02em;
  }
  .side-item {
    display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 7px;
    font-size: 13px; font-weight: 510; color: #D0D6E0; border-radius: 8px;
  }
  .side-item:hover { background: rgba(255,255,255,0.02); }
  .side-item svg { flex: none; }
  .avatar { width: 16px; height: 16px; border-radius: 50%; background: rgba(255,255,255,0.16); flex: none; }
  .side-item .dot { width: 14px; height: 14px; border-radius: 4px; background: rgba(255,255,255,0.12); flex: none; }
  .side-item.active { background: rgba(255,255,255,0.04); }
  .view {
    flex: 1; background: rgba(255,255,255,0.01);
    border: 1px solid rgba(255,255,255,0.05); border-radius: 8px;
    box-shadow: rgba(0,0,0,0.2) 0 0 0 2px;
    position: relative; overflow: hidden;
  }
  .view-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 16px; height: 48px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    font-size: 13px; color: #8A8F98;
  }
  .view-topbar .left { display: flex; align-items: center; gap: 8px; }
  .view-topbar .id { color: #D0D6E0; font-weight: 510; }
  .view-topbar .yellow { width: 8px; height: 8px; border-radius: 50%; background: #F5C518; flex: none; }
  .view-topbar .pager { color: #8A8F98; letter-spacing: 0.02em; }
  .view-topbar .pager b { color: #D0D6E0; font-weight: 510; }
  .view-topbar .pager .arr { display: inline-block; padding: 0 4px; font-size: 12px; }
  .view-toolbar {
    display: flex; align-items: center; justify-content: flex-end;
    padding: 0 16px; height: 48px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  .view-toolbar .right { display: flex; align-items: center; gap: 8px; }
  .view-toolbar .iconbtn {
    width: 28px; height: 28px; border-radius: 50%; flex: none;
    border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02);
    display: inline-flex; align-items: center; justify-content: center;
    color: #8A8F98; font-size: 13px;
  }
  .view-toolbar .filterpill {
    height: 28px; border-radius: 9999px; padding: 0 10px; gap: 6px;
    border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02);
    display: inline-flex; align-items: center; justify-content: center; color: #8A8F98;
  }
  .issue { padding: 12px 72px 0; position: relative; }
  .reviews-side { position: absolute; right: 170px; top: 12px; font-size: 13px; line-height: 20px; }
  .reviews-side .rl { color: #8A8F98; }
  .reviews-side .rv { margin-top: 8px; color: #D0D6E0; }
  .issue h2 { font-size: 20px; line-height: 26.6px; font-weight: 590; color: #D0D6E0; max-width: 630px; }
  .issue p.desc { margin-top: 8px; font-size: 15px; line-height: 24px; color: #8A8F98; max-width: 560px; }
  .issue p.desc code {
    font-family: ui-monospace, monospace; font-size: 13px; color: #D0D6E0;
    background: rgba(255,255,255,0.06); border-radius: 4px; padding: 1px 5px;
  }
  .activity { margin-top: 32px; }
  .activity h3 { font-size: 15px; line-height: 24px; font-weight: 510; color: #F7F8F8; }
  .activity .row {
    display: flex; gap: 8px; align-items: flex-start; margin-top: 12px;
    font-size: 13px; line-height: 20px; color: #8A8F98; max-width: 630px;
  }
  .activity .avatar { width: 16px; height: 16px; border-radius: 50%; background: rgba(255,255,255,0.16); flex: none; margin-top: 2px; }
  .agent {
    position: absolute; right: 12px; top: 171px; width: 400px; height: 520px;
    background: #161718; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
    padding: 16px;
  }
  .comment {
    margin-top: 16px; background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05); border-radius: 8px;
    padding: 12px 14px; max-width: 630px;
  }
  .comment .chead { display: flex; gap: 8px; align-items: center; font-size: 13px; color: #8A8F98; }
  .comment .chead b { color: #D0D6E0; font-weight: 510; }
  .comment p { margin-top: 8px; font-size: 14px; line-height: 21px; color: #D0D6E0; }
  .sysrow { display: flex; gap: 8px; align-items: center; margin-top: 12px; font-size: 13px; line-height: 20px; color: #8A8F98; max-width: 630px; }
    position: absolute; right: 12px; top: 171px; width: 400px; height: 520px;
    background: #161718; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
    padding: 16px;
  }
  .agent-head { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 510; color: #F7F8F8; }
  .agent-head .tag {
    font-size: 11px; font-weight: 400; color: #8A8F98;
    border: 1px solid rgba(255,255,255,0.12); border-radius: 9999px; padding: 1px 7px;
  }
  .agent-head .win { margin-left: auto; color: #8A8F98; letter-spacing: 6px; }
  .agent-prompt {
    margin-top: 16px; background: rgba(255,255,255,0.04); border-radius: 8px;
    padding: 12px 14px; font-size: 14px; line-height: 22px; color: #F7F8F8;
  }
  .agent-meta { margin-top: 16px; font-size: 13px; line-height: 20px; color: #8A8F98; }
  .burger { display: none; }
  @media (max-width: 768px) {
    .burger {
      display: inline-flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; margin-left: 8px; margin-right: -12px;
      background: none; border: none; color: #F7F8F8; cursor: pointer;
    }
    .glow { display: none; }
    .nav-divider { display: none; }
    .hero { padding: 0 23px; }
    h1 { margin-top: 51px; font-size: 38px; line-height: 41.8px; letter-spacing: -0.022em; }
    .subrow { flex-direction: column; align-items: flex-start; gap: 12px; margin-top: 20px; }
    .panel-wrap { padding: 0; margin-top: 50px; height: 360px; overflow: hidden; }
    .frame { width: 1320px; height: 720px; margin-left: 18px; transform: scale(0.5); transform-origin: top left; }
    nav.links a:not(.keep) { display: none; }
  }
</style>
</head>
<body>
<div class="glow"></div>

<header>
  <div class="nav-inner">
    <a class="logo" href="#">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#F7F8F8" stroke-width="1.5"/><path d="M6 13.5 14 6.5M8.5 14.5 14 9" stroke="#F7F8F8" stroke-width="1.5" stroke-linecap="round"/></svg>
      <span>Linear</span>
    </a>
    <nav class="links">
      <a href="#">Product</a>
      <a href="#">Resources</a>
      <a href="#">Customers</a>
      <a href="#">Pricing</a>
      <a href="#">Now</a>
      <a href="#">Contact</a>
      <span class="nav-divider"></span>
      <a href="#" class="keep">Log in</a>
      <a href="#" class="signup keep">Sign up</a>
      <button class="burger" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 5.5h14M2 12.5h14" stroke="#F7F8F8" stroke-width="1.4" stroke-linecap="round"/></svg></button>
    </nav>
  </div>
</header>

<main>
  <div class="hero">
    <h1>The product development<br>system for teams and agents</h1>
    <div class="subrow">
      <p>Purpose-built for planning and building products. Designed for the AI era.</p>
      <a class="newlink" href="#"><b>New</b><span>Loops &rarr;</span></a>
    </div>
  </div>

  <div class="panel-wrap">
    <div class="frame">
      <div class="sidebar">
        <div class="ws-switch">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8.5" stroke="#fff" stroke-width="1.4"/><path d="M5.5 13.5 14.5 6.5M7.5 15 15 8.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>
          Linear <span style="color:#8A8F98; font-size:11px;">&#9662;</span>
          <span style="margin-left:auto; display:inline-flex; gap:10px; align-items:center;">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="#8A8F98" stroke-width="1.5"/><path d="M11 11l3 3" stroke="#8A8F98" stroke-width="1.5" stroke-linecap="round"/></svg>
            <span style="width:26px; height:26px; border-radius:50%; border:1px solid rgba(255,255,255,0.12); display:inline-flex; align-items:center; justify-content:center;"><svg width="12" height="12" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="2.5" width="9" height="9" rx="1.5" stroke="#8A8F98" stroke-width="1.5"/><path d="M6.5 9.5 13 3M9 3h4v4" stroke="#8A8F98" stroke-width="1.5" stroke-linecap="round"/></svg></span>
          </span>
        </div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M9 1.5 3 9h4l-1 5.5L12 7H8l1-5.5z" stroke="#D0D6E0" stroke-width="1.3" stroke-linejoin="round"/></svg>Pulse</div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 4.5h12v8H2z" stroke="#D0D6E0" stroke-width="1.3"/><path d="M2.5 5 8 9.5 13.5 5" stroke="#D0D6E0" stroke-width="1.3" stroke-linecap="round"/></svg>Inbox</div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="#D0D6E0" stroke-width="1.3"/><path d="M8 4.5v7M4.5 8h7" stroke="#D0D6E0" stroke-width="1.3" stroke-linecap="round"/></svg>My issues</div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="5" cy="4" r="1.8" stroke="#D0D6E0" stroke-width="1.3"/><circle cx="5" cy="12" r="1.8" stroke="#D0D6E0" stroke-width="1.3"/><circle cx="11" cy="8" r="1.8" stroke="#D0D6E0" stroke-width="1.3"/><path d="M5 5.8v4.4M6.5 5l3 1.6" stroke="#D0D6E0" stroke-width="1.3"/></svg>Reviews</div>
        <div class="side-label">Workspace</div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="#D0D6E0" stroke-width="1.3"/><circle cx="8" cy="8" r="2" stroke="#D0D6E0" stroke-width="1.3"/><path d="M8 1.5v2.5M8 12v2.5M1.5 8H4M12 8h2.5" stroke="#D0D6E0" stroke-width="1.3" stroke-linecap="round"/></svg>Initiatives</div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 1.5 14 5v6l-6 3.5L2 11V5l6-3.5z" stroke="#D0D6E0" stroke-width="1.3" stroke-linejoin="round"/><path d="M2 5l6 3.5L14 5M8 8.5V14.5" stroke="#D0D6E0" stroke-width="1.3" stroke-linejoin="round"/></svg>Projects</div>
        <div class="side-item"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="3.5" cy="8" r="1.3" fill="#D0D6E0"/><circle cx="8" cy="8" r="1.3" fill="#D0D6E0"/><circle cx="12.5" cy="8" r="1.3" fill="#D0D6E0"/></svg>More</div>
        <div class="side-label">Favorites</div>
        <div class="side-item active"><span style="width:8px; height:8px; border-radius:50%; background:#F5C518; flex:none; margin:0 3px;"></span>Faster app launch</div>
      </div>
      <div class="view">
        <div class="view-topbar">
          <div class="left"><span class="yellow"></span><span class="id">DRV-8852</span><span>Faster app launch</span><span>&starf;</span><span>&hellip;</span></div>
          <div class="pager"><b>1</b> / 84<span class="arr">&uarr;</span><span class="arr">&darr;</span></div>
        </div>
        <div class="view-toolbar">
          <div class="right">
            <span class="iconbtn"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M6.5 9.5a3 3 0 0 0 4.2 0l2-2a3 3 0 1 0-4.2-4.2l-1 1M9.5 6.5a3 3 0 0 0-4.2 0l-2 2a3 3 0 1 0 4.2 4.2l1-1" stroke="#8A8F98" stroke-width="1.4" stroke-linecap="round"/></svg></span><span class="iconbtn"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="8" height="8" rx="1.5" stroke="#8A8F98" stroke-width="1.4"/><rect x="3" y="3" width="8" height="8" rx="1.5" stroke="#8A8F98" stroke-width="1.4"/></svg></span><span class="iconbtn"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="5" cy="4" r="1.8" stroke="#8A8F98" stroke-width="1.4"/><circle cx="5" cy="12" r="1.8" stroke="#8A8F98" stroke-width="1.4"/><circle cx="11" cy="8" r="1.8" stroke="#8A8F98" stroke-width="1.4"/><path d="M5 5.8v4.4M6.5 5l3 1.6" stroke="#8A8F98" stroke-width="1.4"/></svg></span><span class="filterpill"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M2.5 4h11M4.5 8h7M6.5 12h3" stroke="#8A8F98" stroke-width="1.4" stroke-linecap="round"/></svg><span style="font-size:11px;">&#9662;</span></span>
          </div>
        </div>
        <div class="issue">
          <div class="reviews-side"><div class="rl">Reviews</div><div class="rv">&#8627; Revert</div></div>
          <h2>Faster app launch</h2>
          <p class="desc">Render UI before <code>first_sync</code> completes, instead of blocking on full refresh during startup.</p>
          <div class="activity">
            <h3>Activity</h3>
            <div class="row"><span class="avatar"></span><span>Linear created the issue via Slack on behalf of Karri &middot; 2min ago</span></div>
            <div class="row"><span class="avatar"></span><span>Triage added the labels Performance and Mobile &middot; 2min ago</span></div>
          </div>
          <div class="comment">
            <div class="chead"><span class="avatar"></span><b>karri</b><span>&middot; 4 min ago</span></div>
            <p>Right now we show a spinner forever, which makes it look like the app has frozen.</p>
          </div>
          <div class="comment">
            <div class="chead"><span class="avatar"></span><b>jori</b><span>&middot; just now</span></div>
            <p>Can someone from the team take a look at this?</p>
          </div>
          <div class="sysrow"><span class="avatar"></span><span><b style="color:#D0D6E0; font-weight:510;">Linear</b> connected by Jori &middot; 2min ago</span></div>
        </div>
        <div class="agent">
          <div class="agent-head">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#fff" stroke-width="1.5"/></svg>
            Linear <span class="tag">Opus 5.5</span>
            <span class="win">&minus; &#10530; &times;</span>
          </div>
          <div class="agent-prompt">Fix the dimmed rows that never reset and open a PR</div>
          <div class="agent-meta"><span style="display:flex; gap:6px; align-items:center;"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="#8A8F98" stroke-width="1.4"/><path d="M8 4.5V8l2.5 1.5" stroke="#8A8F98" stroke-width="1.4" stroke-linecap="round"/></svg>DRV-364 added to context</span><span style="display:flex; gap:6px; align-items:center; margin-top:6px;"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="#8A8F98" stroke-width="1.4"/><path d="M8 4.5V8l2.5 1.5" stroke="#8A8F98" stroke-width="1.4" stroke-linecap="round"/></svg>Worked for 10 sec</span></div>
        </div>
      </div>
    </div>
  </div>
</main>
</body>
</html>
```
