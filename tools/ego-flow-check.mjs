// LIM DESIGN — EGO Lite Silent Google Flow Health & Quota Check
// Run via PowerShell:
//   npm run flow:check
//   (or: ego-browser nodejs -e "const {pathToFileURL}=await import('node:url'); await import(pathToFileURL('./tools/ego-flow-check.mjs').href)")

if (typeof globalThis.taskSpace !== "function") {
  console.error(
    [
      "[ego-flow-check] 必须在 EGO Lite 运行时中执行，不可直接用普通 node 运行。",
      "请改用: npm run flow:check",
      '或直接执行: ego-browser nodejs -e "const {pathToFileURL}=await import(\'node:url\'); await import(pathToFileURL(\'./tools/ego-flow-check.mjs\').href)"',
      "完整静默生图步骤见: tools/ego-flow-workflow.md",
    ].join("\n")
  );
  process.exit(1);
}

const task = await taskSpace("lim-design-flow-check");
const page = task.page("p1");
await page.goto("https://flow.google.com/");
await new Promise((r) => setTimeout(r, 3500));

const info = await page.evaluate(() => {
  const accountBtn = document.querySelector(
    '[aria-label="账号详情"], [aria-label*="Account"], [aria-label*="account"]'
  );
  return {
    url: location.href,
    title: document.title,
    loggedIn: Boolean(accountBtn),
    accountAria: accountBtn ? accountBtn.getAttribute("aria-label") : null,
  };
});

let quotaText = "";
if (info.loggedIn) {
  try {
    await page.click(
      '[aria-label="账号详情"], [aria-label*="Account"], [aria-label*="account"]',
      { label: "Open Google Flow quota dialog" }
    );
    await new Promise((r) => setTimeout(r, 1500));
    quotaText = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      return dlg ? dlg.innerText : "";
    });
  } catch (err) {
    quotaText = "ERR: " + String(err);
  }
}

console.log(JSON.stringify({ taskSpaceId: task.spaceId, ...info, quotaText }, null, 2));
