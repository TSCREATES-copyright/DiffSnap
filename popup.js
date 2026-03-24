(function () {
  const storage = {
    get: (key) => new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(key, resolve);
      } else {
        const val = localStorage.getItem(key);
        resolve(val ? { [key]: JSON.parse(val) } : {});
      }
    }),
    set: (data) => new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set(data, resolve);
      } else {
        Object.keys(data).forEach((k) => localStorage.setItem(k, JSON.stringify(data[k])));
        resolve();
      }
    })
  };

  window.DiffSnapStorage = storage;

  const state = {
    viewMode: "side",
    result: null,
    history: [],
    filteredHistory: [],
    lastComparison: null,
    isPro: false,
    planLabel: "Free"
  };

  const el = {};

  function qs(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return (value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatDate(dateIso) {
    const date = new Date(dateIso);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
  }

  function togglePanel(panel) {
    [el.historyPanel, el.exportPanel, el.settingsPanel].forEach((node) => {
      if (node === panel) {
        node.classList.toggle("open");
      } else {
        node.classList.remove("open");
      }
    });
    if (panel === el.exportPanel && panel.classList.contains("open")) {
      renderExportPreview();
    }
  }

  function closePanels() {
    el.historyPanel.classList.remove("open");
    el.exportPanel.classList.remove("open");
    el.settingsPanel.classList.remove("open");
  }

  function applyTheme(theme) {
    document.body.setAttribute("data-theme", theme);
  }

  async function loadTheme() {
    const themeData = await storage.get("diffsnap_theme");
    const savedTheme = themeData.diffsnap_theme;
    applyTheme(savedTheme || "dark");
  }

  async function toggleTheme() {
    const current = document.body.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    await storage.set({ diffsnap_theme: next });
  }

  function setMeta(metaElement, info, loading) {
    if (loading) {
      metaElement.innerHTML = '<span class="spin"></span> Parsing file...';
      return;
    }
    if (!info) {
      metaElement.textContent = "No file loaded";
      return;
    }
    metaElement.innerHTML = `${escapeHtml(info.fileName)} • ${escapeHtml(info.fileSize)} • <span class="content-type-badge">${escapeHtml(info.contentType)}</span>`;
  }

  async function handleUpload(fileInput, textArea, metaLabel) {
    const file = fileInput.files && fileInput.files[0];
    if (!file) {
      return;
    }

    try {
      setMeta(metaLabel, null, true);
      const parsed = await window.FileParser.parseFile(file);
      textArea.value = parsed.text;
      setMeta(metaLabel, parsed, false);
    } catch (error) {
      setMeta(metaLabel, null, false);
      metaLabel.textContent = `Error: ${error.message}`;
    } finally {
      fileInput.value = "";
    }
  }

  function buildInlineDiff(change, side) {
    if (!change.wordOps || !change.wordOps.length) {
      return escapeHtml(side === "left" ? change.oldContent : change.newContent);
    }

    const pieces = [];
    for (const op of change.wordOps) {
      if (op.type === "equal") {
        pieces.push(escapeHtml(op.value));
      } else if (op.type === "delete" && side === "left") {
        pieces.push(`<span class="word-removed">${escapeHtml(op.value)}</span>`);
      } else if (op.type === "insert" && side === "right") {
        pieces.push(`<span class="word-added">${escapeHtml(op.value)}</span>`);
      }
    }

    return pieces.join("");
  }

  function renderSideBySide(result) {
    return result.changes
      .map((change) => {
        if (change.type === "added") {
          return `
            <div class="diff-grid">
              <div class="diff-row">
                <div class="diff-row-head"><span>Line ${change.lineNumber}</span><span>${escapeHtml(change.label)}</span></div>
                <div class="diff-line"></div>
              </div>
              <div class="diff-row line-added">
                <div class="diff-row-head"><span>Line ${change.lineNumber}</span><span>Added</span></div>
                <div class="diff-line">${escapeHtml(change.newContent)}</div>
              </div>
            </div>
          `;
        }
        if (change.type === "removed") {
          return `
            <div class="diff-grid">
              <div class="diff-row line-removed">
                <div class="diff-row-head"><span>Line ${change.lineNumber}</span><span>Removed</span></div>
                <div class="diff-line">${escapeHtml(change.oldContent)}</div>
              </div>
              <div class="diff-row">
                <div class="diff-row-head"><span>Line ${change.lineNumber}</span><span>${escapeHtml(change.label)}</span></div>
                <div class="diff-line"></div>
              </div>
            </div>
          `;
        }
        return `
          <div class="diff-grid">
            <div class="diff-row line-modified">
              <div class="diff-row-head"><span>Line ${change.lineNumber}</span><span>${escapeHtml(change.label)}</span></div>
              <div class="diff-line">${buildInlineDiff(change, "left")}</div>
            </div>
            <div class="diff-row line-modified">
              <div class="diff-row-head"><span>Line ${change.lineNumber}</span><span>Updated</span></div>
              <div class="diff-line">${buildInlineDiff(change, "right")}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderUnified(result) {
    return result.changes
      .map((change) => {
        const lineClass = change.type === "added" ? "line-added" : (change.type === "removed" ? "line-removed" : "line-modified");
        const content = change.type === "modified"
          ? `<div class="diff-line">- ${buildInlineDiff(change, "left")}</div><div class="diff-line">+ ${buildInlineDiff(change, "right")}</div>`
          : `<div class="diff-line">${escapeHtml(change.newContent || change.oldContent)}</div>`;

        return `
          <div class="diff-row ${lineClass}">
            <div class="diff-row-head">
              <span>Line ${change.lineNumber}</span>
              <span>${escapeHtml(change.label)}</span>
            </div>
            ${content}
          </div>
        `;
      })
      .join("");
  }

  function renderResult(result) {
    el.results.classList.remove("hidden");
    el.summaryBar.textContent = result.summary;
    el.typeBadge.textContent = `Type: ${result.contentType}`;

    if (state.viewMode === "side") {
      el.diffOutput.innerHTML = renderSideBySide(result) || "<p class='muted'>No differences found.</p>";
    } else {
      el.diffOutput.innerHTML = renderUnified(result) || "<p class='muted'>No differences found.</p>";
    }
  }

  async function compareNow() {
    const textA = el.textA.value;
    const textB = el.textB.value;

    const result = window.DiffEngine.compareTexts(textA, textB);
    state.result = result;
    state.lastComparison = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      title: (textA || "Untitled").slice(0, 40),
      contentType: result.contentType,
      textA,
      textB,
      result
    };

    renderResult(result);
    await window.HistoryManager.saveComparison(state.lastComparison);
    await loadHistory();
  }

  async function refreshLicenseState() {
    const status = await window.LicenseManager.checkLicense();
    state.isPro = status.isPro;
    state.planLabel = status.plan;
    el.planBadge.textContent = status.plan;
    el.exportLock.classList.toggle("hidden", status.isPro);
    el.licenseStatus.textContent = status.devMode
      ? "DEV_MODE is enabled. Pro features are unlocked for testing."
      : (status.isPro ? "Pro is active." : "Free plan active.");
  }

  async function activateLicense() {
    const key = el.licenseInput.value;
    const result = await window.LicenseManager.activateLicense(key);
    el.licenseStatus.textContent = result.message;
    await refreshLicenseState();
  }

  function historyItemTemplate(item, locked) {
    const stats = item.result
      ? `+${item.result.additions} / -${item.result.removals} / ~${item.result.modifications}`
      : "No stats";

    return `
      <article class="history-item ${locked ? "history-locked" : ""}" data-id="${item.id}">
        <h3>${escapeHtml(item.title)}</h3>
        <div class="history-meta">${escapeHtml(formatDate(item.date))} • ${escapeHtml(stats)}</div>
        <div class="history-actions">
          <button class="ghost-btn load-history" type="button" data-id="${item.id}">Load</button>
          <button class="ghost-btn delete-history" type="button" data-id="${item.id}">Delete</button>
        </div>
        ${locked ? `<div class="history-lock-overlay"><a href="https://gumroad.com/l/diffsnap" target="_blank" rel="noopener">Upgrade to unlock</a></div>` : ""}
      </article>
    `;
  }

  function renderHistoryList(list) {
    if (!list.length) {
      el.historyList.innerHTML = "";
      el.historyEmpty.classList.remove("hidden");
      return;
    }

    el.historyEmpty.classList.add("hidden");
    el.historyList.innerHTML = list
      .map((item, idx) => historyItemTemplate(item, !state.isPro && idx >= 3))
      .join("");
  }

  async function loadHistory() {
    state.history = await window.HistoryManager.getHistory();
    state.filteredHistory = state.history.slice();
    renderHistoryList(state.filteredHistory);
  }

  async function onHistoryAction(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    if (!target.classList.contains("load-history") && !target.classList.contains("delete-history")) {
      return;
    }

    const id = target.getAttribute("data-id");
    if (!id) {
      return;
    }

    const absoluteIndex = state.history.findIndex((item) => item.id === id);
    const locked = !state.isPro && absoluteIndex >= 3;
    if (locked) {
      return;
    }

    if (target.classList.contains("delete-history")) {
      await window.HistoryManager.deleteComparison(id);
      await loadHistory();
      return;
    }

    const comparison = await window.HistoryManager.loadComparison(id);
    if (!comparison) {
      return;
    }

    el.textA.value = comparison.textA || "";
    el.textB.value = comparison.textB || "";
    setMeta(el.metaA, null, false);
    setMeta(el.metaB, null, false);

    state.result = comparison.result;
    state.lastComparison = comparison;

    if (state.result) {
      renderResult(state.result);
    }

    closePanels();
  }

  function onHistorySearch() {
    const term = el.historySearch.value.trim().toLowerCase();
    if (!term) {
      state.filteredHistory = state.history.slice();
      renderHistoryList(state.filteredHistory);
      return;
    }

    state.filteredHistory = state.history.filter((item) => {
      return (item.title || "").toLowerCase().includes(term) || `${item.textA || ""}\n${item.textB || ""}`.toLowerCase().includes(term);
    });
    renderHistoryList(state.filteredHistory);
  }

  function renderExportPreview() {
    if (!state.result) {
      el.exportPreview.innerHTML = "<p class='muted'>Run a comparison to preview export.</p>";
      return;
    }

    const lines = state.result.changes.map((change) => {
      const cls = change.type === "added" ? "line-added" : (change.type === "removed" ? "line-removed" : "line-modified");
      const text = change.type === "removed" ? change.oldContent : change.newContent || `${change.oldContent} -> ${change.newContent}`;
      return `<div class="export-line ${cls}">${change.lineNumber}. ${escapeHtml(text || "")}</div>`;
    }).join("");

    el.exportPreview.innerHTML = `
      <h3>Comparison Report</h3>
      <p>${escapeHtml(new Date().toLocaleString())}</p>
      <p>${escapeHtml(state.result.summary)}</p>
      <p>Content type: <strong>${escapeHtml(state.result.contentType)}</strong></p>
      <hr>
      ${lines || "<p class='muted'>No changes to export.</p>"}
    `;
  }

  async function downloadPdf() {
    try {
      if (!state.lastComparison) {
        throw new Error("Run a comparison first.");
      }
      await window.ExportManager.downloadReport(state.lastComparison);
    } catch (error) {
      el.licenseStatus.textContent = error.message;
    }
  }

  function bindElements() {
    el.historyBtn = qs("historyBtn");
    el.exportBtn = qs("exportBtn");
    el.settingsBtn = qs("settingsBtn");
    el.closeHistoryBtn = qs("closeHistoryBtn");
    el.closeExportBtn = qs("closeExportBtn");
    el.closeSettingsBtn = qs("closeSettingsBtn");

    el.historyPanel = qs("historyPanel");
    el.exportPanel = qs("exportPanel");
    el.settingsPanel = qs("settingsPanel");

    el.textA = qs("textA");
    el.textB = qs("textB");
    el.metaA = qs("metaA");
    el.metaB = qs("metaB");

    el.uploadABtn = qs("uploadABtn");
    el.uploadBBtn = qs("uploadBBtn");
    el.fileA = qs("fileA");
    el.fileB = qs("fileB");

    el.compareBtn = qs("compareBtn");
    el.results = qs("results");
    el.summaryBar = qs("summaryBar");
    el.typeBadge = qs("typeBadge");
    el.diffOutput = qs("diffOutput");

    el.sideViewBtn = qs("sideViewBtn");
    el.unifiedViewBtn = qs("unifiedViewBtn");

    el.historySearch = qs("historySearch");
    el.historyList = qs("historyList");
    el.historyEmpty = qs("historyEmpty");

    el.exportPreview = qs("exportPreview");
    el.downloadPdfBtn = qs("downloadPdfBtn");
    el.exportLock = qs("exportLock");

    el.themeToggle = qs("themeToggle");
    el.licenseInput = qs("licenseInput");
    el.activateBtn = qs("activateBtn");
    el.licenseStatus = qs("licenseStatus");
    el.planBadge = qs("planBadge");
  }

  function bindEvents() {
    el.historyBtn.addEventListener("click", () => togglePanel(el.historyPanel));
    el.exportBtn.addEventListener("click", () => togglePanel(el.exportPanel));
    el.settingsBtn.addEventListener("click", () => togglePanel(el.settingsPanel));

    el.closeHistoryBtn.addEventListener("click", closePanels);
    el.closeExportBtn.addEventListener("click", closePanels);
    el.closeSettingsBtn.addEventListener("click", closePanels);

    el.uploadABtn.addEventListener("click", () => el.fileA.click());
    el.uploadBBtn.addEventListener("click", () => el.fileB.click());

    el.fileA.addEventListener("change", () => handleUpload(el.fileA, el.textA, el.metaA));
    el.fileB.addEventListener("change", () => handleUpload(el.fileB, el.textB, el.metaB));

    el.compareBtn.addEventListener("click", compareNow);

    el.sideViewBtn.addEventListener("click", () => {
      state.viewMode = "side";
      el.sideViewBtn.classList.add("active");
      el.unifiedViewBtn.classList.remove("active");
      if (state.result) {
        renderResult(state.result);
      }
    });

    el.unifiedViewBtn.addEventListener("click", () => {
      state.viewMode = "unified";
      el.sideViewBtn.classList.remove("active");
      el.unifiedViewBtn.classList.add("active");
      if (state.result) {
        renderResult(state.result);
      }
    });

    el.historySearch.addEventListener("input", onHistorySearch);
    el.historyList.addEventListener("click", onHistoryAction);

    el.downloadPdfBtn.addEventListener("click", downloadPdf);

    el.themeToggle.addEventListener("click", toggleTheme);
    el.activateBtn.addEventListener("click", activateLicense);
  }

  async function init() {
    bindElements();
    bindEvents();
    await loadTheme();
    await refreshLicenseState();
    await loadHistory();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
