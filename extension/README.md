# CrocoFile – Browser Extension (Manifest V3)

This directory contains everything needed to package **CrocoFile** as a Chrome / Edge / Brave browser extension.

---

## 📂 Directory Structure

```
extension/
├── manifest.json        Chrome Extension Manifest V3 configuration
├── popup.html           Popup launcher shown on toolbar click (380px)
├── popup.css            Popup styles (dark theme, matching main site)
├── popup.js             Tool grid, search, category filter, navigation
├── background.js        Service worker: context menus, side panel hooks
├── build-extension.js   Node build script → dist/extension/ + zip
└── icons/               PNG icons required for Chrome Web Store
    ├── icon16.png       16×16 (you must supply these)
    ├── icon48.png       48×48
    └── icon128.png      128×128
```

---

## 🚀 How to Load the Extension (Unpacked) for Testing

> **No icon PNGs required for local testing** — Chrome will show a placeholder icon.

1. Run the build script from the project root:
   ```bash
   node extension/build-extension.js
   ```
2. Open **chrome://extensions** in Chrome/Edge/Brave.
3. Toggle **Developer mode** on (top-right switch).
4. Click **Load unpacked** and select the `dist/extension/` folder.
5. The CrocoFile toolbar icon appears. Click it to open the popup.

---

## 🔑 Features

| Feature | How it works |
|---|---|
| **Popup Launcher** | 380px dropdown with live search, category chips, tool cards |
| **Side Panel** | Full tool UI in Chrome's built-in side panel (Chrome 114+) |
| **Open in new tab** | Any tool card opens in a full browser tab |
| **Context menus** | Right-click on any page → CrocoFile PDF Tools submenu |
| **PDF links** | Right-click a `.pdf` link → Compress it / Convert to Word |
| **Image elements** | Right-click an image → Convert to PDF / Compress |

---

## 🏪 Publishing to the Chrome Web Store

1. Add real PNG icons to `extension/icons/`: `icon16.png`, `icon48.png`, `icon128.png`.
2. Run `node extension/build-extension.js`.
3. Zip the **contents** of `dist/extension/` (not the folder itself).
4. Submit the `.zip` at [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## 🔒 Privacy & Manifest V3 Compliance

- **No remote code** — all JS is bundled locally inside the extension (MV3 compliant).
- **No host permissions** — the extension does not read or modify any web page content.
- **No background network calls** — the service worker only manages menus and panel state.
- **100% client-side** — all PDF/image processing runs in the extension tab's browser context, same as the web app.
