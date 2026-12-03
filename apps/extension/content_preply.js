/**
 * Veloa Copilot — Preply Passive Read-Only Site Adapter.
 * STRICT SAFETY POLICY:
 *  - NEVER clicks buttons, submits forms, or mutates Preply DOM.
 *  - NEVER sends background network requests to Preply servers.
 *  - Only reads user-selected text or visible message text when explicitly requested.
 */
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "VELOA_READ_PAGE_MESSAGE") {
    return;
  }

  // 1. Prefer exact text highlighted by the tutor
  const selected = window.getSelection()?.toString()?.trim();
  if (selected && selected.length >= 2) {
    sendResponse({ ok: true, source: "selection", text: selected });
    return;
  }

  // 2. Fallback: read-only scan of common visible chat bubble paragraphs
  const candidates = Array.from(
    document.querySelectorAll('[data-qa*="message"], [class*="message"] p, [role="listitem"] p')
  )
    .map((el) => (el.textContent || "").trim())
    .filter((t) => t.length >= 4 && t.length <= 1500);

  if (candidates.length > 0) {
    sendResponse({ ok: true, source: "visible_chat", text: candidates[candidates.length - 1] });
    return;
  }

  sendResponse({
    ok: false,
    error: "متنی انتخاب نشده است؛ متن پیام شاگرد را در صفحه هایلایت کنید یا مستقیم در کادر زیر پیست کنید.",
  });
});
