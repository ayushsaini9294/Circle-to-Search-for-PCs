const puppeteer = require("puppeteer");
const path = require("path");

async function runMetricsTest() {
  const extensionPath = path.resolve(__dirname, "..");
  
  console.log(`Loading extension from: ${extensionPath}`);
  
  // Launch browser with the extension
  const browser = await puppeteer.launch({
    headless: false, // Extensions require headful mode
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
      '--window-size=1280,800'
    ]
  });

  console.log("Browser launched. Gathering metrics...");

  const metrics = [];

  // Intercept background page console logs
  const backgroundTarget = await browser.waitForTarget(t => t.type() === 'service_worker' || t.type() === 'background_page', { timeout: 10000 });

  
  let backgroundWorker = null;
  if (backgroundTarget) {
    backgroundWorker = await backgroundTarget.worker();
    if (backgroundWorker) {
      backgroundWorker.on('console', msg => {
        if (msg.text().includes("[METRICS]")) {
          metrics.push(`[Background] ${msg.text()}`);
        }
      });
    }
  }

  // Open a test page to perform the selection (Google is in host_permissions)
  const page = await browser.newPage();
  await page.goto("https://www.google.com/", { waitUntil: "networkidle2" });
  
  // Listen for content script metrics
  page.on('console', msg => {
    if (msg.text().includes("[METRICS]")) {
      metrics.push(`[Content] ${msg.text()}`);
    }
  });

  // Inject a large image to ensure a realistic payload size
  await page.evaluate(() => {
    const img = document.createElement("img");
    img.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/1200px-Cat03.jpg";
    img.style.position = "absolute";
    img.style.top = "0";
    img.style.left = "0";
    img.style.width = "1000px";
    img.style.height = "1000px";
    document.body.appendChild(img);
  });

  // Wait a moment for rendering
  await new Promise(r => setTimeout(r, 1000));

  // Trigger content.js injection via the background worker
  console.log("Triggering content script injection from background worker...");
  if (backgroundWorker) {
    await backgroundWorker.evaluate(async () => {
      // Find the Google tab we just opened
      const tabs = await chrome.tabs.query({ url: "https://www.google.com/*" });
      if (tabs.length > 0) {
        console.log("[Background] Found target tab, injecting content.js...");
        await chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          files: ["src/content.js"]
        });
        console.log("[Background] Injection complete.");
      } else {
        console.log("[Background] Error: Could not find Google tab.");
      }
    });
  } else {
    console.error("Could not find background worker to inject content script.");
  }
  
  await new Promise(r => setTimeout(r, 1000));

  // Simulate Drag-to-Select
  console.log("Simulating drag-to-select...");
  await page.mouse.move(100, 100);
  await page.mouse.down();
  await page.mouse.move(600, 600, { steps: 10 });
  await page.mouse.up();

  // Wait for the popup UI to render and process the screenshot
  await new Promise(r => setTimeout(r, 1000));

  // Find the search button in the UI and click it
  try {
    // The search button is inside #__vc
    const searchBtn = await page.waitForSelector("#__vc button:last-child", { timeout: 2000 });
    console.log("Triggering Google Lens search...");
    await searchBtn.click();
  } catch (e) {
    console.log("Could not find the search button UI. The crop might have failed or UI changed.", e);
  }

  // Wait for the new tab to open and lens_submit to run
  await new Promise(r => setTimeout(r, 2000));

  // Intercept logs from proxy tabs
  const allPages = await browser.pages();
  for (const p of allPages) {
    if (p.url().includes("lens_submit.html")) {
      p.on('console', msg => {
        if (msg.text().includes("[METRICS]")) {
          metrics.push(`[Proxy] ${msg.text()}`);
        }
      });
    }
  }

  // Final wait to ensure all async processes finish
  await new Promise(r => setTimeout(r, 1000));

  console.log("\n--- AUTOMATED METRICS REPORT ---");
  console.log(metrics.join("\n"));
  console.log("--------------------------------\n");

  console.log("Static Metrics:");
  console.log("[Static] Extension Contexts: 4 (Popup, Background, Content Script, Proxy Page)");
  console.log("[Static] Interaction Reduction: 5+ manual steps -> 1 in-browser interaction (Drag + Click)");

  await browser.close();
}

runMetricsTest().catch(console.error);
