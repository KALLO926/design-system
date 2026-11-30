# LIM DESIGN · EGO Lite 静默生图工作流（Google Flow）

> 适用场景：当本地生图模型限流（HTTP 429）或需要免费 2K 高清主视觉时，通过本机 **EGO Lite（`ego-browser.exe`）** 后台静默调用 **`flow.google.com`**（`Nano Banana 2.1`，`x1` 消耗 **0 点数**，支持 2K 下载），**无需手动打开外部 Chrome**。

---

## 1. 首次一次性导入 Chrome 登录态（已导入过可跳过）

```powershell
# 查看本机 Chrome Profile
ego-browser import list

# 导入默认 Chrome Profile（同步 Google PRO 登录态进 EGO Lite）
ego-browser import --browser chrome --profile Default
```

## 2. 静默巡检登录态与 Flow 点数

> Windows PowerShell 5.1 严禁向 `-e` 传多行脚本或中文；统一用 `await import('file:///...')` 加载 `.mjs` 文件。

```powershell
npm run flow:check
# 等价跨平台写法：
ego-browser nodejs -e "const {pathToFileURL}=await import('node:url'); await import(pathToFileURL('./tools/ego-flow-check.mjs').href)"
```

预期输出：`loggedIn: true` 与当前可用 `Google Flow 点数` 及重置时间。

## 3. Google Flow 静默生图操作要点（给 Agent 执行）

1. **复用已有 TaskSpace**：打开 `https://flow.google.com/`，点击 `新建项目`（或复用已有 `/project/<id>`）。
2. **切回直出模式**：关闭右侧助手栏或点灭底栏 `智能体` 开关。
3. **锁定省额度参数**：点击 `button[aria-label="设置触发器"]`：
   - 媒体类型：`image 图片`
   - 模型：`Nano Banana 2.1`（0 点数）
   - 数量：**务必改为 `x1`**（Flow 默认 `x2`）
   - 比例：按 `DESIGN.md` 主视觉构图选择（如 `3:4` 竖版或 `16:9` 横版）
4. **填词并生成**：向 `div.ProseMirror[aria-label="您希望创作什么？"]` 注入英文视觉提示词（明确纯色背景 hex 便于无缝融合），点击 `button[aria-label="开始生成"]`。
   - **TrustedHTML 防坑**：必须用 EGO Lite 原生 `await page.fill(sel, prompt, { clearFirst: true })` 填词，严禁在 `page.evaluate` 里写 `ed.innerHTML = ''`（会触发 Google `TrustedHTML` CSP 报错）。
5. **高清下载落盘**：生成完成后**务必先点击目标图片进入大图详情页（Lightbox）再拉取或点击下载**（可获 `1200×896` 以上或 `2K 已高清重塑` 原图，严禁直接抓列表页 `512×382` 缩略图并二次裁切导致网页发糊），将成品移入当前项目的 `assets/` 目录。
6. **多视角主体一致性铁律**：同一产品生成第 2、3 张视角图时，提示词必须逐条写死**主体几何不变量 + 负约束**（例如“独立纯圆柱、严禁方形底座、直竖纹滚花、2 点钟圆按柱”），出图后逐张肉眼核对形态一致再入网页。

## 4. 边界与安全规则
- 若 Google 弹出二次登录验证或 reCAPTCHA 人机校验，**立即停止并提示用户在可见窗口手动完成**，禁止绕过验证。
- 每次生图前先向用户确认提示词与目标入口；单张调试优先 `x1`，避免浪费每日免费额度。
