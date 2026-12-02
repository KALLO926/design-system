# UI 模式学习完成报告

## 1. 基础档案 (Meta)
* **Pattern ID**：`oatly-home-hero`
* **来源网址**：https://www.oatly.com/（2026-11-27 活站实测；monolith 本地档 15.5MB 已存 patterns-sandbox）
* **所属类型**：品牌官网与落地页（①；本次按本周真实项目缺口定向选材——渴旺奶制品品牌站正缺乳品品牌站参考，故与昨日 Linear 同类连续两天选 ①，特此说明）
* **风格标签**：`#假浏览器窗口` `#1px黑框` `#巨字压图` `#零阴影零圆角` `#覆盖式子菜单`
* **验证状态**：✅ 结构层通过（共迭代 3 轮盲审＋像素实测终验）｜ 落盘代码回跑校验：✅ 通过（见文末）
* **沉淀路径**：`patterns/oatly-home-hero.md`

---

## 2. 审美解剖与克制逻辑 (Anatomy)
* **核心克制点（刻意去掉了什么）**：
  * 首屏零 CTA——整张 hero 卡只有一个链接，没有任何按钮文案；语义 H1（"the Original Oat Drink Company" 32px/41.6 w700）藏成 1×1 像素，视觉标题全烘焙进图片。
  * 零阴影、零圆角、零渐变；导航 5 列之间零分隔线（像素取样证实列间全白）；假地址栏留空不写 URL。
  * 全站只用黑/白/暖纸 #FFFEF6 三色＋一个粉标签 #F8C8D8；桌面全部 UI 文字只用 16px 一档、字重全 400。
  * 无 sticky 头（header `position:relative`，随内容滚走）、无弹窗/横幅拦截；全部 transition 0s 硬切（焦点环 0.1s 除外）。
* **主次层级手段**：① 假浏览器窗口画框（1px 黑框＋方格纸 SVG 底）先把“这是一台电脑里的网页”立起来，框内照片卡以 87% 面积当唯一主角；② 分隔全靠 1px 黑色规则线（顶栏底线、导航底线、标题栏顶线），不用阴影与色块；③ 唯一彩色是 89×22 的粉标签，靠色相而不是面积抢眼；④ 字号层级只存在于图内烘焙的大字，DOM 文字全部 16px 平级。
* **适用与禁用边界**：
  * **适用**：有强实拍/手绘/专有字体资产的消费品牌首页、内容型卡片流首页；把“浏览器窗口”当品牌画框的幽默表达。
  * **禁用**：工具型产品（导航只有 5 个大词、子菜单 hover 才展开且盖住 hero，效率低）、高密度面板；没有强照片资产时画框本身撑不起场面；移动端标签溢出说明这套是桌面优先、事后适配。
* **L4 观察（只记不结论）**：画框隐喻＋"F.A.Q.-ing Amazing""Pee for the Planet" 等标题措辞是品牌口吻的一部分；SEO 与视觉分家（语义 H1 藏起、视觉标题进图）。

---

## 3. 核心 Design Tokens 与交互差值 (Tokens & Deltas)

| 维度 | 提取规范 / 精确参数（`getComputedStyle` 实测值） | 关键备注 |
| :--- | :--- | :--- |
| **色彩与层级** | 框外方格纸 SVG（`browser-desktop-grid.svg`）；窗口底 #FFFEF6（255,254,246）；header 白；照片卡占窗口 87% 面积；唯一强调色粉标签 #F8C8D8；中性色占比 ＞99%（除照片外） | 1px 黑框＋三条 1px 黑规则线做全部的分层，无阴影 |
| **排版比例** | 全站 Margo Pro Regular 单一家族；桌面 UI 文字全 16px/19.2 w400（导航/标题栏/标签/子菜单）；H1 语义文本 32px/41.6 w700（隐藏）；巨字（图内烘焙）约 154px、行距 0.99、块 176–787（611px 高）；导航/标签/子菜单全部 `text-transform: uppercase` | 字阶只存在于图内大字，DOM 无字阶 |
| **间距与圆角** | 窗口 1399×859 @ (21,21)；header 1397×92（顶栏 43px＋导航 48px）；导航 5 等列各 279px，链接 padding 6px 0＋**四边 8px solid #fff**；hero 1397×727；标题栏 39px、padding 8px；圆角全部 0 | 同心圆角不适用（全直角）；8px 白边是“字浮在白格里”的手法 |
| **Hover / Active 差值** | 导航 hover：底色 transparent → #F4F4F4，子菜单 `visibility: hidden → visible`（覆盖式，heroY 仍 113 不动），transition 0s；图标按钮 hover：白 → #EEEEEE，0s；hero 卡 hover 零变化；卡片 mousedown → `translate(2px,2px)` | 子菜单是覆盖不是顶下（初版误做顶下式，R1 盲审纠正）；按压 2px 位移无对应 CSS `:active` 规则 |
| **Focus / 边缘态** | `a:focus-visible` → outline 2px solid #000 ＋ box-shadow 0 0 0 4px #98C5D3，transition 0.1s ease-out（实测 Tab 落到 Accessibility Statement 链接时生效）；header `z-index: 9995`（面板盖住 hero 的关键）；页面不滚 document，滚 `BrowserWindow_Content` 内部（scrollHeight 4173 / clientHeight 857，overflow-y: scroll）；无 disabled/空态/加载态（首页无此类控件） | 焦点环为全站统一 token（与按钮规则同源）；滚动容器在框内 |
| **移动端 390px** | 窗口贴边（inset 0、无 1px 框线）；header 38px；汉堡 "Open main menu" 替代 5 列导航；图标按钮 39px；标题栏 32px；hero 照片改为背景图 `fotr-bg-mobile.webp`（1280×1920）＋SVG 标题层 357×389 左下对齐；**缺陷：粉标签被裁成 14×14 粉块**（文字不可见，原站缺陷） | 移动端标题为 SVG 覆盖层，桌面为单张烘焙图 |

---

## 4. 沙盒临摹与分层视觉纠偏记录 (Layered Critic Loop)

### 表 A · 结构层判定（入库门槛：tokens、布局、间距、交互状态与四项失真）
| 轮次 | 级别（P0/P1/P2） | 问题与实测对照 | 修正动作与复核结果 |
|---|---|---|---|
| Round 1 | P0 | 移动端 logo 与巨字 "THE FUTURE" 重叠、不可读 | 属实。改巨字 80px、`.logo bottom:350px`；复核 logo y417–461、巨字 y475–795，无重叠、间隔 14px |
| Round 1 | P0 | 桌面巨字第 1 行 "THE" 只有其他行一半大小 | **复核否决（评审误读）**：像素实测临摹图 "THE" 字高 109px、"FUTURE" 111px，四行等高；行宽差是字符数差异，原站同样比例（"THE" 约 255px、"FUTURE" 约 467px） |
| Round 1 | P1 | 文案 "FLAVOR"/"OAT-DRINK!" 与原站不同 | 不改（有意脱敏，剥离原文案与品牌名） |
| Round 1 | P2 | 子菜单面板略短、面板下露出的 hero 不同 | 属实且定位到机制错误：原站是**覆盖式**（hover 后 heroY 仍 113），临摹误做顶下式。改 `.sub-panel` 为 `position:absolute; top:91px` 覆盖式，padding 16px 上下；复核面板 y113 h441（原站 h442）、首项 y129，hover 后 heroY 仍 113 |
| Round 1 | P2 | 巨字字形略宽、字距略松 | 属实，字体代位所致；字号/行高已对齐（176–786 vs 原站 176–787），不改，记表 B |
| Round 2 | P0 | 桌面 hover：B 无子菜单、hero 全可见 | **属实（真缺陷）**。根因：header 未设 z-index，绝对定位面板被后出的 `.photo` 与 `.giant` 按 DOM 序盖住；`elementFromPoint(700,300)` 返回巨字 span。原站 header 实测 `z-index: 9995`。已改 header 加 `z-index: 9995`；复核 `elementFromPoint(700,300)` 返回 ">Spread" 菜单链接。教训：`visibility: visible` ≠ 实际可见，须用 elementFromPoint 验绘制层级 |
| Round 2 | P1 | 移动端巨字块偏低、上方空场大 | 部分属实：巨字 bottom:16px 留空。已改 `top:422px` 定位，行顶与原站像素带对齐（±10–20px）；其余为空白照片区（资产层） |
| Round 2 | P2 | 顶栏图标字形简化 | 部分改：FAQ 改实心气泡、B2B 袋改描边购物袋；R3 又指新袋形似挂锁，见 R3 |
| Round 3 | P0 | 移动端 lock-up：原站 logo 嵌进 "THE" 行右上、与 THE 同带；B 的 logo 是独立堆叠块，巨字偏低 | **属实**。像素实测原站：logo 黑块 x~190–265、y~440–525，"THE" 带 y460–530。已改移动端 `.logo left:165px; bottom:299px`（嵌进 THE 带）、巨字 `top:422px`；复核：临摹 logo 黑块 x165–240、y451–508，"THE" 带 y460–540，同带无重叠。盲审 3 轮已用完，此后以像素实测验收 |
| Round 3 | P1 | 桌面巨字笔画略轻略窄 | 属实，字体代位；字号/行高已对齐，不改，记表 B |
| Round 3 | P1 | 子菜单项字体略轻、不够凝缩 | 属实，同上；字号/间距已对齐（首项 y129、51px 行距），不改，记表 B |
| Round 3 | P2 | 第二图标像挂锁不像购物袋 | 属实（R2 改的实心袋在 20px 下形似挂锁）。已改：袋改为描边款（梯形袋身＋弧形提手，stroke 2） |
| Round 1–3 | — | 四项失真核查：边框无偏重、padding 不偏窄、阴影高光为零 | 三轮均通过，无改动 |

### 表 B · 资产层已知限制（不阻断入库，禁止标 P0）
- Hero 照片（抹茶饮品、拍立得、石材台面、斜向阴影、胶片颗粒）→ 平色 #8f8f80 占位，无纹理与景深
- 专有展示字体（超黑凝缩紧排）→ Noto Sans Condensed Black 代位，字形略宽、笔画略轻
- 手绘 logo（"OATLY!" 不规则手写＋叶子）→ 堆叠文字 "OAT-DRINK!" 占位
- 方格纸 SVG（browser-desktop-grid.svg）→ CSS 渐变网格近似
- 顶栏图标（FAQ 气泡、购物袋、地球仪、×）→ 简化 SVG（已按盲审改两轮，仍为近似）
- 移动端标题为 SVG 覆盖层（357×389）→ 以真实文字巨字近似
- 原站其余顶栏子菜单（Tastebuds 4 项、News 6 项、Sustainability 4 项）未临摹，只做了 Products 8 项（同机制）
- 移动端粉标签在原站即被裁成 14×14 粉块（原站缺陷），临摹按实测复现

* **最终视觉复核结论**：三轮盲审结构层 P0 已清零（R1-P0"THE 一半高"经像素实测否决、其余 P0 均已修复并复核）；桌面几何 ±1px、巨字块 176–786（原站 176–787）、子菜单覆盖式 y113 h441、移动端 lock-up 嵌套到位；残留 P1/P2 均为字体代位与图标字形（资产层），不阻断入库。

---

## 5. 提取的视觉禁忌 (Anti-Patterns)
* ❌ 严禁把覆盖式下拉菜单做成顶下式——先实测 hover 后 hero 是否移动，再定机制（Oatly 子菜单盖住 hero 上部、heroY 不动）
* ❌ 严禁只凭 `visibility: visible` 断言下拉可见——绝对定位面板可能被后出的定位元素盖住，须用 `elementFromPoint` 验绘制层级（本例缺 header `z-index: 9995` 导致面板全程被 hero 盖住）
* ❌ 严禁把 logo 当独立色块堆在巨字上方——Oatly 式 lock-up 是 logo 嵌进第一行巨字右上、与首行同带（桌面与移动端一致）
* ❌ 严禁在移动端保留桌面标题栏标签的完整宽度——Oatly 原站粉标签在 390px 下被裁成 14×14 粉块，属原站缺陷，复用此模式时须先修标签溢出

---

## 6. 已验证的纯净代码 (Verified Code)

> 落盘前必检：从本文件第 6 节提取 HTML/CSS 独立校验——确认无 CSS 选择器/时间值丢空格损坏（如 `.a.b`、`transform.15s`），且样式规则与 DOM 结构匹配。

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Browser-window hero — structural study (Oatly home hero)</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { height: 100%; }
  body {
    font-family: "Noto Sans", "DejaVu Sans", sans-serif;
    background-color: #fdfdf8;
    background-image:
      linear-gradient(#e3e3de 1px, transparent 1px),
      linear-gradient(90deg, #e3e3de 1px, transparent 1px);
    background-size: 24px 24px;
  }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #000;
    box-shadow: 0 0 0 4px #98c5d3;
  }
  /* ---- fake browser window ---- */
  .window {
    width: 1399px; height: 859px;
    margin: 21px 0 0 21px;
    border: 1px solid #000;
    background: #fffef6;
    overflow-y: scroll;
    scrollbar-width: none;
  }
  .window::-webkit-scrollbar { display: none; }
  header { width: 1397px; background: #fff; position: relative; z-index: 9995; }
  /* ---- top rail ---- */
  .top-rail { height: 43px; display: flex; border-bottom: 1px solid #000; }
  .home {
    width: 42px; height: 42px; flex: none;
    display: flex; align-items: center; justify-content: center;
    border-right: 1px solid #000; color: #000; text-decoration: none;
  }
  .home svg { width: 20px; height: 20px; }
  .address { flex: 1; }
  .burger { display: none; }
  .rail-btns { display: flex; flex: none; }
  .rail-btns a, .rail-btns button {
    width: 43px; height: 42px;
    display: flex; align-items: center; justify-content: center;
    background: #fff; border: 0; border-left: 1px solid #000;
    cursor: pointer; color: #000; font: inherit; text-decoration: none;
  }
  .rail-btns a:hover, .rail-btns button:hover { background: #eee; }
  .rail-btns svg { width: 20px; height: 20px; }
  /* ---- nav row: 5 equal columns, no dividers ---- */
  .nav-row { display: grid; grid-template-columns: repeat(5, 1fr); list-style: none; }
  .nav-row > li { border-bottom: 1px solid #000; background: #fff; }
  .nav-row > li > a {
    display: block; height: 47px; padding: 6px 0;
    border: 8px solid #fff;
    text-align: center; font-size: 16px; line-height: 19.2px;
    text-transform: uppercase; color: #000; text-decoration: none;
  }
  .nav-row > li > a:hover { background: #f4f4f4; }
  .sub-panel {
    position: absolute; top: 91px; left: 0; width: 1397px;
    list-style: none; background: #fff;
    border-bottom: 1px solid #000;
    padding: 16px 0;
    visibility: hidden;
  }
  .nav-row.open .sub-panel { visibility: visible; }
  .sub-panel li a {
    display: flex; gap: 4px; align-items: baseline;
    padding: 10px 44px; height: 51px;
    font-size: 16px; line-height: 19.2px; text-transform: uppercase;
    color: #000; text-decoration: none;
  }
  .sub-panel li a:hover { background: #f4f4f4; }
  /* ---- hero card ---- */
  .card { width: 1397px; }
  .card:active { transform: translate(2px, 2px); }
  .photo {
    position: relative; width: 1397px; height: 727px;
    background: #8f8f80; /* flat stand-in for the tabletop photo */
    overflow: hidden; cursor: pointer;
  }
  .logo {
    position: absolute; left: 335px; top: 41px; width: 175px; color: #000;
    font-family: "Noto Sans Condensed", "DejaVu Sans Condensed", sans-serif;
    font-weight: 900; line-height: 1; text-transform: uppercase;
  }
  .logo small { display: block; font-size: 16px; letter-spacing: .02em; }
  .logo strong { display: block; font-size: 60px; letter-spacing: -0.01em; }
  .giant {
    position: absolute; left: 48px; top: 62px;
    font-family: "Noto Sans Condensed", "DejaVu Sans Condensed", sans-serif;
    font-weight: 900; font-size: 154px; line-height: 0.99;
    letter-spacing: -0.01em; text-transform: uppercase; color: #fff;
  }
  .giant span { display: block; }
  /* ---- caption bar ---- */
  .caption {
    height: 39px; border-top: 1px solid #000; background: #fff;
    padding: 8px; display: flex; align-items: center; justify-content: space-between;
  }
  .caption h2 { font-size: 16px; line-height: 19.2px; font-weight: 400; text-transform: uppercase; }
  .tag {
    background: #f8c8d8; padding: 1.6px 8px; height: 22px;
    font-size: 16px; line-height: 19.2px; text-transform: uppercase; white-space: nowrap;
  }
  /* ---- mobile ---- */
  @media (max-width: 700px) {
    .window { width: 100%; height: 100vh; margin: 0; border: 0; }
    header { width: 100%; }
    .top-rail { height: 38px; }
    .home { display: none; }
    .burger {
      display: flex; width: 39px; height: 38px; flex: none;
      align-items: center; justify-content: center;
      background: #fff; border: 0; border-right: 1px solid #000;
      font-size: 20px; color: #000; cursor: pointer;
    }
    .rail-btns a, .rail-btns button { width: 39px; height: 38px; }
    .nav-row { display: none; }
    .card { width: 100%; }
    .photo { width: 100%; height: 773px; }
    .logo { left: 165px; top: auto; bottom: 299px; width: 90px; }
    .logo small { font-size: 11px; }
    .logo strong { font-size: 26px; }
    .giant { left: 20px; top: 422px; bottom: auto; font-size: 80px; line-height: 1; }
    .caption { height: 32px; }
    .tag { width: 14px; height: 14px; padding: 0; font-size: 0; overflow: hidden; }
  }
</style>
</head>
<body>
<div class="window">
  <header>
    <div class="top-rail">
      <a class="home" href="#" aria-label="Home">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"/></svg>
      </a>
      <button class="burger" aria-label="Open main menu">&#9776;</button>
      <div class="address"></div>
      <div class="rail-btns">
        <a href="#" aria-label="Go to FAQ page"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3h16a1 1 0 011 1v11a1 1 0 01-1 1h-9l-4 4v-4H4a1 1 0 01-1-1V4a1 1 0 011-1z"/></svg></a>
        <button type="button" aria-label="Open Business to business panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 01-1 .8H7.2a1 1 0 01-1-.8L5 8z"/><path d="M8.5 10V6.5a3.5 3.5 0 017 0V10"/></svg></button>
        <button type="button" aria-label="Open Market selector panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18"/></svg></button>
        <button type="button" aria-label="Close browser page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
    </div>
    <ul class="nav-row" id="navRow">
      <li><a href="#" data-sub="products">Products</a></li>
      <li><a href="#">Tastebuds</a></li>
      <li><a href="#">News</a></li>
      <li><a href="#">Sustainability</a></li>
      <li><a href="#">Health</a></li>
      <li class="sub-panel" id="subPanel">
        <ul>
          <li><a href="#"><span>&gt;</span><span>Oat Drink</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Cooking</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Chilled Oat Drinks</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Spread</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Oatgurt</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Ice Cream</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Cold Foam</span></a></li>
          <li><a href="#"><span>&gt;</span><span>Soft Serve</span></a></li>
        </ul>
      </li>
    </ul>
  </header>
  <article class="card">
    <div class="photo">
      <p class="logo"><small>The Original</small><strong>Oat-Drink!</strong></p>
      <h1 class="giant"><span>The</span><span>Future</span><span>Of Flavor</span><span>Report</span></h1>
    </div>
    <div class="caption">
      <h2>Future of Flavor Report Vol. 2</h2>
      <span class="tag">Tastebuds</span>
    </div>
  </article>
</div>
<script>
  // Products hover opens the overlay submenu (covers the hero, hero does not move), like the original.
  var nav = document.getElementById('navRow');
  var prod = nav.querySelector('[data-sub="products"]');
  var panel = document.getElementById('subPanel');
  function open() { nav.classList.add('open'); }
  function close() { nav.classList.remove('open'); }
  prod.addEventListener('mouseenter', open);
  prod.parentElement.addEventListener('mouseleave', function (e) {
    if (!panel.contains(e.relatedTarget)) close();
  });
  panel.addEventListener('mouseleave', close);
  prod.addEventListener('focus', open);
  nav.addEventListener('focusout', function (e) {
    if (!nav.contains(e.relatedTarget)) close();
  });
</script>
</body>
</html>
```

---

## 落盘代码回跑校验（2026-11-27）
从本报告 §6 抽出的代码块重新渲染：51 个选择器中仅 `.nav-row.open .sub-panel` 在静态态下无命中（状态类，hover 后即命中，`elementFromPoint(700,300)` 返回 ">Spread"，豁免）；无可疑拼接损坏（`.a.b`、`transform.15s` 等为 0）。几何与临摹一致：窗口 (21,21,1399,859)、顶栏 43px、巨字 y175 h610、标题栏 y840 h39、标签 103×22。结论：✅ 通过。
