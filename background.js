// 8 softer tab group colors in Chrome
const COLORS = ['grey', 'blue', 'cyan', 'pink', 'purple', 'green', 'yellow', 'orange'];

let enabled = true;
let recoloring = false;

// Load saved state
chrome.storage.local.get(['enabled'], (result) => {
  if (result.enabled !== undefined) enabled = result.enabled;
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'getState') {
    sendResponse({ enabled });
  } else if (msg.type === 'toggle') {
    enabled = msg.enabled;
    chrome.storage.local.set({ enabled });
    sendResponse({ enabled });
  } else if (msg.type === 'colorizeAll') {
    colorizeAllTabs();
    sendResponse({ done: true });
  }
  return true;
});

// Recolor all tabs in a window based on their position index
async function colorizeWindow(windowId) {
  if (!enabled || recoloring) return;
  recoloring = true;

  try {
    const tabs = await chrome.tabs.query({ windowId });
    for (let i = 0; i < tabs.length; i++) {
      if (i >= COLORS.length) {
        // Ungroup tabs beyond the 8th
        try { await chrome.tabs.ungroup(tabs[i].id); } catch (e) {}
        continue;
      }
      const color = COLORS[i];
      try {
        const groupId = await chrome.tabs.group({ tabIds: [tabs[i].id] });
        await chrome.tabGroups.update(groupId, { color, collapsed: false, title: '' });
      } catch (e) {
        // Tab may have closed
      }
    }
  } catch (e) {
    console.log('Tab Colorizer:', e.message);
  }

  recoloring = false;
}

// Colorize all tabs across all windows
async function colorizeAllTabs() {
  if (!enabled) return;
  try {
    const windows = await chrome.windows.getAll();
    for (const win of windows) {
      await colorizeWindow(win.id);
    }
  } catch (e) {
    console.log('Tab Colorizer:', e.message);
  }
}

// Auto-colorize on startup/install
chrome.runtime.onStartup.addListener(() => colorizeAllTabs());
chrome.runtime.onInstalled.addListener(() => colorizeAllTabs());

// Re-colorize the window whenever tabs change
chrome.tabs.onCreated.addListener((tab) => {
  setTimeout(() => colorizeWindow(tab.windowId), 300);
});

chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  setTimeout(() => colorizeWindow(removeInfo.windowId), 300);
});

chrome.tabs.onMoved.addListener((tabId, moveInfo) => {
  colorizeWindow(moveInfo.windowId);
});

chrome.tabs.onDetached.addListener((tabId, detachInfo) => {
  setTimeout(() => colorizeWindow(detachInfo.oldWindowId), 300);
});

chrome.tabs.onAttached.addListener((tabId, attachInfo) => {
  setTimeout(() => colorizeWindow(attachInfo.newWindowId), 300);
});
