# UI 模式工程基准报告

## 1. 基础档案 (Meta)
* **Pattern ID**：`inline-validation-form`
* **来源基准**：工程规范自研基准模式（LIM B2B Native Baseline · 2026-11-29，依据 WAI-ARIA Form Validation 与 `contract/design-contract.md` v3.1）
* **所属类型**：`高密度生产力工具`（复杂设置与校验表单）
* **适用场景（Surface）**：`tool`
* **风格标签**：`#行内校验` `#16px输入` `#错误聚焦` `#唯一警示色`
* **验证状态**：✅ `design-gate --strict-tokens --offline` 桌面 `1440×900` + 移动 `390×844` 全过（`0 P0 / 0 P1 / 0 Advisory`）｜ Playwright 错误聚焦+保存态全通（2026-11-29）
* **沉淀路径**：`patterns/inline-validation-form.md`

---

## 2. 审美解剖与克制逻辑 (Anatomy)
* **核心克制点（刻意去掉了什么）**：
  * 去掉整块浅红错误铺底洗版：严格执行「唯一 `--ds-danger` 只长在边框与文字，不铺红底」红线，避免填写出错时满屏发红产生恐慌感。
  * 去掉顶部假大汇总报错条：优先采用就近原则，错误直接出现在具体字段下方，靠 `aria-invalid="true"` + `aria-describedby` 与读屏器同步；提交校验失败时自动把键盘焦点精准移回**第一个出错控件**。
  * 严禁拦截用户粘贴（`onPaste`），让密钥、域名、Webhook URL 等 B 端配置能一次粘贴校验。
* **主次层级手段**：`单列清晰的必填标记 + 16px 输入控件 (>=3:1 描边) + 失焦(onBlur)校验＋输入消错(onInput) + 右对齐主/次提交动作区`。
* **适用与禁用边界**：
  * **适用**：API 密钥配置、Webhook 回调、账户安全设置、费用限额与结算信息等需要严谨纠错的生产力表单。
  * **禁用**：仅需单个邮箱极简预订的营销小弹窗。

---

## 3. 核心 Design Tokens 与交互差值 (Tokens & Deltas)

| 维度 | 提取规范 / 精确参数 | 关键备注 |
| :--- | :--- | :--- |
| **色彩与层级** | 容器底 `#FBFCFF` / 控件描边 `#878B92`（`3.19:1`）/ 错误警示 `--ds-danger` `#BE2323`（`5.67:1`） | 绝不使用低对比红铺底 `background: #fee` |
| **排版比例** | 表单标题 `20px/w600` · 字段 Label `14px/w500` · 输入框 `16px` · 辅助与报错 `13px` | 全部输入控件锁死 `>= 16px`（过 `G04`） |
| **交互状态差值** | 失焦触发单字段检验；字段从错变对即时清零报错态；提交阻塞时禁用按钮使用弱化文字与底色 | 所有按钮 `min-height >= 36px`（过 `G19`） |
| **响应布局** | 桌面 `grid-template-columns: repeat(2, minmax(0, 1fr))`；`<=640px` 自动退为单列 | 移动端 `390px` 零横向溢出 |

---

## 4. 工程验证与纠偏记录 (Verification Loop)

| 项目 | 验证结果 | 说明 |
|---|---|---|
| `design-gate --strict-tokens --offline`（常规 + 报错态双扫） | ✅ PASS (`0 P0 / 0 P1 / 0 Advisory`) | 空/非法 URL 触发 `[aria-invalid="true"]` 仅呈 `--ds-danger` 边框与红字（无红底洗版），报错状态下对比度全绿 |
| Playwright 表单检验交互实测 | ✅ PASS | 空 `webhookUrl` 提交自动把 `document.activeElement` 移回 `#webhookUrl`；填有效 HTTPS URL 失焦立即消除报错，再次提交完整进入保存成功状态 |

---

## 5. 提取的视觉禁忌 (Anti-Patterns)
* ❌ 严禁 给报错输入框加粉色/浅红满铺背景——既脏乱又拉低文字对比度。
* ❌ 严禁 表单校验不通过只禁用提交按钮不告诉原因——提交按钮保持可点，点按时精准指向首个报错字段并给出修改方法。
* ❌ 严禁 在密码、密钥或金额框拦截粘贴事件（禁止 `onpaste="return false"`）。

---

## 6. 已验证的纯净代码 (Verified Code)
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>复杂表单行内校验与提交防重 — inline-validation-form</title>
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
    ::placeholder { color: var(--ds-text-muted); opacity: 1; }
    :disabled, [aria-disabled="true"] { color: var(--ds-disabled-text); cursor: not-allowed; }
    button:is(:disabled, [aria-disabled="true"]) {
      color: var(--ds-disabled-text);
      background: var(--ds-bg-subtle);
      border-color: var(--ds-border);
    }
    [data-ds-metric] { font-variant-numeric: tabular-nums; }

    .card {
      max-width: 720px;
      margin: 0 auto;
      background-color: var(--ds-bg-surface);
      border: 1px solid var(--ds-border-subtle);
      border-radius: calc(var(--ds-radius-unit) * 1.5);
      padding: 24px;
    }

    .form-head {
      padding-bottom: 16px;
      margin-bottom: 20px;
      border-bottom: 1px solid var(--ds-border-subtle);
    }
    .form-title { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.015em; }
    .form-desc { margin: 4px 0 0; font-size: 14px; color: var(--ds-text-muted); max-width: 65ch; }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .field-full { grid-column: 1 / -1; }

    .field-label {
      font-size: 14px;
      font-weight: 500;
      color: var(--ds-text-primary);
    }
    .req-mark {
      color: var(--ds-danger);
      margin-left: 2px;
    }

    .ctrl {
      width: 100%;
      min-height: 40px;
      padding: 8px 12px;
      border-radius: var(--ds-radius-unit);
      border: 1px solid var(--ds-border);
      background-color: var(--ds-bg-surface);
      color: var(--ds-text-primary);
      transition: border-color 140ms var(--ds-ease);
    }
    textarea.ctrl {
      min-height: 88px;
      resize: vertical;
    }

    /* 契约红线：错误态仅用边框与文字表达，严禁铺浅红底 */
    .ctrl[aria-invalid="true"] {
      border-color: var(--ds-danger);
      border-width: 1.5px;
      color: var(--ds-danger);
    }

    .hint-msg {
      font-size: 13px;
      color: var(--ds-text-muted);
      min-height: 20px;
    }
    .err-msg {
      display: none;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;
      color: var(--ds-danger);
    }
    .err-msg.visible { display: flex; }

    .save-banner {
      display: none;
      margin-top: 16px;
      padding: 10px 14px;
      border-radius: var(--ds-radius-unit);
      border: 1px solid var(--ds-accent);
      background-color: var(--ds-bg-subtle);
      font-size: 14px;
      font-weight: 500;
      color: var(--ds-text-primary);
    }
    .save-banner.visible { display: block; }

    .form-footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--ds-border-subtle);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 38px;
      padding: 0 16px;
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

    @media (max-width: 640px) {
      .grid-2 { grid-template-columns: 1fr; }
      .card { padding: 16px; }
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
  <main class="card">
    <header class="form-head">
      <h1 class="form-title">告警回调端点配置</h1>
      <p class="form-desc">字段失焦即时校验；允许直接粘贴 Webhook 地址与密钥，失败时自动定位首个出错项。</p>
    </header>

    <form id="cfgForm" novalidate>
      <div class="grid-2">
        <div class="field">
          <label class="field-label" for="ruleName">规则名称<span class="req-mark" aria-hidden="true">*</span></label>
          <input id="ruleName" name="ruleName" class="ctrl" type="text" value="生产超时熔断通知" placeholder="例如：核心网关 P95 超限告警" aria-describedby="ruleNameHint ruleNameErr" />
          <span class="hint-msg" id="ruleNameHint">建议包含服务名与触发阈值（2–40 字）</span>
          <span class="err-msg" id="ruleNameErr" role="alert"></span>
        </div>

        <div class="field">
          <label class="field-label" for="dailyCap">单日推送上限<span class="req-mark" aria-hidden="true">*</span></label>
          <input id="dailyCap" name="dailyCap" class="ctrl" type="number" inputmode="numeric" value="120" placeholder="1–5000" aria-describedby="dailyCapHint dailyCapErr" />
          <span class="hint-msg" id="dailyCapHint" data-ds-metric>整数范围 1–5000 次，防告警风暴</span>
          <span class="err-msg" id="dailyCapErr" role="alert"></span>
        </div>

        <div class="field field-full">
          <label class="field-label" for="webhookUrl">HTTPS 回调地址<span class="req-mark" aria-hidden="true">*</span></label>
          <input id="webhookUrl" name="webhookUrl" class="ctrl" type="url" value="" placeholder="https://hooks.example.com/v1/alerts" aria-describedby="webhookUrlHint webhookUrlErr" />
          <span class="hint-msg" id="webhookUrlHint">必须以 https:// 开头，保存时发送签名校验头</span>
          <span class="err-msg" id="webhookUrlErr" role="alert"></span>
        </div>

        <div class="field field-full">
          <label class="field-label" for="ownerEmail">值班负责人邮箱<span class="req-mark" aria-hidden="true">*</span></label>
          <input id="ownerEmail" name="ownerEmail" class="ctrl" type="email" value="oncall@ops.internal" placeholder="name@company.com" aria-describedby="ownerEmailHint ownerEmailErr" />
          <span class="hint-msg" id="ownerEmailHint">回调连续失败 3 次时通知此邮箱</span>
          <span class="err-msg" id="ownerEmailErr" role="alert"></span>
        </div>
      </div>

      <div class="save-banner" id="saveBanner" role="status">已保存配置并完成字段本地校验。</div>

      <div class="form-footer">
        <button type="button" class="btn" id="btnReset">恢复默认</button>
        <button type="submit" class="btn btn-primary" id="btnSubmit">保存配置</button>
      </div>
    </form>
  </main>

  <script>
    const form = document.getElementById('cfgForm');
    const saveBanner = document.getElementById('saveBanner');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnReset = document.getElementById('btnReset');

    const RULES = {
      ruleName: (v) => {
        const s = v.trim();
        if (s.length < 2) return '请输入至少 2 个字符的规则名称。';
        if (s.length > 40) return '规则名称请控制在 40 个字符以内。';
        return '';
      },
      dailyCap: (v) => {
        if (!v.trim()) return '请填写单日推送次数上限。';
        const n = Number(v);
        if (!Number.isInteger(n) || n < 1 || n > 5000) return '上限必须为 1 至 5000 之间的整数。';
        return '';
      },
      webhookUrl: (v) => {
        const s = v.trim();
        if (!s) return '请填写 HTTPS 回调地址。';
        try {
          const u = new URL(s);
          if (u.protocol !== 'https:') return '回调地址仅支持 https:// 协议以保障签名安全。';
        } catch {
          return 'URL 格式无效，示例：https://hooks.example.com/v1/alerts。';
        }
        return '';
      },
      ownerEmail: (v) => {
        const s = v.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return '请输入有效的负责人邮箱地址。';
        return '';
      }
    };

    const FIELDS = Object.keys(RULES).map((id) => ({
      id,
      input: document.getElementById(id),
      errEl: document.getElementById(`${id}Err`)
    }));

    function validateField(f) {
      const msg = RULES[f.id](f.input.value);
      if (msg) {
        f.input.setAttribute('aria-invalid', 'true');
        f.errEl.textContent = msg;
        f.errEl.classList.add('visible');
        return false;
      }
      f.input.removeAttribute('aria-invalid');
      f.errEl.textContent = '';
      f.errEl.classList.remove('visible');
      return true;
    }

    FIELDS.forEach((f) => {
      f.input.addEventListener('blur', () => validateField(f));
      f.input.addEventListener('input', () => {
        saveBanner.classList.remove('visible');
        if (f.input.getAttribute('aria-invalid') === 'true') validateField(f);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveBanner.classList.remove('visible');
      let firstBad = null;
      for (const f of FIELDS) {
        const ok = validateField(f);
        if (!ok && !firstBad) firstBad = f;
      }
      if (firstBad) {
        firstBad.input.focus();
        return;
      }
      btnSubmit.disabled = true;
      btnSubmit.textContent = '保存中…';
      setTimeout(() => {
        btnSubmit.disabled = false;
        btnSubmit.textContent = '保存配置';
        saveBanner.classList.add('visible');
      }, 220);
    });

    btnReset.addEventListener('click', () => {
      form.reset();
      FIELDS.forEach((f) => {
        f.input.removeAttribute('aria-invalid');
        f.errEl.textContent = '';
        f.errEl.classList.remove('visible');
      });
      saveBanner.classList.remove('visible');
    });
  </script>
</body>
</html>
```
