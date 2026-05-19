iconst { chromium } = require("playwright");
const fs = require("fs/promises");

const url = "http://mitsims.in/";

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const consoleMessages = [];
  const failedRequests = [];

  page.on("console", (message) => {
    consoleMessages.push({
      type: message.type(),
      text: message.text(),
    });
  });

  page.on("requestfailed", (request) => {
    failedRequests.push({
      url: request.url(),
      failure: request.failure()?.errorText || "unknown",
    });
  });

  const response = await page.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });

  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  await page.screenshot({ path: "mitsims-home.png", fullPage: true });

  const report = await page.evaluate(() => {
    const text = (element) => element?.innerText?.trim() || "";

    return {
      title: document.title,
      url: location.href,
      heading: text(document.querySelector("h1")),
      forms: [...document.forms].map((form) => ({
        action: form.action,
        method: form.method,
        inputs: [...form.querySelectorAll("input, select, textarea, button")].map((field) => ({
          tag: field.tagName.toLowerCase(),
          type: field.getAttribute("type") || "",
          name: field.getAttribute("name") || "",
          id: field.id || "",
          placeholder: field.getAttribute("placeholder") || "",
          text: text(field),
        })),
      })),
      links: [...document.querySelectorAll("a")]
        .slice(0, 25)
        .map((link) => ({
          text: text(link),
          href: link.href,
        })),
    };
  });

  await fs.writeFile(
    "mitsims-report.json",
    JSON.stringify(
      {
        status: response?.status() || null,
        statusText: response?.statusText() || "",
        ...report,
        consoleMessages,
        failedRequests,
      },
      null,
      2,
    ),
  );

  await browser.close();
})();
