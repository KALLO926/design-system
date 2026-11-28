# UI 模式学习完成报告

## 1. 基础档案 (Meta)
* **Pattern ID**：`raycast-extension-showcase`
* **来源网址**：`https://raycast.com/`（"There's an extension for that." 区块，桌面 y2583–y3392 / 移动端 y1925–y2720）
* **所属类型**：高密度生产力工具
* **风格标签**：`#深色` `#扩展商店` `#分类切换` `#横向卷轴` `#零悬停`
* **验证状态**：✅ 结构层通过（共迭代 2 轮）｜ 落盘代码回跑校验：✅ 通过
* **沉淀路径**：`patterns/raycast-extension-showcase.md`
* **关键文案原文（逐字）**：
  * 标题：`There's an extension for that.`（1 行）
  * 副文案：`Use your favorite tools without even opening them.`（2 行）
  * 分类 pill：`Productivity` / `Engineering` / `Design` / `Writing`
  * 底部链接：`Browse thousands more`（后接 16px 箭头 SVG）
  * 卡片文案（已核实全量 Productivity 17 张＋其余三类各前 5 张；其余三类 5 张之后未采样，不写）：
    * Productivity — `Linear | Create, search and modify your issues without leaving your keyboard.` / `Google Translate | Use Google Translate to effortlessly translate into multiple languages` / `Spotify | Search for music and podcasts, browse your library, and control playback.` / `Arc | Navigate your open tabs or search through your browser history.` / `TinyPNG | Compress the selected images in Finder with TinyPNG.` / `1Password | Easily grab any password or credential from your 1Password vaults.` / `JIRA | Manage your JIRA issues and sprints without leaving your keyboard.` / `Slack | Set your presence, see unread messages and search your chats.` / `Zoom | See your upcoming calls and jump straight into them from Raycast.` / `Timers | Start stopwatches and timers to keep track of your daily tasks.` / `Pomodoro | Control pomodoro timers and see the current interval in the menu bar.` / `Notion | The fastest way to search and create Notion pages.` / `Todoist | Check your Todoist tasks and quickly create new ones` / `Google Search | Need to know something fast? Google it straight from Raycast.` / `Obsidian | Capture information, manage tasks and pin notes to your menu bar.` / `Google Chrome | Search open tabs, bookmarks and history in Google Chrome.` / `CleanShot X | Trigger CleanShot X screen captures right from your keyboard.`
    * Engineering 前 5 — `Linear` / `Color Picker | Pick and save colors from anywhere and access them from the menu bar.` / `Kill Process | See a list of all running processes and kill off any misbehaving ones.` / `Visual Studio Code | Search and open recent projects, handle extensions and commands.` / `Github | Work with issues, pull requests and see your notifications in the menu bar.`
    * Design 前 5 — `Color Picker` / `TinyPNG` / `Lorem Ipsum | Generate placeholder content and copy it to your clipboard.` / `Image Modification | Filter, transform and convert images from your selection or clipboard.` / `Ruler | Measure on-screen distances by drawing lines between points.`
    * Writing 前 5 — `Google Translate` / `Arc` / `Notion` / `Todoist` / `Google Search`

---

## 2. 审美解剖与克制逻辑 (Anatomy)
* **核心克制点（刻意去掉了什么）**：
  * 整张卡片**零悬停**：卡片本身 transform / shadow / filter / opacity 全无变化，唯一的悬停差值是右上角 36px chevron 圆环的描边亮度（25% → 50% 白），且由悬停卡片任意位置触发。
  * 翻页箭头零悬停差值；Browse 链接悬停颜色不变。
  * 卡片无边框（`border: 0px none`，实测卡片 div / 链接 / 内层 div 三处皆无）、无阴影；边缘感只靠卡片渐变与底色的对比。
  * 分类切换不变字重、不变字号、不变尺寸：只变文字颜色（#6A6B6C → #fff）＋一个滑动胶囊。
  * 全站只用白/灰文字＋每张卡一个渐变；无彩色文字、无强调色块。
  * 描述文案硬截 2 行；禁用态只变颜色（#fff → #6A6B6C），opacity 恒为 1，不置灰、不降透明度。
* **主次层级手段**：明度阶梯四级——页面 #07080A → pill 容器渐变 #111214/#0C0D0F（＋6% 白边框＋顶部内高光）→ 选中胶囊径向灰（像素中心 60）→ 每张卡独立彩色渐变；字号只用 20/18/16/14 四档，字重只用 400/500 两档；72px 区块节奏（桌面）、24px 卡片内边距、56px 卡片间距（移动端 24px）。
* **布局关系（必填）**：
  * 1204px 内容列、两侧 118px 边距；标题块在左（432px 宽）、分类 pill 在右（右缘 1322px），pill 组与标题块垂直居中对齐。
  * 纵向节奏（桌面）：副文案底 → 72px → 卡片 → 72px → 控制行；箭头与 Browse 链接在控制行内垂直居中（约 y3364）。
  * Token→元素映射：#07080A 落页面底；#111214/#0C0D0F 渐变＋1px 6% 白边框＋顶部内高光落 pill 容器与翻页箭头（两者同款）；径向灰 #5A5A5A→#1A1A1A 落选中胶囊；rgba(255,255,255,0.05) 落卡片内 1px 分割线；rgba(255,255,255,0.25)→0.5 落 chevron 圆环（常态→悬停）；#6A6B6C 落非选中 pill 文字、副文案、禁用箭头；#9C9C9D 落 Browse 链接；每张卡的独立渐变只落该卡背景。
  * 同心圆角：卡片外圆角 20px（链接）= 内层 20px（overflow hidden 裁掉方形视觉图）；图标 12px；chevron 8px；胶囊 36px（容器 31px）。
* **适用与禁用边界**：
  * **适用**：深色生产力/开发者产品站，按分类展示大量条目（扩展、模板、集成）；卡片内容以截图/视觉为主、文字为辅的陈列。
  * **禁用**：浅色底（6% 白边框与 5% 白分割线会消失）；卡片不足一屏时（横向卷轴与箭头禁用态失去意义）；需要扫读密集文字的场景（描述硬截 2 行、白字压渐变）。

---

## 3. 核心 Design Tokens 与交互差值 (Tokens & Deltas)

| 维度 | 提取规范 / 精确参数（`getComputedStyle` 实测值） | 关键备注 |
| :--- | :--- | :--- |
| **色彩与层级** | 页面底 `#07080A`；pill 容器 `linear-gradient(137deg, #111214 4.87%, #0C0D0F 75.88%)`＋边框 1px `rgba(255,255,255,0.06)`＋内阴影 `inset 0 1px 0 rgba(255,255,255,0.1)`；选中胶囊 `radial-gradient(51.07% 92.4% at 51% 7.61%, #5A5A5A 0%, #1A1A1A 100%)`；文字 #fff / #6A6B6C / #9C9C9D | 中性色占比 >95%；每张卡一个独立渐变（见下） |
| **排版比例** | H2 `20px/24px/w500/ls 0.2px` #fff；副文案 `20px/24px/w500` #6A6B6C；pill `14px/22.4px/w500/ls 0.2px`；卡名 `18px/21px/w400`；卡描述 `16px/25.6px/w400`（移动端 `14px/22.4px/w500`）；Browse `16px/22.4px/w500/ls 0.3px` #9C9C9D | 字体 Inter（"Inter Fallback"）；字号只用 20/18/16/14，字重只用 400/500 |
| **间距与圆角** | 桌面列 1204px、边距 118px；卡 360×536、间距 56px、x 步进 416；卡内边距 24px；pill 容器 387×63、内边距 8px 20px、gap 24px、pill 高 46px；圆角：卡 20px / 图标 12px / chevron 8px / 胶囊 36px / 容器 31px / 箭头 86px | 移动端：卡 300×468、间距 24px、x 步进 324；内边距 14px（图标）/ 16px（文字区） |
| **卡片渐变（抽样）** | Linear `linear-gradient(138deg, rgba(32,35,91,0.7) 22%, rgba(7,9,33,0.7) 82%)`；Google Translate `radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(43,94,180,0.7), rgba(13,16,35,0.42))`；Spotify `radial-gradient(30% 40% at 52% 36.91%, rgb(13,110,48), rgb(8,53,24))`；Arc `radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(39,61,180,0.7), rgba(15,9,38,0.4))` | 17 张卡渐变全量见过程文件 `productivity-full.json` |
| **Hover / Active 差值** | 全站仅两个差值：① 非选中 pill 文字 #6A6B6C → #fff（`transition: color 0.3s ease`）；② chevron 圆环描边 25% → 50% 白（`transition: all 0.3s ease`），由悬停卡片任意位置触发。其余全部为零：卡片、箭头、Browse 链接悬停无任何变化 | 无 active 差值；无位移、无缩放、无阴影变化 |
| **Focus / 边缘态** | pill 链接 `outline: 1px auto #EEEEEE`、offset 1px、`:focus-visible`；卡片链接 outline `3px none` 但 `box-shadow: 0 0 0 2px rgba(255,255,255,0.5)`（环由阴影实现）；Browse 同款 2px 50% 白阴影环；翻页按钮 `outline: 1px auto #EEEEEE` offset 0。禁用态：`disabled` 属性＋颜色 #fff → #6A6B6C，opacity 恒 1；卷轴起点 prev 禁用、终点 next 禁用（终点 scrollLeft 6134，距 max 6198 差 64px） | 无空状态（分类均有卡片）；边缘态即卷轴两端箭头禁用 |
| **卷轴机制** | 容器 `overflow-x: auto`、`scroll-behavior: auto`（平滑由 JS 驱动）、`scroll-snap-type: none`；scrollWidth 7638 / clientWidth 1440；reel scrollWidth 7520 / clientWidth 1204、`margin-left: 94px`、gap 56px；首次 next 点击 +310（0→310），之后每次 +416 | 移动端：卡 300×468、x 步进 324、gap 24px |
| **图标与填充面** | 图标 IMG 56×56、圆角 12px、边框 0、投影 `rgba(0,0,0,0.28) 0px 1.189px 2.377px 0px`（位于卡内 (140,2749)）；chevron 16×16 SVG #E6E6E6 置于 36×36 圆角 8px 按钮内；箭头内 SVG 16×16；Browse 箭头 SVG 16×16。填充面：卡片背景 = 每张卡独立渐变（见上）；视觉图 IMG 360×360、圆角 0、`object-fit: fill`，被内层 div 圆角 20px 裁切；pill 容器与箭头 = 同款渐变填充＋1px 6% 白边框＋顶部内高光 | 图标为品牌 logo 图（资产层）；视觉图为应用截图（资产层） |
| **移动端 390px** | H2 18px (24,1925) 342×29；副文案 18px/28.8 w500 #6A6B6C (24,1953) 342×58；pill 容器 (24,2051) 387px 宽 → **超出视口 21px，Writing pill 右缘被裁（原站缺陷，如实记录）**；卡 300×468 x32、步进 324；图标 56px 在 +14 (46,2176)；卡名 18px (112,2194)；描述 14px/22.4 w500 (48,2246) w268；分割线 (48,2307) w268；视觉图 300×300 (32,2308)；视觉图下有 22px 渐变留白（卡底 2630）；箭头 (238/308,2678)；Browse (24,2695)；间距：副文案→pill 40px、pill→卡 48px、卡→箭头 48px | 移动端描述比桌面更小且更粗（14px w500 vs 16px w400） |

---

## 4. 沙盒临摹与分层视觉纠偏记录 (Layered Critic Loop)

### 表 A · 结构层判定（入库门槛：tokens、布局、间距、交互状态与四项失真）
| 轮次 | 级别（P0/P1/P2） | 问题与实测对照 | 修正动作与复核结果 |
|---|---|---|---|
| Round 1 | P1 | 图标缺少阴影：盲审称图标廉价 | 实测原站图标确有投影 `rgba(0,0,0,0.28) 0px 1.189px 2.377px 0px`，漏采。Round 2 加上该投影；盲审另称“加细边框＋上下渐变＋内阴影”与实测冲突（border 0、无内阴影），不采纳 |
| Round 1 | P1 | 三张卡共用同一雷达圈占位，下半区留空 | 占位改为 3 种抽象母题轮换（同心圆 / 行列表 / 封面＋播放），圆环放大 r120→150 填满视觉区；仍为抽象占位，不仿原站截图内容 |
| Round 1 | —（否决） | 卡片顶部辉光偏弱 | 否决：17 张卡渐变逐字实测相同； perceived 偏弱来自缺失截图 art 亮度，属资产层 |
| Round 1 | —（否决） | 卡片边框几乎看不见，应加浅色细边框 | 否决：卡片 div / 链接 / 内层 div 的 border 全为 `0px none`；加边框等于伪造 token |
| Round 1 | —（否决） | 桌面/移动端导航栏缺失 | 否决：导航是页面 chrome，不属于 showcase 对象范围；临摹页只含对象本身 |
| Round 1 | —（否决） | 选中胶囊顶部高光偏亮、像立体按钮 | 否决：去文字后沿胶囊中线采样，原站与临摹亮度曲线逐点差 ≤3 灰阶（89/88、60/60、30/31）；`::before` 1px ring（opacity 0.2）与原站一致 |
| Round 2 | —（否决） | 导航栏缺失（P0-1/P0-5/P0-6）、移动端顶部留白过大 | 否决：同上，对象范围外；移动端顶部空带是临摹截图取帧（padding-top 100px，与原版截图 h2 y100 同帧），非设计差异 |
| Round 2 | —（否决，降级 Table B） | 卡片下半部视觉内容为空，应补 Linear 弧线＋4 图标 / Translate 多语例句 / Spotify 专辑图＋播放控件 | 否决为 P0：要求复刻的是原站应用截图内容（专有视觉资产），按验收分层属资产层、不阻断入库；画一张假专辑封面等于伪造原站内容 |
| Round 2 | —（否决） | 卡片顶部光晕太弱、底部偏暗（P1-1） | 否决：同 Round 1，渐变逐字相同 |
| Round 2 | P2（记录，不改 token） | 副标题断行位置不同（原版断在 opening them 前） | 属实，成因是本机无 Inter、fallback 字体更窄（同 pill 75px vs 85px）；装 Inter 后断行一致，不改 token |
| Round 2 | —（否决） | 移动端标题字号偏小、字重偏轻（P1-3） | 否决：实测移动端 H2 18px/w500，与原站完全相同；评审印象与实测冲突，以实测为准 |
| Round 2 | —（否决） | 移动端 pill 高度与字号略小（P1-4） | 否决：实测 pill 46px 高、14px 字、激活胶囊径向灰渐变与原站相同；“偏扁”是 fallback 字体更窄的视觉错觉 |
| Round 2 | P2（不改） | 翻页按钮描边在复刻版略显清晰 | 描边 1px rgba(255,255,255,0.06) 与阴影逐字相同，无可验证差异 |

### 表 B · 资产层已知限制（不阻断入库，禁止标 P0）
- Inter 字体：本机未安装，临摹用系统 fallback——pill 变窄（75px vs 85px）、容器 355px vs 387px（移动端 pill 组因此恰好塞进视口、未复现原站 21px 溢出缺陷）、副标题断行不同。装 Inter 后三项自动消失。
- 17 张卡的视觉图是应用截图（Linear 发光弧线、Translate 多语例句、Spotify 专辑封面等）：临摹用 3 种抽象线稿母题占位，未仿截图内容。
- 品牌图标（Linear 紫纹 logo、Google 蓝 G、Spotify 绿圆等）：临摹用字母 tile＋实测投影占位。
- 存档缺口：monolith 落盘时 2 张 YouTube 缩略图未嵌成功（过程文件 `raycast-home.html`，10.8 MB）。
- 其余三类（Engineering / Design / Writing）仅核实前 5 张卡；5 张之后未采样，§6 数据只含前 5 张。

* **最终视觉复核结论**：结构层通过——盲审自认“布局与控件已过关”，剩余分歧全部落在对象范围外（导航）或资产层（截图内容、品牌图标）；卷轴 scrollWidth 7638 / clientWidth 1440 与原站逐值相同，卡片 360×536、胶囊亮度曲线逐点差 ≤3 灰阶。2 轮迭代后停止（第 3 轮的唯一诉求与任务规则冲突）。

---

## 5. 提取的视觉禁忌 (Anti-Patterns)
* ❌ 严禁给卡片加边框——原站 border 全为 `0px none`，边缘感只靠渐变与底色对比；加边框即伪造 token。
* ❌ 严禁给卡片加悬停位移 / 阴影 / 缩放——全站唯一的悬停差值是 chevron 圆环描边 25% → 50% 白。
* ❌ 严禁把分类切换做成字重 / 字号变化——切换只变文字颜色＋一个滑动胶囊，尺寸全程不变。
* ❌ 严禁在浅色底上复用此结构——6% 白边框与 5% 白分割线在浅底上消失。
* ❌ 严禁把每张卡的渐变统一成一色——每张卡一个独立渐变，颜色即品牌识别。
* ❌ 严禁禁用态用 opacity 置灰——原站禁用只变颜色（#fff → #6A6B6C），opacity 恒为 1。

---

## 6. 已验证的纯净代码 (Verified Code)

> 落盘前必检：从本文件第 6 节提取 HTML/CSS 独立校验——确认无 CSS 选择器/时间值丢空格损坏（如 `.a.b`、`transform.15s`），且样式规则与 DOM 结构匹配。

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Raycast extension showcase — mimicry (study only)</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #07080A; color: #fff; overflow-x: hidden;
    font-family: Inter, "Inter Fallback", -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased; }
  a { text-decoration: none; }
  .showcase { padding-top: 183px; }
  .head { max-width: 1204px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; }
  .head-text { width: 432px; }
  .head-text h2 { font-size: 20px; line-height: 24px; font-weight: 500; letter-spacing: 0.2px; }
  .head-text p { font-size: 20px; line-height: 24px; font-weight: 500; letter-spacing: 0.2px; color: #6A6B6C; }
  .cats { position: relative; display: flex; gap: 24px; padding: 8px 20px; height: 63px; align-items: center;
    border-radius: 31px; border: 1px solid rgba(255,255,255,0.06);
    background: linear-gradient(137deg, #111214 4.87%, #0C0D0F 75.88%);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.1); }
  .backdrop { position: absolute; top: 8px; left: 20px; height: 46px; width: 109px; border-radius: 36px;
    background: radial-gradient(51.07% 92.4% at 51% 7.61%, #5A5A5A 0%, #1A1A1A 100%);
    transform: translateX(0); transition: transform 0.3s, width 0.3s; }
  .backdrop::before { content: ""; position: absolute; inset: -1px; border-radius: 36px; opacity: 0.2;
    background: linear-gradient(#fff, rgba(255,255,255,0)); padding: 1px;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor; mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude; }
  .cat { position: relative; height: 46px; display: flex; align-items: center; }
  .cat a { font-size: 14px; line-height: 22.4px; font-weight: 500; letter-spacing: 0.2px;
    color: #6A6B6C; transition: color 0.3s ease; display: block; }
  .cat.active a, .cat a:hover { color: #fff; }
  .reel { margin-top: 72px; overflow-x: auto; scrollbar-width: none; padding-left: 24px; }
  .reel::-webkit-scrollbar { display: none; }
  .reel-inner { margin-left: 94px; }
  .track { display: flex; gap: 56px; padding-right: 504px; width: max-content; }
  .card-wrap { flex-shrink: 0; }
  .card-link { display: block; border-radius: 20px; }
  .card-link:focus-visible { outline: none; box-shadow: 0 0 0 2px rgba(255,255,255,0.5); }
  .card { width: 360px; height: 536px; border-radius: 20px; overflow: hidden; }
  .card-head { height: 176px; padding: 22px 24px 0; }
  .card-hrow { display: flex; align-items: center; gap: 10px; height: 56px; }
  .icon { width: 56px; height: 56px; flex-shrink: 0; border-radius: 12px;
    background: rgba(255,255,255,0.10); color: rgba(255,255,255,0.85);
    box-shadow: rgba(0,0,0,0.28) 0px 1.189px 2.377px 0px;
    display: grid; place-items: center; font-size: 20px; font-weight: 500; }
  .card-name { flex: 1; font-size: 18px; line-height: 21px; font-weight: 400; color: #fff; }
  .action { width: 36px; height: 36px; flex-shrink: 0; border-radius: 8px; display: grid; place-items: center;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.05), 0 0 0 1px rgba(255,255,255,0.25), inset 0 -1px 0 rgba(0,0,0,0.2);
    transition: all 0.3s ease; }
  .card-link:hover .action { box-shadow: inset 0 1px 0 rgba(255,255,255,0.05), 0 0 0 1px rgba(255,255,255,0.5), inset 0 -1px 0 rgba(0,0,0,0.2); }
  .card-desc { margin-top: 22px; font-size: 16px; line-height: 25.6px; font-weight: 400; color: #fff; }
  .divider { margin: 24px 0 0; height: 1px; background: rgba(255,255,255,0.05); }
  .visual { height: 360px; display: grid; place-items: center; }
  .vis-art { width: 360px; height: 360px; }
  .controls { max-width: 1204px; margin: 72px auto 0; display: flex; justify-content: space-between; align-items: center; padding-bottom: 120px; }
  .browse { display: inline-flex; align-items: center; gap: 3px; font-size: 16px; line-height: 22.4px;
    font-weight: 500; letter-spacing: 0.3px; color: #9C9C9D; transition: color 0.3s ease; }
  .browse:focus-visible { outline: none; box-shadow: 0 0 0 2px rgba(255,255,255,0.5); border-radius: 4px; }
  .arrows { display: flex; gap: 12px; }
  .arrow { width: 58px; height: 57px; padding: 20px; border-radius: 86px; cursor: pointer;
    border: 1px solid rgba(255,255,255,0.06); color: #fff;
    background: linear-gradient(137deg, #111214 4.87%, #0C0D0F 75.88%);
    box-shadow: inset 0 1px 1px rgba(255,255,255,0.1), 0 2px 40px 10px rgba(154,170,255,0.05), 0 0 16px -7px rgba(154,170,255,0.05);
    transition: color 0.3s ease; display: grid; place-items: center; }
  .arrow:disabled { color: #6A6B6C; cursor: default; }
  .arrow:focus-visible { outline: 1px auto #EEEEEE; outline-offset: 0; }
  @media (max-width: 700px) {
    .showcase { padding-top: 100px; }
    .head { max-width: none; margin: 0 24px; flex-wrap: wrap; }
    .head-text { width: 100%; }
    .head-text h2 { font-size: 18px; line-height: 28.8px; }
    .head-text p { font-size: 18px; line-height: 28.8px; }
    .cats { margin-top: 40px; }
    .reel { margin-top: 48px; }
    .reel-inner { margin-left: 8px; }
    .track { gap: 24px; padding-right: 24px; }
    .card { width: 300px; height: 468px; }
    .card-head { height: 146px; padding: 14px 16px 0; }
    .card-desc { margin-top: 14px; font-size: 14px; line-height: 22.4px; font-weight: 500; }
    .divider { margin-top: 16px; }
    .visual { height: 300px; }
    .vis-art { width: 300px; height: 300px; }
    .controls { max-width: none; margin: 48px 24px 0; padding-bottom: 80px; }
  }
</style>
</head>
<body>
<section class="showcase">
  <div class="head">
    <div class="head-text">
      <h2>There&rsquo;s an extension for that.</h2>
      <p>Use your favorite tools without even opening them.</p>
    </div>
    <div class="cats" id="cats">
      <div class="backdrop" id="backdrop"></div>
      <div class="cat active" data-cat="Productivity"><a href="#productivity">Productivity</a></div>
      <div class="cat" data-cat="Engineering"><a href="#engineering">Engineering</a></div>
      <div class="cat" data-cat="Design"><a href="#design">Design</a></div>
      <div class="cat" data-cat="Writing"><a href="#writing">Writing</a></div>
    </div>
  </div>
  <div class="reel" id="reel"><div class="reel-inner"><div class="track" id="track"><div class="track"><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:linear-gradient(138deg, rgba(32, 35, 91, 0.7) 22%, rgba(7, 9, 33, 0.7) 82%)"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">L</div><div class="card-name">Linear</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Create, search and modify your issues without leaving your keyboard.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/><circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(43, 94, 180, 0.7), rgba(13, 16, 35, 0.42))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">G</div><div class="card-name">Google Translate</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Use Google Translate to effortlessly translate into multiple languages</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><path d="M48 72 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 120 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 168 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 216 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 264 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 312 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(30% 40% at 52% 36.91%, rgb(13, 110, 48), rgb(8, 53, 24))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">S</div><div class="card-name">Spotify</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Search for music and podcasts, browse your library, and control playback.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><rect x="90" y="60" width="180" height="180" rx="8" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="150" r="28" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/><path d="M172 138 L172 162 L192 150 Z" fill="rgba(255,255,255,0.20)"/><path d="M90 288 H270" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><circle cx="120" cy="288" r="4" fill="rgba(255,255,255,0.18)"/><circle cx="240" cy="288" r="4" fill="rgba(255,255,255,0.18)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(39, 61, 180, 0.7), rgba(15, 9, 38, 0.4))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">A</div><div class="card-name">Arc</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Navigate your open tabs or search through your browser history.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/><circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(84.35% 70.19% at 50% 38.11%, rgba(2, 96, 101, 0.57), rgba(5, 136, 178, 0.06))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">T</div><div class="card-name">TinyPNG</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Compress the selected images in Finder with TinyPNG.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><path d="M48 72 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 120 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 168 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 216 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 264 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 312 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(90.35% 49.25% at 50% 59.06%, rgba(2, 61, 114, 0.7), rgba(5, 11, 28, 0.42))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">1</div><div class="card-name">1Password</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Easily grab any password or credential from your 1Password vaults.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><rect x="90" y="60" width="180" height="180" rx="8" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="150" r="28" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/><path d="M172 138 L172 162 L192 150 Z" fill="rgba(255,255,255,0.20)"/><path d="M90 288 H270" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><circle cx="120" cy="288" r="4" fill="rgba(255,255,255,0.18)"/><circle cx="240" cy="288" r="4" fill="rgba(255,255,255,0.18)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">J</div><div class="card-name">JIRA</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Manage your JIRA issues and sprints without leaving your keyboard.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/><circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(99.74% 100% at 50% 0%, rgba(74, 21, 75, 0.7), rgba(29, 5, 29, 0.42))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">S</div><div class="card-name">Slack</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Set your presence, see unread messages and search your chats.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><path d="M48 72 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 120 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 168 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 216 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 264 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 312 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(4, 63, 150, 0.7), rgba(5, 9, 29, 0.42))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">Z</div><div class="card-name">Zoom</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">See your upcoming calls and jump straight into them from Raycast.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><rect x="90" y="60" width="180" height="180" rx="8" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="150" r="28" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/><path d="M172 138 L172 162 L192 150 Z" fill="rgba(255,255,255,0.20)"/><path d="M90 288 H270" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><circle cx="120" cy="288" r="4" fill="rgba(255,255,255,0.18)"/><circle cx="240" cy="288" r="4" fill="rgba(255,255,255,0.18)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(4, 62, 150, 0.7), rgba(16, 0, 43, 0.16))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">T</div><div class="card-name">Timers</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Start stopwatches and timers to keep track of your daily tasks.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/><circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(86.88% 75.47% at 50% 24.53%, rgba(82, 48, 145, 0.7), rgba(26, 11, 51, 0.14))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">P</div><div class="card-name">Pomodoro</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Control pomodoro timers and see the current interval in the menu bar.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><path d="M48 72 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 120 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 168 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 216 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 264 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 312 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(126.42% 76.6% at 50% 32.26%, rgba(84, 95, 102, 0.7), rgba(0, 36, 69, 0.13))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">N</div><div class="card-name">Notion</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">The fastest way to search and create Notion pages.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><rect x="90" y="60" width="180" height="180" rx="8" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="150" r="28" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/><path d="M172 138 L172 162 L192 150 Z" fill="rgba(255,255,255,0.20)"/><path d="M90 288 H270" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><circle cx="120" cy="288" r="4" fill="rgba(255,255,255,0.18)"/><circle cx="240" cy="288" r="4" fill="rgba(255,255,255,0.18)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(126.42% 76.6% at 50% 32.26%, rgba(84, 95, 102, 0.7), rgba(0, 36, 69, 0.13))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">T</div><div class="card-name">Todoist</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Check your Todoist tasks and quickly create new ones</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/><circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">G</div><div class="card-name">Google Search</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Need to know something fast? Google it straight from Raycast.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><path d="M48 72 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 120 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 168 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 216 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 264 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 312 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(86.88% 75.47% at 50% 24.53%, rgba(82, 48, 145, 0.7), rgba(26, 11, 51, 0.14))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">O</div><div class="card-name">Obsidian</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Capture information, manage tasks and pin notes to your menu bar.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><rect x="90" y="60" width="180" height="180" rx="8" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="150" r="28" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/><path d="M172 138 L172 162 L192 150 Z" fill="rgba(255,255,255,0.20)"/><path d="M90 288 H270" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><circle cx="120" cy="288" r="4" fill="rgba(255,255,255,0.18)"/><circle cx="240" cy="288" r="4" fill="rgba(255,255,255,0.18)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">G</div><div class="card-name">Google Chrome</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Search open tabs, bookmarks and history in Google Chrome.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/><path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/><circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/><circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg></div></div></a></div><div class="card-wrap"><a class="card-link" href="#" onclick="return false;"><div class="card" style="background:radial-gradient(181.77% 70.19% at 50% 38.11%, rgba(3, 91, 155, 0.7), rgba(0, 69, 150, 0.03))"><div class="card-head"><div class="card-hrow"><div class="icon" aria-hidden="true">C</div><div class="card-name">CleanShot X</div><span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><p class="card-desc">Trigger CleanShot X screen captures right from your keyboard.</p><div class="divider"></div></div><div class="visual"><svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true"><path d="M48 72 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 120 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 168 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 216 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><path d="M48 264 H312" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/><path d="M48 312 H312" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/><circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg></div></div></a></div></div></div></div></div>
  <div class="controls">
    <a class="browse" href="#" onclick="return false;">Browse thousands more
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M2.5 8h11M9.5 4.5 13 8l-3.5 3.5" stroke="#9C9C9D" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    <div class="arrows">
      <button class="arrow" id="prev" disabled aria-label="Previous"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M10 3.5 5.5 8 10 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button class="arrow" id="next" aria-label="Next"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
  </div>
</section>
<script>
  const DATA = {"Productivity": [{"name": "Linear", "desc": "Create, search and modify your issues without leaving your keyboard.", "bg": "linear-gradient(138deg, rgba(32, 35, 91, 0.7) 22%, rgba(7, 9, 33, 0.7) 82%)"}, {"name": "Google Translate", "desc": "Use Google Translate to effortlessly translate into multiple languages", "bg": "radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(43, 94, 180, 0.7), rgba(13, 16, 35, 0.42))"}, {"name": "Spotify", "desc": "Search for music and podcasts, browse your library, and control playback.", "bg": "radial-gradient(30% 40% at 52% 36.91%, rgb(13, 110, 48), rgb(8, 53, 24))"}, {"name": "Arc", "desc": "Navigate your open tabs or search through your browser history.", "bg": "radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(39, 61, 180, 0.7), rgba(15, 9, 38, 0.4))"}, {"name": "TinyPNG", "desc": "Compress the selected images in Finder with TinyPNG.", "bg": "radial-gradient(84.35% 70.19% at 50% 38.11%, rgba(2, 96, 101, 0.57), rgba(5, 136, 178, 0.06))"}, {"name": "1Password", "desc": "Easily grab any password or credential from your 1Password vaults.", "bg": "radial-gradient(90.35% 49.25% at 50% 59.06%, rgba(2, 61, 114, 0.7), rgba(5, 11, 28, 0.42))"}, {"name": "JIRA", "desc": "Manage your JIRA issues and sprints without leaving your keyboard.", "bg": "radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"}, {"name": "Slack", "desc": "Set your presence, see unread messages and search your chats.", "bg": "radial-gradient(99.74% 100% at 50% 0%, rgba(74, 21, 75, 0.7), rgba(29, 5, 29, 0.42))"}, {"name": "Zoom", "desc": "See your upcoming calls and jump straight into them from Raycast.", "bg": "radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(4, 63, 150, 0.7), rgba(5, 9, 29, 0.42))"}, {"name": "Timers", "desc": "Start stopwatches and timers to keep track of your daily tasks.", "bg": "radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(4, 62, 150, 0.7), rgba(16, 0, 43, 0.16))"}, {"name": "Pomodoro", "desc": "Control pomodoro timers and see the current interval in the menu bar.", "bg": "radial-gradient(86.88% 75.47% at 50% 24.53%, rgba(82, 48, 145, 0.7), rgba(26, 11, 51, 0.14))"}, {"name": "Notion", "desc": "The fastest way to search and create Notion pages.", "bg": "radial-gradient(126.42% 76.6% at 50% 32.26%, rgba(84, 95, 102, 0.7), rgba(0, 36, 69, 0.13))"}, {"name": "Todoist", "desc": "Check your Todoist tasks and quickly create new ones", "bg": "radial-gradient(126.42% 76.6% at 50% 32.26%, rgba(84, 95, 102, 0.7), rgba(0, 36, 69, 0.13))"}, {"name": "Google Search", "desc": "Need to know something fast? Google it straight from Raycast.", "bg": "radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"}, {"name": "Obsidian", "desc": "Capture information, manage tasks and pin notes to your menu bar.", "bg": "radial-gradient(86.88% 75.47% at 50% 24.53%, rgba(82, 48, 145, 0.7), rgba(26, 11, 51, 0.14))"}, {"name": "Google Chrome", "desc": "Search open tabs, bookmarks and history in Google Chrome.", "bg": "radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"}, {"name": "CleanShot X", "desc": "Trigger CleanShot X screen captures right from your keyboard.", "bg": "radial-gradient(181.77% 70.19% at 50% 38.11%, rgba(3, 91, 155, 0.7), rgba(0, 69, 150, 0.03))"}], "Engineering": [{"name": "Linear", "desc": "Create, search and modify your issues without leaving your keyboard.", "bg": "linear-gradient(138deg, rgba(32, 35, 91, 0.7) 22%, rgba(7, 9, 33, 0.7) 82%)"}, {"name": "Color Picker", "desc": "Pick and save colors from anywhere and access them from the menu bar.", "bg": "radial-gradient(215.15% 78.4% at 50% 29.91%, rgba(170, 12, 155, 0.7), rgba(0, 0, 0, 0))"}, {"name": "Kill Process", "desc": "See a list of all running processes and kill off any misbehaving ones.", "bg": "radial-gradient(123.97% 75.85% at 50% 24.15%, rgba(119, 78, 0, 0.7), rgba(51, 23, 17, 0.22))"}, {"name": "Visual Studio Code", "desc": "Search and open recent projects, handle extensions and commands.", "bg": "radial-gradient(225.75% 87.17% at 47.21% 21.04%, rgba(2, 87, 145, 0.7), rgba(8, 9, 18, 0))"}, {"name": "Github", "desc": "Work with issues, pull requests and see your notifications in the menu bar.", "bg": "radial-gradient(86.88% 75.47% at 50% 24.53%, rgba(82, 48, 145, 0.7), rgba(26, 11, 51, 0.14))"}], "Design": [{"name": "Color Picker", "desc": "Pick and save colors from anywhere and access them from the menu bar.", "bg": "radial-gradient(215.15% 78.4% at 50% 29.91%, rgba(170, 12, 155, 0.7), rgba(0, 0, 0, 0))"}, {"name": "TinyPNG", "desc": "Compress the selected images in Finder with TinyPNG.", "bg": "radial-gradient(84.35% 70.19% at 50% 38.11%, rgba(2, 96, 101, 0.57), rgba(5, 136, 178, 0.06))"}, {"name": "Lorem Ipsum", "desc": "Generate placeholder content and copy it to your clipboard.", "bg": "radial-gradient(225.85% 78.4% at 50% 29.91%, rgba(10, 77, 77, 0.7), rgba(5, 12, 29, 0.12))"}, {"name": "Image Modification", "desc": "Filter, transform and convert images from your selection or clipboard.", "bg": "radial-gradient(117.25% 78.4% at 50% 29.91%, rgba(131, 52, 151, 0.7), rgba(0, 6, 154, 0.09))"}, {"name": "Ruler", "desc": "Measure on-screen distances by drawing lines between points.", "bg": "radial-gradient(181.77% 70.19% at 50% 38.11%, rgba(3, 119, 155, 0.7), rgba(0, 69, 150, 0.11))"}], "Writing": [{"name": "Google Translate", "desc": "Use Google Translate to effortlessly translate into multiple languages", "bg": "radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(43, 94, 180, 0.7), rgba(13, 16, 35, 0.42))"}, {"name": "Arc", "desc": "Navigate your open tabs or search through your browser history.", "bg": "radial-gradient(94.21% 78.4% at 50% 29.91%, rgba(39, 61, 180, 0.7), rgba(15, 9, 38, 0.4))"}, {"name": "Notion", "desc": "The fastest way to search and create Notion pages.", "bg": "radial-gradient(126.42% 76.6% at 50% 32.26%, rgba(84, 95, 102, 0.7), rgba(0, 36, 69, 0.13))"}, {"name": "Todoist", "desc": "Check your Todoist tasks and quickly create new ones", "bg": "radial-gradient(126.42% 76.6% at 50% 32.26%, rgba(84, 95, 102, 0.7), rgba(0, 36, 69, 0.13))"}, {"name": "Google Search", "desc": "Need to know something fast? Google it straight from Raycast.", "bg": "radial-gradient(84.6% 73.49% at 50% 26.51%, rgba(4, 63, 150, 0.7), rgba(6, 18, 37, 0.25))"}]};
  const track = document.getElementById('track');
  const reel = document.getElementById('reel');
  const backdrop = document.getElementById('backdrop');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  function visArt(idx) {
    if (idx % 3 === 0) {
      return '<svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true">'
      + '<circle cx="180" cy="180" r="150" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>'
      + '<circle cx="180" cy="180" r="105" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/>'
      + '<path d="M30 180 H330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>'
      + '<path d="M180 30 V330" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>'
      + '<circle cx="180" cy="180" r="5" fill="rgba(255,255,255,0.22)"/>'
      + '<circle cx="288" cy="72" r="4" fill="rgba(255,255,255,0.16)"/>'
      + '<circle cx="72" cy="288" r="4" fill="rgba(255,255,255,0.16)"/>'
      + '<circle cx="288" cy="288" r="4" fill="rgba(255,255,255,0.12)"/></svg>';
    }
    if (idx % 3 === 1) {
      var rows = '';
      [72, 120, 168, 216, 264, 312].forEach(function (y, i) {
        rows += '<path d="M48 ' + y + ' H312" stroke="rgba(255,255,255,' + (i % 2 === 0 ? '0.14' : '0.08') + ')" stroke-width="1.5"/>';
      });
      return '<svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true">' + rows
        + '<circle cx="48" cy="72" r="4" fill="rgba(255,255,255,0.20)"/></svg>';
    }
    return '<svg class="vis-art" viewBox="0 0 360 360" fill="none" aria-hidden="true">'
      + '<rect x="90" y="60" width="180" height="180" rx="8" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>'
      + '<circle cx="180" cy="150" r="28" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>'
      + '<path d="M172 138 L172 162 L192 150 Z" fill="rgba(255,255,255,0.20)"/>'
      + '<path d="M90 288 H270" stroke="rgba(255,255,255,0.10)" stroke-width="1.5"/>'
      + '<circle cx="120" cy="288" r="4" fill="rgba(255,255,255,0.18)"/>'
      + '<circle cx="240" cy="288" r="4" fill="rgba(255,255,255,0.18)"/></svg>';
  }
  function cardHTML(c, idx) {
    const initial = c.name.charAt(0);
    return '<a class="card-link" href="#" onclick="return false;">'
      + '<div class="card" style="background:' + c.bg + '">'
      + '<div class="card-head"><div class="card-hrow">'
      + '<div class="icon" aria-hidden="true">' + initial + '</div>'
      + '<div class="card-name">' + c.name + '</div>'
      + '<span class="action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="#E6E6E6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
      + '</div><p class="card-desc">' + c.desc + '</p><div class="divider"></div></div>'
      + '<div class="visual">' + visArt(idx) + '</div>'
      + '</div></a>';
  }
  function render(cat) {
    track.innerHTML = DATA[cat].map((c, i) => '<div class="card-wrap">' + cardHTML(c, i) + '</div>').join('');
    reel.scrollLeft = 0;
    step = 0;
    updateArrows();
  }
  let step = 0;
  function maxTarget() { return reel.scrollWidth - reel.clientWidth - 64; }
  function targetFor(s) { return s === 0 ? 0 : 310 + (s - 1) * 416; }
  function updateArrows() {
    prevBtn.disabled = reel.scrollLeft <= 0;
    nextBtn.disabled = reel.scrollLeft >= maxTarget() - 1;
  }
  prevBtn.addEventListener('click', () => {
    if (step <= 0) return;
    step -= 1;
    reel.scrollTo({ left: targetFor(step), behavior: 'smooth' });
    setTimeout(updateArrows, 650);
  });
  nextBtn.addEventListener('click', () => {
    const t = targetFor(step + 1);
    if (t > maxTarget()) return;
    step += 1;
    reel.scrollTo({ left: t, behavior: 'smooth' });
    setTimeout(updateArrows, 650);
  });
  reel.addEventListener('scroll', updateArrows, { passive: true });
  function moveBackdrop(catEl) {
    const catsBox = document.getElementById('cats').getBoundingClientRect();
    const r = catEl.getBoundingClientRect();
    backdrop.style.width = (r.width + 24) + 'px';
    backdrop.style.transform = 'translateX(' + (r.left - catsBox.left - 32) + 'px)';
  }
  document.querySelectorAll('.cat').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.cat').forEach(c => c.classList.remove('active'));
      el.classList.add('active');
      moveBackdrop(el);
      render(el.dataset.cat);
    });
  });
  render('Productivity');
  moveBackdrop(document.querySelector('.cat.active'));
</script>
</body>
</html>

```

## 落盘代码回跑校验（2026-11-28）
- 从本报告 §6 提取 HTML（40,870 字节），独立渲染于 1440×900 视口：17 张卡片全部呈现，H2 文案正确，卷轴 scrollWidth 7638 / clientWidth 1440 与原站实测值逐值相同。
- CSS 损坏扫描：无 `.a.b` / `transform.15s` 类拼接损坏；命中均为合法 JS 选择器（`.cat.active`、`.dataset.cat` 等）。
- 选择器命中：CSS 中 26 个自定义类全部在 DOM 中命中 ≥1 个节点，无悬空规则。
- 结论：✅ 通过。
