# LIM DESIGN LEARN 按需学习选材池（状态化参考表）

定位：**LIM DESIGN LEARN（组件模式线与原理线共用）** 的按需参考选材池。日常自动学习默认暂停，仅在真实项目出现缺口或用户点名学习时，从此表按类别挑选公开可达的真实上线对象。
**维护纪律**：选材前先看「状态」与「可复现性备注」，跳过已入库与强登录墙对象；每次按需学习结束后同步回写本表，禁止盲目重复踩坑。

---

## 一、活跃可选与已学状态表

| 对象与网址 | 类别 | 当前状态 | 可复现性与学习备注 |
|---|---|---|---|
| Oatly (`oatly.com`) | ① 品牌官网与落地页 | ✅ 已入库（`oatly-home-hero`） | 2026-11-27 首屏 Hero 3 轮盲审通过；桌面为单张烘焙图＋手绘 logo（资产层），结构层：假浏览器窗口画框、1px 黑框、三条规则线、覆盖式子菜单、焦点环 #98C5D3；渴旺奶制品品牌站定向选材 |
| Vercel (`vercel.com`) | ① 品牌官网与落地页 | 未学 | 公开可达，结构层易复现 |
| Linear (`linear.app`) | ① 品牌官网与落地页 | ✅ 已入库（`linear-home-hero`） | 2026-11-26 首屏 Hero 3 轮通过；官网公开可达（内部工作台需登录，见暂缓区）；monolith 档未水合、采样走活站 |
| Stripe (`stripe.com`) | ① 品牌官网与落地页 | 未学 | 官网公开可达，WebGL 渐变属资产层 |
| Apple (`apple.com`) | ① 品牌官网与落地页 | 未学 | Open Design 已有系统包参考，实拍图属资产层 |
| teenage engineering (`teenage.engineering`) | ① 品牌官网与落地页 | 已做拆解（旧法） | 自有字体＋实拍为主，若走五步法须按分层验收 |
| Nothing (`nothing.tech`) | ① 品牌官网与落地页 | ⚠️ 资产高风险 | **2026-11-23 实证卡资产层（点阵专有字体）**；若再学仅验结构层 |
| Raycast (`raycast.com`) | ② 高密度生产力工具 | ✅ 已入库 `raycast-extension-showcase`（2026-11-28） | 官网与公开交互演示可达 |
| Amie (`amie.so`) | ② 高密度生产力工具 | 未学 | 先核实是否存在公开 Demo，无公开态则移入暂缓区 |
| Stripe Docs (`docs.stripe.com`) | ③ 金融与数据面板 | 进行中（11-24 拆过 API 页） | 公开可达，暗色边框先像素取样 |
| Vercel Geist (`vercel.com/geist`) | ③ 金融与数据面板 | 轻采样 2026-11-27（仅 Step 1–3，未入库） | 公开设计系统文档，极佳结构层对象；轻采样：H1 40/48 w600 字距 -2.4px、卡片 479×296 细线 #EBEBEB 无阴影、hover 零差值 |
| Mercury (`mercury.com`) | ③ 金融与数据面板 | 未学 | 官网可达；公开 Demo（demo.mercury.com）2026-11-26 本机 Chromium 两次打不开（90s 超时、document.body 为 null），curl 200 有 SPA 壳——暂缓，待换环境再试 |
| Ramp (`ramp.com`) | ③ 金融与数据面板 | ✅ 已入库（`ramp-pricing`） | 2026-11-25 定价区三档卡片 3 轮通过；其他模块可另选 |
| Wise (`wise.com`) | ③ 金融与数据面板 | ⚠️ 资产高风险 | **2026-11-23 实证卡资产层（照片纹理主角）**；优先选其汇率计算器组件 |
| shadcn/ui (`ui.shadcn.com`) | ④ 无头与原子组件库 | ✅ 已入库（`shadcn-command`） | 2026-11-22 入库；其余原子组件可继续轮换 |
| Radix UI (`radix-ui.com`) | ④ 无头与原子组件库 | ✅ 已入库（`radix-accordion`） | 2026-11-24 第 1 轮通过；其余组件可继续轮换 |
| Base UI (`base-ui.com`) | ④ 无头与原子组件库 | ✅ 已入库（`base-ui-switch`） | 2026-11-25 第 1 轮通过；注意本地 monolith 档未水合需走 DOM 考古 |
| React Aria (`react-spectrum.adobe.com/react-aria`) | ④ 无头与原子组件库 | 轻采样 2026-11-27（仅 Step 1–3，未入库） | 公开交互文档完整，A11y 与键盘状态机标杆；轻采样 Button 页：H1 58/66 w800、demo 按钮 4 层 inset 阴影做边框、hover 零变化、press 只换底色、focus-visible 2px 紫环（data-focus-visible 驱动） |
| Ark UI (`ark-ui.com`) | ④ 无头与原子组件库 | 未学 | 公开无头组件文档 |
| Headless UI (`headlessui.com`) | ④ 无头与原子组件库 | 未学 | 公开交互示例完整 |
| Stripe Press (`press.stripe.com`) | ⑤ 编辑部与内容网站 | ✅ 已入库（`stripe-press-article`） | 2026-11-24 3 轮通过；装饰星形纹理属资产层已知限制 |
| Checklist Design (`checklist.design`) | ⑤ 编辑部与内容网站 | ✅ 已入库（`checklist-design-home`） | 2026-11-25 2 轮通过；专有字体/图标记已知限制 |
| Are.na (`are.na`) | ⑤ 编辑部与内容网站 | 未学 | 公开频道可达，低噪内容网格 |
| Substack (`substack.com`) | ⑤ 编辑部与内容网站 | 未学 | 公开长文阅读页可达 |
| The Pudding (`pudding.cool`) | ⑤ 编辑部与内容网站 | ⚠️ 资产高风险 | **2026-11-23 实证卡资产层（照片抠图/手绘视觉）**；仅作排版或滚动结构参考 |
| 真实上线一线官网（汽车/家居/消费品等） | ⑥ 真实上线优秀网站 | 持续轮换 | 从本体现选导航、定价表、产品选择器、表单等真实区块 |
| Art Museum · Art From Pixels (`artmuseum.artfrompixels.com`) | ⑥ 真实上线优秀网站 | 未学（kk 2026-11-28 收藏） | 可步行漫游的线上艺术博物馆「A Walkable History of Art」，全馆 3D 漫游属资产层不可复现；可学空间导航、展厅信息架构与作品信息呈现（结构层） |

---

## 二、暂缓区（强登录墙 / 付费墙，按规则不进日常轮换）

> 依据入池规则：强登录且无公开 Demo 的产品不进每日自动轮换，留待 kk 提供已登录态或截图时再专项拆解。

- **Superhuman** (`superhuman.com`)：核心邮件工作台强登录。
- **Notion** (`notion.so`)：工作台内部需登录（公开文档页除外）。
- **Linear 内部工作台** (`linear.app` App 端)：需登录；官网营销页归上方 ① 类。

---

## 三、发现渠道（仅用于发现新对象，严禁拿索引站截图当学习本体）

- **Mobbin** (`mobbin.com`) — 仅作发现渠道（且存在登录/付费墙，不再列于生产力工具池）
- **Component Gallery** (`component.gallery`) — 无头/设计系统组件目录索引
- **Minimal Gallery** (`minimal.gallery`) — 极简品牌官网发现渠道

---

## 四、下周轮换权重（2026-11-27 周五复盘定，2026-11-30 起执行）

依据：本周深度对象 12 个（通过 8 个，67%），分六类通过率为 ① 2/3、③ 1/3、④ 3/3、⑤ 2/3、② 0 个深度、⑥ 0 个深度；真实项目本周调用 patterns 为 0 条，但渴旺/零食品牌站的下一轮迭代最需要 ① 类品牌站模式。

下周 7 个深度名额（每天 1 个）分配：
| 类别 | 下周深度 | 调整方向 | 理由 |
|---|---|---|---|
| ① 品牌官网与落地页 | 2 | 加密 | 通过率稳（2/3），且 Oatly/Linear 已证明可直接喂渴旺/零食品牌站 |
| ② 高密度生产力工具 | 1 | 补短板 | 本周 0 个深度；Raycast 已轻采样，可升深度对象 |
| ③ 金融与数据面板 | 1 | 降频 | 通过率最低（1/3）；Wise、Stripe Docs 两败均在内容/资产层，优先选 Geist 这类结构层对象 |
| ④ 无头与原子组件库 | 1 | 维持上限 | 通过率最高（3/3），但 kk 已质疑组件占比，不加密、守每日 ≤1 个的上限 |
| ⑤ 编辑部与内容站 | 1 | 维持 | 通过率 2/3；Pudding 一败在照片资产，已标资产高风险 |
| ⑥ 真实上线优秀网站 | 1 | 补短板 | 本周 0 个深度；只选真实区块（导航/定价表/产品选择器/表单），不重复 ① 的 Hero |

轻采样优先：Geist（③，已轻采样、可升深度）、Mercury demo（②，换环境再试，本机 Chromium 打不开）、Are.na（⑤，已轻采样）。
