// YouTube Music Crossfade Extension - Service Worker

// Initialize default settings on first install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['crossfadeDuration', 'enabled'], (result) => {
    if (!result.crossfadeDuration) {
      chrome.storage.sync.set({
        crossfadeDuration: 5,
        enabled: true
      });
      console.log('[YT Crossfade] Settings initialized');
    }
  });
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSettings') {
    chrome.storage.sync.set({
      crossfadeDuration: request.duration,
      enabled: request.enabled
    }, () => {
      sendResponse({ success: true });
    });
  }
});
