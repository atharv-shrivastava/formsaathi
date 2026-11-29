import { getExtensionSession } from "../lib/account";

export default defineBackground(() => {
  const openSidePanel = () => {
    if (chrome.sidePanel?.setPanelBehavior) {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {
        // Some Chromium builds do not implement this API.
      });
    }
  };

  chrome.runtime.onInstalled.addListener(openSidePanel);
  openSidePanel();

  chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
    const request = message as { type?: string; userEmail?: string } | null;
    if (request?.type !== "FS_GET_CONNECTION_STATUS") return false;

    const allowedOrigins = new Set([
      "https://formsaathi-web.vercel.app",
      "http://localhost:5173",
      "http://127.0.0.1:5173"
    ]);
    let senderOrigin = "";
    try {
      senderOrigin = sender.url ? new URL(sender.url).origin : "";
    } catch {
      senderOrigin = "";
    }

    // Only the FormSaathi web app may ask for this minimal connection status.
    if (!allowedOrigins.has(senderOrigin)) {
      sendResponse({ connected: false, accountMatches: false });
      return false;
    }

    void getExtensionSession()
      .then((session) => {
        const requestedEmail = String(request.userEmail || "").trim().toLowerCase();
        const extensionEmail = String(session?.user?.email || "").trim().toLowerCase();
        sendResponse({
          connected: Boolean(session),
          accountMatches: Boolean(session && requestedEmail && extensionEmail && requestedEmail === extensionEmail)
        });
      })
      .catch(() => sendResponse({ connected: false, accountMatches: false }));

    return true;
  });
});