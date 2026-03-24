(function () {
  const HISTORY_KEY = "diffsnap_history";
  const storage = (window.DiffSnapStorage || {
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
  });

  function storageGet(key) {
    return storage.get(key).then((result) => result[key] || []);
  }

  function storageSet(payload) {
    return storage.set(payload);
  }

  class HistoryManager {
    static async saveComparison(comparison) {
      const history = await storageGet(HISTORY_KEY);
      const normalized = {
        id: comparison.id || crypto.randomUUID(),
        date: comparison.date || new Date().toISOString(),
        title: (comparison.title || (comparison.textA || "Untitled").slice(0, 40)).trim() || "Untitled",
        contentType: comparison.contentType || "prose",
        textA: comparison.textA || "",
        textB: comparison.textB || "",
        result: comparison.result || null
      };

      const next = [normalized, ...history.filter((item) => item.id !== normalized.id)].slice(0, 50);
      await storageSet({ [HISTORY_KEY]: next });
      return normalized;
    }

    static async getHistory() {
      const history = await storageGet(HISTORY_KEY);
      return history
        .slice()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    static async deleteComparison(id) {
      const history = await storageGet(HISTORY_KEY);
      const next = history.filter((item) => item.id !== id);
      await storageSet({ [HISTORY_KEY]: next });
      return next;
    }

    static async loadComparison(id) {
      const history = await this.getHistory();
      return history.find((item) => item.id === id) || null;
    }

    static async searchHistory(query) {
      const history = await this.getHistory();
      const term = (query || "").trim().toLowerCase();
      if (!term) {
        return history;
      }
      return history.filter((item) => {
        const title = (item.title || "").toLowerCase();
        const content = `${item.textA || ""}\n${item.textB || ""}`.toLowerCase();
        return title.includes(term) || content.includes(term);
      });
    }

    static async clearAll() {
      await storage.set({ [HISTORY_KEY]: [] });
      return true;
    }
  }

  window.HistoryManager = HistoryManager;

})();

