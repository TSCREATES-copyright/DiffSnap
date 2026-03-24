(function () {
  const DEV_MODE = false;
  const LICENSE_KEY_STORAGE = "diffsnap_license_key";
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

  const VALID_KEYS = [
    "DIFF-A1B2-C3D4-E5F6","DIFF-G7H8-I9J0-K1L2","DIFF-M3N4-O5P6-Q7R8","DIFF-S9T0-U1V2-W3X4","DIFF-Y5Z6-A7B8-C9D0",
    "DIFF-E1F2-G3H4-I5J6","DIFF-K7L8-M9N0-O1P2","DIFF-Q3R4-S5T6-U7V8","DIFF-W9X0-Y1Z2-A3B4","DIFF-C5D6-E7F8-G9H0",
    "DIFF-I1J2-K3L4-M5N6","DIFF-O7P8-Q9R0-S1T2","DIFF-U3V4-W5X6-Y7Z8","DIFF-A9B0-C1D2-E3F4","DIFF-G5H6-I7J8-K9L0",
    "DIFF-M1N2-O3P4-Q5R6","DIFF-S7T8-U9V0-W1X2","DIFF-Y3Z4-A5B6-C7D8","DIFF-E9F0-G1H2-I3J4","DIFF-K5L6-M7N8-O9P0",
    "DIFF-Q1R2-S3T4-U5V6","DIFF-W7X8-Y9Z0-A1B2","DIFF-C3D4-E5F6-G7H8","DIFF-I9J0-K1L2-M3N4","DIFF-O5P6-Q7R8-S9T0",
    "DIFF-U1V2-W3X4-Y5Z6","DIFF-A7B8-C9D0-E1F2","DIFF-G3H4-I5J6-K7L8","DIFF-M9N0-O1P2-Q3R4","DIFF-S5T6-U7V8-W9X0",
    "DIFF-Y1Z2-A3B4-C5D6","DIFF-E7F8-G9H0-I1J2","DIFF-K3L4-M5N6-O7P8","DIFF-Q9R0-S1T2-U3V4","DIFF-W5X6-Y7Z8-A9B0",
    "DIFF-C1D2-E3F4-G5H6","DIFF-I7J8-K9L0-M1N2","DIFF-O3P4-Q5R6-S7T8","DIFF-U9V0-W1X2-Y3Z4","DIFF-A5B6-C7D8-E9F0",
    "DIFF-G1H2-I3J4-K5L6","DIFF-M7N8-O9P0-Q1R2","DIFF-S3T4-U5V6-W7X8","DIFF-Y9Z0-A1B2-C3D4","DIFF-E5F6-G7H8-I9J0",
    "DIFF-K1L2-M3N4-O5P6","DIFF-Q7R8-S9T0-U1V2","DIFF-W3X4-Y5Z6-A7B8","DIFF-C9D0-E1F2-G3H4","DIFF-I5J6-K7L8-M9N0",
    "DIFF-O1P2-Q3R4-S5T6","DIFF-U7V8-W9X0-Y1Z2","DIFF-A3B4-C5D6-E7F8","DIFF-G9H0-I1J2-K3L4","DIFF-M5N6-O7P8-Q9R0",
    "DIFF-S1T2-U3V4-W5X6","DIFF-Y7Z8-A9B0-C1D2","DIFF-E3F4-G5H6-I7J8","DIFF-K9L0-M1N2-O3P4","DIFF-Q5R6-S7T8-U9V0",
    "DIFF-W1X2-Y3Z4-A5B6","DIFF-C7D8-E9F0-G1H2","DIFF-I3J4-K5L6-M7N8","DIFF-O9P0-Q1R2-S3T4","DIFF-U5V6-W7X8-Y9Z0",
    "DIFF-A1C3-E5G7-I9K1","DIFF-M2O4-Q6S8-U0W2","DIFF-Y4A6-C8E0-G2I4","DIFF-K6M8-O0Q2-S4U6","DIFF-W8Y0-A2C4-E6G8",
    "DIFF-I0K2-M4O6-Q8S0","DIFF-U2W4-Y6A8-C0E2","DIFF-G4I6-K8M0-O2Q4","DIFF-S6U8-W0Y2-A4C6","DIFF-E8G0-I2K4-M6O8",
    "DIFF-Q0S2-U4W6-Y8A0","DIFF-C2E4-G6I8-K0M2","DIFF-O4Q6-S8U0-W2Y4","DIFF-A6C8-E0G2-I4K6","DIFF-M8O0-Q2S4-U6W8",
    "DIFF-Y0A2-C4E6-G8I0","DIFF-K2M4-O6Q8-S0U2","DIFF-W4Y6-A8C0-E2G4","DIFF-I6K8-M0O2-Q4S6","DIFF-U8W0-Y2A4-C6E8",
    "DIFF-G0I2-K4M6-O8Q0","DIFF-S2U4-W6Y8-A0C2","DIFF-E4G6-I8K0-M2O4","DIFF-Q6S8-U0W2-Y4A6","DIFF-C8E0-G2I4-K6M8",
    "DIFF-O0Q2-S4U6-W8Y0","DIFF-A2C4-E6G8-I0K2","DIFF-M4O6-Q8S0-U2W4","DIFF-Y6A8-C0E2-G4I6","DIFF-K8M0-O2Q4-S6U8",
    "DIFF-W0Y2-A4C6-E8G0","DIFF-I2K4-M6O8-Q0S2","DIFF-U4W6-Y8A0-C2E4","DIFF-G6I8-K0M2-O4Q6","DIFF-S8U0-W2Y4-A6C8"
  ];

  function storageGet(key) {
    return storage.get(key).then((result) => result[key]);
  }

  function storageSet(payload) {
    return storage.set(payload);
  }

  class LicenseManager {
    static getValidKeys() {
      return VALID_KEYS.slice();
    }

    static async activateLicense(key) {
      const normalized = (key || "").trim().toUpperCase();
      const isFormatValid = /^DIFF-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized);

      if (!isFormatValid) {
        return { success: false, isPro: DEV_MODE, message: "Invalid format. Use DIFF-XXXX-XXXX-XXXX." };
      }

      if (!VALID_KEYS.includes(normalized)) {
        return { success: false, isPro: DEV_MODE, message: "License key not recognized." };
      }

      await storageSet({ [LICENSE_KEY_STORAGE]: normalized });
      return {
        success: true,
        isPro: true,
        message: DEV_MODE ? "License valid. Pro active (DEV_MODE override)." : "License activated. Pro unlocked."
      };
    }

    static async checkLicense() {
      const key = await storageGet(LICENSE_KEY_STORAGE);
      const valid = typeof key === "string" && VALID_KEYS.includes(key);
      const isPro = DEV_MODE || valid;
      return {
        key: key || null,
        isPro,
        plan: isPro ? (DEV_MODE ? "Pro (DEV_MODE)" : "Pro") : "Free",
        devMode: DEV_MODE
      };
    }

    static async isPro() {
      const status = await this.checkLicense();
      return status.isPro;
    }
  }

  window.LicenseManager = LicenseManager;
})();
