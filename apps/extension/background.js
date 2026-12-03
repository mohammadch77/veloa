// Veloa Copilot Service Worker — opens side panel on toolbar icon click.
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((err) => console.error("Veloa sidePanel error:", err));

// Pluggable site detector for multi-agent support (Preply now, Upwork/Freelancer next)
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "DETECT_ACTIVE_AGENT") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = tabs?.[0]?.url || "";
      if (url.includes("preply.com")) {
        sendResponse({ agent: "preply_tutor", label: "Preply (فعال)" });
      } else if (url.includes("upwork.com")) {
        sendResponse({ agent: "upwork_upcoming", label: "Upwork (به‌زودی)" });
      } else {
        sendResponse({ agent: "preply_tutor", label: "حالت عمومی Veloa" });
      }
    });
    return true;
  }
});
