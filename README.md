
# 🟣 DiffSnap — Instant Document Comparison Chrome Extension

> **See exactly what changed between any two documents — word by word, in seconds.**

---

## 📌 What Is DiffSnap?

DiffSnap is a Chrome extension that instantly compares two versions of any text, document, contract, or code file and highlights every single change at the word level. No more manually scanning two documents side by side. No expensive software. No files leaving your computer.

Paste two versions → hit Compare → see every change highlighted instantly.

---

## ✨ Features

### Free
- ✅ Unlimited text comparisons
- ✅ Word-level and line-level change highlighting
- ✅ Side by Side and Unified view modes
- ✅ Smart content type detection — Code / Legal / Data / Prose
- ✅ Auto-labeled changes — Word modified, Section added, Value updated
- ✅ Last 3 comparisons saved to history
- ✅ Dark and light theme

### Pro — $9 Lifetime
- ✅ Everything in Free
- ✅ File upload support — PDF, Word (.docx), TXT, and code files
- ✅ Unlimited comparison history saved privately on your device
- ✅ One-click PDF export — clean branded comparison report
- ✅ Full content type intelligence
- ✅ One license key, activates instantly, works forever

---

## 🚀 Installation

### Load Unpacked — Developer Mode

1. Download and unzip `diffsnap-pro.zip`
2. Open Chrome and navigate to `chrome://extensions`
3. Toggle **Developer Mode** ON in the top right corner
4. Click **Load Unpacked**
5. Select the unzipped `DiffSnap` folder
6. The DiffSnap icon will appear in your Chrome toolbar
7. Click it to open the app

---

## 🔑 Activating Pro

1. Purchase a lifetime license at [https://tinyurl.com/DiffSnap-Pro] for **$9 once**
2. You will receive a license key by email in the format `DIFF-XXXX-XXXX-XXXX`
3. Open DiffSnap → click the ⚙️ Settings icon
4. Paste your key into the License Key field
5. Click **Activate**
6. Your plan status will update to **Pro** instantly

---

## 🧠 How The Diff Engine Works

DiffSnap uses a custom rule-based diff engine built entirely in JavaScript with zero external API calls. It runs 100% locally on your machine.

**Step 1 — Tokenize**
Both texts are split into lines, then sentences, then individual words while preserving punctuation and whitespace for accurate rendering.

**Step 2 — Detect Content Type**
The engine automatically classifies the content before comparing:
- Contains `{ } ; function const let var` → **Code**
- Contains `whereas herein party agreement clause` → **Legal**
- Contains structured rows of numbers → **Data**
- Everything else → **Prose**

**Step 3 — Compare**
A pure JavaScript implementation of the Myers diff algorithm performs line-by-line comparison first, then a secondary word-level diff on any modified lines.

**Step 4 — Auto Label**

| Change | Label |
|--------|-------|
| Entire line added | Line added |
| Entire line removed | Line removed |
| 1–3 words changed | Word modified |
| Number changed | Value updated: old → new |
| New sentence added | Sentence added |
| 4+ words changed | Section modified |
| Code function changed | Function modified |

**Step 5 — Output**
A structured result object is returned containing additions, removals, modifications, all change details, and a plain English summary.

---

## 📁 File Structure
```
DiffSnap/
├── manifest.json          — Chrome Extension MV3 config
├── popup.html             — Main app UI
├── popup.js               — UI logic and event handling
├── background.js          — Opens app as full Chrome tab on icon click
├── diff-engine.js         — Custom rule-based Myers diff engine
├── file-parser.js         — PDF, DOCX, TXT file text extraction
├── history-manager.js     — Chrome storage CRUD for comparison history
├── export-manager.js      — jsPDF branded report generation
├── license-manager.js     — Offline license key validation
├── styles.css             — UI styles and theme variables
├── diffsnap-favicon.png   — Browser tab favicon
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Platform | Chrome Extension Manifest V3 |
| Language | Pure JavaScript — no build tools, no TypeScript |
| Storage | Chrome Storage Local API |
| PDF Parsing | PDF.js via CDN |
| DOCX Parsing | Mammoth.js via CDN |
| PDF Export | jsPDF via CDN |
| Backend | None — fully client side |
| Server Cost | $0/month |

---

## 🔒 Privacy

DiffSnap takes privacy seriously — especially for users comparing sensitive documents like contracts, legal filings, and code.

- **Nothing leaves your computer.** All comparison logic runs locally in your browser
- **No accounts required.** Free tier requires zero sign up
- **No telemetry.** DiffSnap does not track usage, keystrokes, or document content
- **No cloud storage.** Your comparison history is stored in Chrome's local storage only
- **License validation is offline.** Keys are validated locally — no server ping required

---

## 📄 PDF Export Report

Pro users can export any comparison as a clean branded PDF report containing:

- DiffSnap header
- Report title and generation timestamp
- Detected content type
- Summary statistics — additions / removals / modifications
- Full diff with color coded change blocks and line numbers
- DiffSnap footer

Ideal for sharing comparison results with clients, colleagues, or legal teams.

---

## 🗂️ Comparison History

Every comparison you run is automatically saved to your local history with:

- Auto-generated title from the first line of Version 1
- Date and time of comparison
- Summary stats
- Full text of both versions for reloading

Free users can access the 3 most recent comparisons. Pro users get unlimited history with full search.

---

## 💰 Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free | $0 | Text comparison, 3 history items, both view modes |
| Pro Lifetime | $9 once | Everything — file upload, unlimited history, PDF export |

Purchase at: [https://tinyurl.com/DiffSnap-Pro]

---

## 🗺️ Roadmap

- [ ] Chrome Web Store public listing
- [ ] Bundled offline library support — no CDN dependency
- [ ] Automated license key delivery
- [ ] Side-by-side scroll sync
- [ ] Batch multi-file comparison
- [ ] VS Code extension port
- [ ] Windows desktop app

---

## 📬 Support

For questions, issues, or feature requests contact: **[copyrighttscreates@gmail.com]**

For license key issues include your Gumroad order number.

---

## 📜 License

DiffSnap Pro is proprietary software. Purchase of a license grants the buyer a personal, non-transferable right to use the software. Redistribution, resale, or sharing of license keys is prohibited.

---

[https://github.com/digitalguidance0-star]


=======
# 🟣 DiffSnap — Instant Document Comparison Chrome Extension

> **See exactly what changed between any two documents — word by word, in seconds.**

---

## 📌 What Is DiffSnap?

DiffSnap is a Chrome extension that instantly compares two versions of any text, document, contract, or code file and highlights every single change at the word level. No more manually scanning two documents side by side. No expensive software. No files leaving your computer.

Paste two versions → hit Compare → see every change highlighted instantly.

---

## ✨ Features

### Free
- ✅ Unlimited text comparisons
- ✅ Word-level and line-level change highlighting
- ✅ Side by Side and Unified view modes
- ✅ Smart content type detection — Code / Legal / Data / Prose
- ✅ Auto-labeled changes — Word modified, Section added, Value updated
- ✅ Last 3 comparisons saved to history
- ✅ Dark and light theme

### Pro — $9 Lifetime
- ✅ Everything in Free
- ✅ File upload support — PDF, Word (.docx), TXT, and code files
- ✅ Unlimited comparison history saved privately on your device
- ✅ One-click PDF export — clean branded comparison report
- ✅ Full content type intelligence
- ✅ One license key, activates instantly, works forever

---

## 🚀 Installation

### Load Unpacked — Developer Mode

1. Download and unzip `diffsnap-pro.zip`
2. Open Chrome and navigate to `chrome://extensions`
3. Toggle **Developer Mode** ON in the top right corner
4. Click **Load Unpacked**
5. Select the unzipped `DiffSnap` folder
6. The DiffSnap icon will appear in your Chrome toolbar
7. Click it to open the app

---

## 🔑 Activating Pro

1. Purchase a lifetime license at [https://tinyurl.com/DiffSnap-Pro] for **$9 once**
2. You will receive a license key by email in the format `DIFF-XXXX-XXXX-XXXX`
3. Open DiffSnap → click the ⚙️ Settings icon
4. Paste your key into the License Key field
5. Click **Activate**
6. Your plan status will update to **Pro** instantly

---

## 🧠 How The Diff Engine Works

DiffSnap uses a custom rule-based diff engine built entirely in JavaScript with zero external API calls. It runs 100% locally on your machine.

**Step 1 — Tokenize**
Both texts are split into lines, then sentences, then individual words while preserving punctuation and whitespace for accurate rendering.

**Step 2 — Detect Content Type**
The engine automatically classifies the content before comparing:
- Contains `{ } ; function const let var` → **Code**
- Contains `whereas herein party agreement clause` → **Legal**
- Contains structured rows of numbers → **Data**
- Everything else → **Prose**

**Step 3 — Compare**
A pure JavaScript implementation of the Myers diff algorithm performs line-by-line comparison first, then a secondary word-level diff on any modified lines.

**Step 4 — Auto Label**

| Change | Label |
|--------|-------|
| Entire line added | Line added |
| Entire line removed | Line removed |
| 1–3 words changed | Word modified |
| Number changed | Value updated: old → new |
| New sentence added | Sentence added |
| 4+ words changed | Section modified |
| Code function changed | Function modified |

**Step 5 — Output**
A structured result object is returned containing additions, removals, modifications, all change details, and a plain English summary.

---

## 📁 File Structure
```
DiffSnap/
├── manifest.json          — Chrome Extension MV3 config
├── popup.html             — Main app UI
├── popup.js               — UI logic and event handling
├── background.js          — Opens app as full Chrome tab on icon click
├── diff-engine.js         — Custom rule-based Myers diff engine
├── file-parser.js         — PDF, DOCX, TXT file text extraction
├── history-manager.js     — Chrome storage CRUD for comparison history
├── export-manager.js      — jsPDF branded report generation
├── license-manager.js     — Offline license key validation
├── styles.css             — UI styles and theme variables
├── diffsnap-favicon.png   — Browser tab favicon
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Platform | Chrome Extension Manifest V3 |
| Language | Pure JavaScript — no build tools, no TypeScript |
| Storage | Chrome Storage Local API |
| PDF Parsing | PDF.js via CDN |
| DOCX Parsing | Mammoth.js via CDN |
| PDF Export | jsPDF via CDN |
| Backend | None — fully client side |
| Server Cost | $0/month |

---

## 🔒 Privacy

DiffSnap takes privacy seriously — especially for users comparing sensitive documents like contracts, legal filings, and code.

- **Nothing leaves your computer.** All comparison logic runs locally in your browser
- **No accounts required.** Free tier requires zero sign up
- **No telemetry.** DiffSnap does not track usage, keystrokes, or document content
- **No cloud storage.** Your comparison history is stored in Chrome's local storage only
- **License validation is offline.** Keys are validated locally — no server ping required

---

## 📄 PDF Export Report

Pro users can export any comparison as a clean branded PDF report containing:

- DiffSnap header
- Report title and generation timestamp
- Detected content type
- Summary statistics — additions / removals / modifications
- Full diff with color coded change blocks and line numbers
- DiffSnap footer

Ideal for sharing comparison results with clients, colleagues, or legal teams.

---

## 🗂️ Comparison History

Every comparison you run is automatically saved to your local history with:

- Auto-generated title from the first line of Version 1
- Date and time of comparison
- Summary stats
- Full text of both versions for reloading

Free users can access the 3 most recent comparisons. Pro users get unlimited history with full search.

---

## 💰 Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free | $0 | Text comparison, 3 history items, both view modes |
| Pro Lifetime | $9 once | Everything — file upload, unlimited history, PDF export |

Purchase at: [https://tinyurl.com/DiffSnap-Pro]

---

## 🗺️ Roadmap

- [ ] Chrome Web Store public listing
- [ ] Bundled offline library support — no CDN dependency
- [ ] Automated license key delivery
- [ ] Side-by-side scroll sync
- [ ] Batch multi-file comparison
- [ ] VS Code extension port
- [ ] Windows desktop app

---

## 📬 Support

For questions, issues, or feature requests contact: **[copyrighttscreates@gmail.com]**

For license key issues include your Gumroad order number.

---

## 📜 License

DiffSnap Pro is proprietary software. Purchase of a license grants the buyer a personal, non-transferable right to use the software. Redistribution, resale, or sharing of license keys is prohibited.

---

[https://github.com/digitalguidance0-star]


>>>>>>> 4c000dc (Local project files)
*Built by ®TSCREATES with 🟣 by DiffSnap — because nobody should waste an hour finding a single changed word.*