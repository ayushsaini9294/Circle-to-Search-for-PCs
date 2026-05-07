const btn = document.getElementById("btn");
const statusEl = document.getElementById("status");

btn.addEventListener("click", async () => {
  btn.disabled = true;
  setStatus("⏳ Activating…", "active");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) { setStatus("❌ No active tab.", "error"); btn.disabled=false; return; }
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["src/content.js"] });
    setStatus("✅ Draw your selection!", "active");
    setTimeout(() => window.close(), 600);
  } catch (err) {
    setStatus("❌ " + (err.message || "Failed."), "error");
    btn.disabled = false;
  }
});

function setStatus(msg, type="") {
  statusEl.textContent = msg;
  statusEl.className = "status " + type;
}
