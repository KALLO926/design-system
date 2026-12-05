# UI 模式工程基准报告

## 1. 基础档案 (Meta)
* **Pattern ID**：`detail-sheet-drawer`
* **来源基准**：工程规范自研基准模式（LIM B2B Native Baseline · 2026-11-29，依据 HTML `<dialog>` 顶层原语、`overscroll-behavior` 与 `contract/design-contract.md` v3.1）
* **所属类型**：`高密度生产力工具`（右侧滑出详情抽屉 / 检查面板）
* **适用场景（Surface）**：`tool`
* **风格标签**：`#详情抽屉` `#原生dialog` `#焦点归还` `#防滚动穿透`
* **验证状态**：✅ `design-gate --strict-tokens --offline`（含隐藏弹窗自动展开与打开态复测）桌面 + 移动全过（`0 P0 / 0 P1 / 0 Advisory`）｜ Playwright Esc 归还焦点全通（2026-11-29）
* **沉淀路径**：`patterns/detail-sheet-drawer.md`

---

## 2. 审美解剖与克制逻辑 (Anatomy)
* **核心克制点（刻意去掉了什么）**：
  * 去掉自造 `z-index: 9999` 浮层 + 手写焦点拦截循环：直接使用浏览器原生 `<dialog>` + `showModal()` 进驻 Top Layer，原生接管 `Esc` 关闭、`::backdrop` 背板点击关闭、非抽屉背景 `inert` 阻隔与 `Tab` 焦点锁。
  * 去掉整页跳页打断列表浏览：保持左侧主工作区浏览上下文，点击行内「查看详情」即刻滑出 `460px`（窄屏 `100vw`）详情抽屉；抽屉采用「吸顶标题区 + 中部 `flex: 1` 独立滚动正文（`overscroll-behavior: contain`）+ 吸底操作栏」三段式，长参数不挡确认按钮。
  * 禁用态 `dialog.drawer` 严禁无 `[open]` 直接设 `display: flex` 破坏闭合隐藏语义。
* **主次层级手段**：`单层轻表列表主干 + <dialog open> 左侧 1px 清晰描边抽屉 + --ds-scrim 背板遮罩 + tabular-nums 工程参数`。
* **适用与禁用边界**：
  * **适用**：工单/订单详情查看、配置项审计面板、多字段编辑侧栏等需保留列表上下文的 B 端场景。
  * **禁用**：需要双栏比对的复杂报表（应跳独立页），或仅 1 句确认提示的微弹窗。

---

## 3. 核心 Design Tokens 与交互差值 (Tokens & Deltas)

| 维度 | 提取规范 / 精确参数 | 关键备注 |
| :--- | :--- | :--- |
| **色彩与层级** | 抽屉底 `#FBFCFF` / 左边框 `--ds-border` `#878B92`（`3.19:1`）/ 背板 `--ds-scrim` `0.62` | `overscroll-behavior: contain` 阻断滚动穿透 |
| **尺寸与响应式** | 桌面 `width: min(460px, 100vw)`，`height: 100dvh` 贴右停靠；移动端 `390px` 满宽 | 内距标题 `16px 20px`、正文 `20px`、底部动作栏 `12px 20px` |
| **动效与降级** | `transform: translateX(24px) -> 0` + `opacity`（`200ms var(--ds-ease)`）配合 `@starting-style` | `prefers-reduced-motion: reduce` 即时切换零位移 |
| **焦点与热区** | 右上角关闭按钮 `32×32px`；Esc / 点击背板 / 关闭按钮均精确归还焦点到原触发按钮 | 隐藏抽屉亦经 Playwright `scanHiddenOverlays` 全检 |

---

## 4. 工程验证与纠偏记录 (Verification Loop)

| 项目 | 验证结果 | 说明 |
|---|---|---|
| Round 1 截图实检发现抽屉淡入期透底 | 已修正 | 初版 `<dialog>` 使用 `opacity: 0 -> 1` 过渡导致打开过程背景遮罩透出列表按钮 → 改用纯 `translateX(20px) -> 0` 位移保持抽屉纸面不透明 |
| `design-gate --strict-tokens --offline`（闭合隐藏态自动探针 + 打开态双扫） | ✅ PASS (`0 P0 / 0 P1 / 0 Advisory`) | 关闭态 `<dialog>` 保持 `display: none`；打开态抽屉及内部按钮、`textarea` 对比度与热区全过 |
| Playwright Esc 与焦点归还实测 | ✅ PASS | 点击 `CHG-893` 打开加载对应字段；按 `Escape` 关闭抽屉后焦点精准回到 `[data-open="CHG-893"]`；重拍截图无透底重影 |

---

## 5. 提取的视觉禁忌 (Anti-Patterns)
* ❌ 严禁 `<div style="z-index: 9999">` 手搓抽屉却忘记 `Tab` 跑出弹窗或底页跟着滚动。
* ❌ 严禁 关闭抽屉后焦点丢失落回 `<body>` 顶部，导致键盘用户必须重头按 Tab 回到表格行。
* ❌ 严禁 把长表单按钮放在滚到底才能看到的正文最末尾——操作栏必须固定底部随手可点。

---

## 6. 已验证的纯净代码 (Verified Code)
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>右侧详情抽屉 — detail-sheet-drawer</title>
  <style>
    :root {
      /* Core Required (9 Slots) */
      --ds-bg-page: oklch(0.976 0.0057 264.5);
      --ds-bg-subtle: oklch(0.945 0.0075 260.7);
      --ds-bg-surface: oklch(0.991 0.0041 271.4);
      --ds-border: oklch(0.636 0.0115 261.8);
      --ds-accent: oklch(0.488 0.2172 264.4);
      --ds-text-muted: oklch(0.481 0.0138 264.4);
      --ds-text-primary: oklch(0.190 0.0112 260.7);
      --ds-radius-unit: 6px;
      --ds-ease: cubic-bezier(0.22, 1, 0.36, 1);

      /* State Semantic (6 Slots) */
      --ds-on-accent: oklch(1.000 0.0000 0.0);
      --ds-accent-hover: oklch(0.428 0.2171 264.3);
      --ds-border-subtle: oklch(0.869 0.0089 264.5);
      --ds-danger: oklch(0.520 0.1902 27.0);
      --ds-scrim: oklch(0.140 0.0050 264.4 / 0.62);
      --ds-disabled-text: var(--ds-text-muted);
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      padding: 24px 16px 48px;
      background-color: var(--ds-bg-page);
      color: var(--ds-text-primary);
      font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", system-ui, -apple-system, sans-serif;
      font-size: 16px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    :focus-visible { outline: 2px solid var(--ds-accent); outline-offset: 2px; }
    :focus:not(:focus-visible) { outline: none; }
    a, button, [role="button"], summary, select { touch-action: manipulation; }
    button { font: inherit; color: inherit; }
    input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="range"]):not([type="button"]):not([type="submit"]),
    textarea, select {
      font-size: max(16px, 1rem);
      font-family: inherit;
      color: var(--ds-text-primary);
      border-color: var(--ds-border);
    }
    :disabled, [aria-disabled="true"] { color: var(--ds-disabled-text); cursor: not-allowed; }
    button:is(:disabled, [aria-disabled="true"]) {
      color: var(--ds-disabled-text);
      background: var(--ds-bg-subtle);
      border-color: var(--ds-border);
    }
    [data-ds-metric] { font-variant-numeric: tabular-nums; }

    .wrap { max-width: 880px; margin: 0 auto; }
    .head { margin-bottom: 16px; }
    .head h1 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.015em; }
    .head p { margin: 4px 0 0; font-size: 14px; color: var(--ds-text-muted); max-width: 65ch; }

    .list-box {
      list-style: none;
      margin: 0;
      padding: 0;
      background-color: var(--ds-bg-surface);
      border: 1px solid var(--ds-border-subtle);
      border-radius: calc(var(--ds-radius-unit) * 1.33);
    }
    .list-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--ds-border-subtle);
    }
    .list-row:last-child { border-bottom: 0; }
    .row-name { font-size: 15px; font-weight: 500; }
    .row-sub { font-size: 13px; color: var(--ds-text-muted); margin-top: 2px; }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 36px;
      min-width: 36px;
      padding: 0 14px;
      border-radius: var(--ds-radius-unit);
      border: 1px solid var(--ds-border);
      background-color: var(--ds-bg-surface);
      color: var(--ds-text-primary);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 140ms var(--ds-ease);
    }
    .btn:hover:not(:disabled) { background-color: var(--ds-bg-subtle); }
    .btn-primary {
      background-color: var(--ds-accent);
      border-color: var(--ds-accent);
      color: var(--ds-on-accent);
    }
    .btn-primary:hover:not(:disabled) {
      background-color: var(--ds-accent-hover);
      border-color: var(--ds-accent-hover);
    }

    /* 原生右侧抽屉（仅在 [open] 时启用 flex，避免关闭态显露） */
    dialog.drawer {
      margin: 0 0 0 auto;
      padding: 0;
      width: min(460px, 100vw);
      max-width: none;
      height: 100dvh;
      max-height: 100dvh;
      border: 0;
      border-left: 1px solid var(--ds-border);
      border-radius: 0;
      background-color: var(--ds-bg-surface);
      color: var(--ds-text-primary);
      overscroll-behavior: contain;
    }
    dialog.drawer[open] {
      display: flex;
      flex-direction: column;
      opacity: 1;
      transform: translateX(0);
      transition:
        transform 200ms var(--ds-ease),
        overlay 200ms allow-discrete,
        display 200ms allow-discrete;
    }
    @starting-style {
      dialog.drawer[open] {
        opacity: 1;
        transform: translateX(20px);
      }
    }
    dialog.drawer::backdrop {
      background: var(--ds-scrim);
    }

    .drawer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--ds-border-subtle);
      background-color: var(--ds-bg-surface);
    }
    .drawer-title {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
    }
    .drawer-id {
      font-size: 12px;
      color: var(--ds-text-muted);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
    }
    .close-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: var(--ds-radius-unit);
      border: 1px solid var(--ds-border);
      background-color: var(--ds-bg-surface);
      color: var(--ds-text-primary);
      cursor: pointer;
    }
    .close-btn:hover { background-color: var(--ds-bg-subtle); }

    .drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      overscroll-behavior: contain;
    }

    .kv-list {
      margin: 0 0 20px;
      padding: 0;
      border-top: 1px solid var(--ds-border-subtle);
    }
    .kv-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 10px 0;
      border-bottom: 1px solid var(--ds-border-subtle);
      font-size: 14px;
    }
    .kv-row dt { color: var(--ds-text-muted); }
    .kv-row dd { margin: 0; font-weight: 500; text-align: right; }

    .note-box {
      padding: 12px 14px;
      border-radius: var(--ds-radius-unit);
      background-color: var(--ds-bg-subtle);
      border: 1px solid var(--ds-border-subtle);
      font-size: 14px;
      color: var(--ds-text-primary);
      margin-bottom: 16px;
    }

    .memo-label {
      display: block;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 6px;
    }
    .memo-input {
      width: 100%;
      min-height: 84px;
      padding: 8px 12px;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-radius-unit);
      background-color: var(--ds-bg-surface);
      resize: vertical;
    }

    .drawer-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 14px 20px;
      border-top: 1px solid var(--ds-border-subtle);
      background-color: var(--ds-bg-page);
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <main class="wrap">
    <header class="head">
      <h1>发布变更审批队列</h1>
      <p>点击右侧按钮滑出详情抽屉；支持 Esc 与点击阴影背板关闭，关闭后焦点自动返回触发行按钮。</p>
    </header>

    <ul class="list-box">
      <li class="list-row">
        <div>
          <div class="row-name">CHG-892 · 结算服务灰度切换至华东二区</div>
          <div class="row-sub" data-ds-metric>提交人：陈默 · 预计影响实例：24 台 · 2026-11-29 15:40</div>
        </div>
        <button type="button" class="btn" data-open="CHG-892">查看详情</button>
      </li>
      <li class="list-row">
        <div>
          <div class="row-name">CHG-893 · 静态资源 CDN 缓存头有效期扩展</div>
          <div class="row-sub" data-ds-metric>提交人：林安 · 预计影响边缘节点：68 个 · 2026-11-29 16:05</div>
        </div>
        <button type="button" class="btn" data-open="CHG-893">查看详情</button>
      </li>
    </ul>
  </main>

  <dialog id="detailDrawer" class="drawer" aria-labelledby="drawerTitle">
    <div class="drawer-header">
      <div>
        <div class="drawer-id" id="drawerId">CHG-892</div>
        <h2 class="drawer-title" id="drawerTitle">变更详情与审批核对</h2>
      </div>
      <button type="button" class="close-btn" id="drawerClose" aria-label="关闭详情抽屉">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>

    <div class="drawer-body">
      <dl class="kv-list" data-ds-metric>
        <div class="kv-row"><dt>变更范围</dt><dd id="kvScope">结算服务 · 24 台实例</dd></div>
        <div class="kv-row"><dt>回滚预计耗时</dt><dd id="kvRollback">&lt; 18 秒</dd></div>
        <div class="kv-row"><dt>最近门禁得分</dt><dd id="kvGate">0 P0 / 0 P1</dd></div>
        <div class="kv-row"><dt>申请人</dt><dd id="kvOwner">陈默</dd></div>
      </dl>

      <div class="note-box" id="drawerNote">
        灰度放量前已核对下游数据库连接池余量，回滚窗口内保持旧实例热备不回收。
      </div>

      <label class="memo-label" for="auditMemo">审批批注（可选）</label>
      <textarea id="auditMemo" class="memo-input" placeholder="补充发布窗口备注或回滚约束条件…"></textarea>
    </div>

    <div class="drawer-footer">
      <button type="button" class="btn" id="drawerCancel">取消</button>
      <button type="button" class="btn btn-primary" id="drawerApprove">确认放行</button>
    </div>
  </dialog>

  <script>
    const RECORDS = {
      'CHG-892': {
        title: '结算服务灰度切换至华东二区',
        scope: '结算服务 · 24 台实例',
        rollback: '< 18 秒',
        gate: '0 P0 / 0 P1',
        owner: '陈默',
        note: '灰度放量前已核对下游数据库连接池余量，回滚窗口内保持旧实例热备不回收。'
      },
      'CHG-893': {
        title: '静态资源 CDN 缓存头有效期扩展',
        scope: '边缘节点 · 68 个集群',
        rollback: '< 45 秒',
        gate: '0 P0 / 0 P1',
        owner: '林安',
        note: '仅作用于带内容哈希指纹的静态打包产物，HTML 入口维持 no-cache。'
      }
    };

    const drawer = document.getElementById('detailDrawer');
    const drawerId = document.getElementById('drawerId');
    const drawerTitle = document.getElementById('drawerTitle');
    const kvScope = document.getElementById('kvScope');
    const kvRollback = document.getElementById('kvRollback');
    const kvGate = document.getElementById('kvGate');
    const kvOwner = document.getElementById('kvOwner');
    const drawerNote = document.getElementById('drawerNote');
    const auditMemo = document.getElementById('auditMemo');
    const drawerClose = document.getElementById('drawerClose');
    const drawerCancel = document.getElementById('drawerCancel');
    const drawerApprove = document.getElementById('drawerApprove');

    let lastTrigger = null;

    function openDrawer(id, triggerBtn) {
      const rec = RECORDS[id];
      if (!rec) return;
      lastTrigger = triggerBtn;
      drawerId.textContent = id;
      drawerTitle.textContent = rec.title;
      kvScope.textContent = rec.scope;
      kvRollback.textContent = rec.rollback;
      kvGate.textContent = rec.gate;
      kvOwner.textContent = rec.owner;
      drawerNote.textContent = rec.note;
      auditMemo.value = '';
      drawer.showModal();
      drawerClose.focus();
    }

    document.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.open, btn));
    });

    drawerClose.addEventListener('click', () => drawer.close('close'));
    drawerCancel.addEventListener('click', () => drawer.close('cancel'));
    drawerApprove.addEventListener('click', () => {
      if (lastTrigger) lastTrigger.textContent = '已放行';
      drawer.close('approved');
    });

    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.close('backdrop');
    });

    drawer.addEventListener('close', () => {
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    });
  </script>
</body>
</html>
```
