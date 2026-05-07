// ── Message router ─────────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  if (msg.type === "CAPTURE_SCREEN") {
    chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: "png" }, (dataUrl) => {
      if (chrome.runtime.lastError) sendResponse({ error: chrome.runtime.lastError.message });
      else sendResponse({ screenshot: dataUrl });
    });
    return true;
  }

  if (msg.type === "SEARCH_LENS") {
    // Save image to storage and open a new tab with our form submitter
    chrome.storage.local.set({ lensImageToSubmit: msg.image, lensTextToSubmit: msg.text || "" }, () => {
      chrome.tabs.create({ url: chrome.runtime.getURL("src/lens_submit.html") });
      sendResponse({ ok: true });
    });
    return true;
  }
});
