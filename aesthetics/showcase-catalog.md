# 带源码展示的优秀网页集合目录

收录原则：必须**公开可达、提供真实可交互预览，且可直接查看或下载源码**（HTML/CSS/JS/React/WebGL）。每个条目均标注**审美观察点**与**契约避坑提示**，避免学习时滑向过度装饰。

---

## 一、前沿创意与交互实验（Demo + 完整源码）

适合研究高水准排版编排、连续滚动空间、创意转场与 WebGL/Shader 实现。

| 名称 | 链接 | 技术栈 | 审美观察点 | 契约避坑提示 |
|---|---|---|---|---|
| **Codrops (Tympanus)** | https://tympanus.net/codrops/ | HTML/CSS, GSAP, Three.js, WebGL | 排版张力、网格打破方式、滚动与转场编排，每篇附 Demo 与 MIT 源码 | 部分实验偏艺术展示，落回产品页时须收束动效时长与视觉噪音 |
| **CodePen (Picked Pens)** | https://codepen.io/trending | HTML, CSS, JS | 微交互手感、纯 CSS 状态机、轻巧的视觉实验，可在线改源码验证 | 良莠不齐，跳过纯炫技光效与无障碍缺失的卡片样式 |
| **Three.js Examples** | https://threejs.org/examples/ | WebGL, Three.js | 材质光影、镜头轨迹与着色器原语，右下角直达 GitHub 单文件源码 | 仅作 3D 资产与交互机制参考，避免把 3D 当无意义背景贴片 |
| **GSAP Showcase** | https://gsap.com/showcase/ | GSAP, ScrollTrigger, WebGL | 滚动叙事分段映射、缓动性格统一性（许多案例附 CodePen 拆解） | 重点看进度映射与收放节奏，注意落地必须补齐 `prefers-reduced-motion` |

---

## 二、现代 React / Tailwind 动效与页面区块（即看即复制）

适合研究现代 SaaS/AI 产品的页面区块组织、Bento 信息编排与微交互工程实现。

| 名称 | 链接 | 技术栈 | 审美观察点 | 契约避坑提示 |
|---|---|---|---|---|
| **21st.dev** | https://21st.dev/ | React, Next.js, Tailwind CSS | 社区精选 Hero、导航与页面区块，支持实时预览与直接读源码 | 风格跨度大，过滤含蓝紫渐变/大圆角阴影堆叠的模板区块 |
| **shadcn/ui Blocks** | https://ui.shadcn.com/blocks | React, Tailwind, Radix UI | 整块生产级页面布局（Dashboard、侧边栏、表单页），信息密度克制 | 默认偏冷灰中性风，学习结构与无障碍，勿直接照搬成「默认脸」 |
| **Origin UI** | https://originui.com/ | React, Tailwind, Radix UI | 细分表单、弹窗与数据控件的微状态细节（focus/disabled/边框对比） | 适合结构层参考，视觉调性仍须由项目 `DESIGN.md` 独立定调 |
| **Motion Primitives** | https://motion-primitives.com/ | React, Motion, Tailwind | 克制细腻的物理动效原语（过渡、手势、微反馈），代码干净 | 契合「动效只解释状态变化」原则，优先参考其缓动参数 |
| **React Bits** | https://reactbits.dev/ | React, Tailwind / CSS, GSAP | 文字动效、交互组件与背景着色器，支持切换 JS/TS 与 CSS/Tailwind 源码 | 背景着色器与高调动效慎用于工具页，避免干扰正文可读性 |
| **Magic UI** | https://magicui.design/ | React, TypeScript, Tailwind, Motion | 落地页常见动态区块（跑马灯、连线、Dock 栏）的源码实现 | ⚠️ 高风险装饰源：禁用其流光边框与弥散光晕套路，只学交互结构 |
| **Aceternity UI** | https://ui.aceternity.com/ | React, Tailwind, Framer Motion | 暗色落地页、3D 视差卡片与 Canvas 特效的工程实现 | ⚠️ 高风险装饰源：易触发网红模板三件套禁令，仅拆解实现手法 |

---

## 三、纯 HTML / CSS / 原生 JS 轻量集合（无框架依赖）

适合剥离框架噪音，专注基础排版、纯 CSS 布局、语义化与轻量交互状态。

| 名称 | 链接 | 技术栈 | 审美观察点 | 契约避坑提示 |
|---|---|---|---|---|
| **CodyHouse** | https://codyhouse.co/ds/components | HTML, CSS/SCSS, 原生 JS | 语义化、无障碍与模块化架构（导航、画廊、时间轴、表格） | 经典克制路线，重点看间距体系、键盘可达性与响应式断点 |
| **Uiverse** | https://uiverse.io/ | HTML, CSS / Tailwind | 按钮、开关、输入框、Loader 等原子微交互的纯 CSS 写法 | 过滤拟物高光、霓虹发光与花哨悬浮动效，专挑克制微反馈 |
| **HyperUI** | https://www.hyperui.dev/ | HTML, Tailwind CSS | 纯 Tailwind 营销与后台区块，可切换视口宽度检验响应式退让 | 偏基础骨架，适合看布局与断点，不可直接当成最终视觉成品 |
| **Tailwind Flex** | https://tailwindflex.com/ | HTML, Tailwind CSS | 社区各类常见页面片段与栅格组合，在线渲染并展示完整 HTML | 质量参差，仅作快速查阅布局写法，注意检查语义标签与对比度 |

---

## 四、3D / WebGL / GSAP 开源整页案例（GitHub 源码）

适合深入研读完整项目的滚动叙事、平滑滚动（Lenis）与 3D 镜头联动架构。

| 名称 | 链接 | 技术栈 | 审美观察点 | 契约避坑提示 |
|---|---|---|---|---|
| **awwwards-3d** | https://github.com/tsogjavklann/awwwards-3d | Three.js, GSAP ScrollTrigger, Lenis | 代理商级 3D 滚动镜头曲线（`CatmullRomCurve3`）、后处理管线与玻璃材质 | 单文件结构易拆解；产品落地时控制性能与首屏加载耗时 |
| **Apple iPhone 3D 复刻** | https://github.com/adrianhajdin/iphone | React, Three.js (R3F), GSAP, Tailwind | 苹果式产品发布页的滚动画幅切换、3D 模型交互与视频轮播节奏 | 重点学产品主角地位与信息克制，不生搬硬套硬件暗黑风到非硬件题材 |
| **gsap-threejs-experiments** | https://github.com/kolonatalie/gsap-threejs-experiments | Three.js, WebGL, GSAP | 模块化 PBR 材质悬停、3D 轮播与定时标题编排，代码体积小 | 适合作为微实验拆解，逐个验证单点机制 |
| **awwwards-portfolio** | https://github.com/Ali-Sanati/awwwards-portfolio | React, Vite, GSAP, R3F, Drei | 完整 3D 作品集的页面节奏、自定义 Mesh 交互与平滑过渡 | 注意排查滚动劫持与移动端降级体验 |

---

## 五、整站级开源落地页模板（可克隆运行）

适合学习完整站点的信息架构、首屏到页脚的视觉连续性及响应式收放。

| 名称 | 链接 | 技术栈 | 审美观察点 | 契约避坑提示 |
|---|---|---|---|---|
| **Cruip Open React Template** | https://github.com/cruip/open-react-template | Next.js, TypeScript, Tailwind | 成熟的 SaaS 落地页排版比例、留白节奏与区块衔接 | 避开「居中标题＋三列卡片」套路，重点看字阶与段落呼吸感 |
| **Page UI** | https://pageui.dev/ | Next.js, React, Tailwind, Radix | 面向不同垂直产品的整套落地页样板（创作者平台、AI 工具等） | 借鉴按题材定调的差异化思路，避免直接复用配色 |
| **Astro Themes (Free)** | https://astro.build/themes/?price%5B%5D=free | Astro, HTML/CSS, Tailwind | 大量编辑部风格博客、极简作品集与文档站源码，排版质感突出 | 极佳的静态内容页与极简排版来源，注意检查字体与中文混排效果 |

---

## 维护说明

- 新增条目时，同步更新 `aesthetics/index.json`，确保人类可读表与机读索引一致。
- 发现某站点已失效、转付费墙或源码不可见时，直接移出或标注失效原因。
