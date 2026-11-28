// CrocoFile Extension – Background Service Worker (Manifest V3)
// Handles: context menus, side panel behavior, extension install/update lifecycle

// ---------------------------------------------------------------------------
// On install: set up context menus and side-panel defaults
// ---------------------------------------------------------------------------
chrome.runtime.onInstalled.addListener(({ reason }) => {
  // Configure side panel to open only on extension action click (not auto)
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});

  // Build context menus
  chrome.contextMenus.removeAll(() => {
    // Parent menu item — appears on right-click anywhere on a page
    chrome.contextMenus.create({
      id: 'crocofile-root',
      title: 'CrocoFile PDF Tools',
      contexts: ['all']
    });

    chrome.contextMenus.create({
      id: 'crocofile-open-sidepanel',
      parentId: 'crocofile-root',
      title: '📋 Open Tool Panel (Side Panel)',
      contexts: ['all']
    });

    chrome.contextMenus.create({
      id: 'crocofile-separator-1',
      parentId: 'crocofile-root',
      type: 'separator',
      contexts: ['all']
    });

    // Link-specific: open PDF URL in a CrocoFile tool tab
    chrome.contextMenus.create({
      id: 'crocofile-link-compress',
      parentId: 'crocofile-root',
      title: '🗜️ Compress this PDF',
      contexts: ['link'],
      targetUrlPatterns: ['*://*/*.pdf*']
    });

    chrome.contextMenus.create({
      id: 'crocofile-link-to-word',
      parentId: 'crocofile-root',
      title: '📝 Convert PDF to Word',
      contexts: ['link'],
      targetUrlPatterns: ['*://*/*.pdf*']
    });

    // Image-specific actions
    chrome.contextMenus.create({
      id: 'crocofile-img-to-pdf',
      parentId: 'crocofile-root',
      title: '📄 Convert Image to PDF',
      contexts: ['image']
    });

    chrome.contextMenus.create({
      id: 'crocofile-img-compress',
      parentId: 'crocofile-root',
      title: '🗜️ Compress this Image',
      contexts: ['image']
    });
  });
});

// ---------------------------------------------------------------------------
// Context menu click handler
// ---------------------------------------------------------------------------
chrome.contextMenus.onClicked.addListener((info, tab) => {
  const base = chrome.runtime.getURL('');

  switch (info.menuItemId) {
    case 'crocofile-open-sidepanel':
      chrome.sidePanel.open({ tabId: tab.id }).catch(() => {
        // Fallback: open as tab if sidePanel not available
        chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
      });
      break;

    case 'crocofile-link-compress':
      chrome.tabs.create({ url: chrome.runtime.getURL('pdf-compress/index.html') });
      break;

    case 'crocofile-link-to-word':
      chrome.tabs.create({ url: chrome.runtime.getURL('pdf-to-word/index.html') });
      break;

    case 'crocofile-img-to-pdf':
      chrome.tabs.create({ url: chrome.runtime.getURL('image-to-pdf/index.html') });
      break;

    case 'crocofile-img-compress':
      chrome.tabs.create({ url: chrome.runtime.getURL('image-compress/index.html') });
      break;
  }
});

// ---------------------------------------------------------------------------
// Extension toolbar button click:
//   - Single click = toggle side panel
//   - If side panel not supported, open popup (handled by manifest action)
// ---------------------------------------------------------------------------
chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.sidePanel.open({ tabId: tab.id });
  } catch (_) {
    // sidePanel.open not available; popup handles it via manifest default_popup
  }
});
