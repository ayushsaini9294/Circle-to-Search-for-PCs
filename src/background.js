// ── Message router ─────────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  if (msg.type === "CAPTURE_SCREEN") {
    const start = performance.now();
    chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: "png" }, (dataUrl) => {
      console.log(`[METRICS] chrome.tabs.captureVisibleTab took: ${(performance.now() - start).toFixed(2)}ms`);
      if (chrome.runtime.lastError) sendResponse({ error: chrome.runtime.lastError.message });
      else sendResponse({ screenshot: dataUrl });
    });
    return true;
  }

  if (msg.type === "SEARCH_LENS") {
    // Save image to storage and open a new tab with our form submitter
    const storageSize = Math.round((msg.image.length * 0.75) / 1024);
    console.log(`[METRICS] Storage transfer size (chrome.storage.local): ~${storageSize} KB`);
    const start = performance.now();
    chrome.storage.local.set({ lensImageToSubmit: msg.image, lensTextToSubmit: msg.text || "" }, () => {
      console.log(`[METRICS] chrome.storage.local.set took: ${(performance.now() - start).toFixed(2)}ms`);
      chrome.tabs.create({ url: chrome.runtime.getURL("src/lens_submit.html") });
      sendResponse({ ok: true });
    });
    return true;
  }
});
