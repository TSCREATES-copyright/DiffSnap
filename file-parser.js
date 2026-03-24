(function () {
  class FileParser {
    static formatSize(bytes) {
      if (bytes < 1024) {
        return `${bytes} B`;
      }
      if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
      }
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    static readAsText(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Unable to read file."));
        reader.readAsText(file);
      });
    }

    static readAsArrayBuffer(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read file."));
        reader.readAsArrayBuffer(file);
      });
    }

    static async parsePdf(file) {
      if (!window.pdfjsLib) {
        throw new Error("PDF.js is not loaded.");
      }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const data = await this.readAsArrayBuffer(file);
      const doc = await window.pdfjsLib.getDocument({ data }).promise;
      const pages = [];

      for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
        const page = await doc.getPage(pageNum);
        const content = await page.getTextContent();
        const lines = [];
        let currentY = null;
        let lineParts = [];

        content.items.forEach((item) => {
          const y = Math.round(item.transform[5]);
          if (currentY === null) {
            currentY = y;
          }
          if (Math.abs(y - currentY) > 2) {
            lines.push(lineParts.join(" ").trim());
            lineParts = [];
            currentY = y;
          }
          lineParts.push(item.str);
        });

        if (lineParts.length) {
          lines.push(lineParts.join(" ").trim());
        }

        pages.push(lines.filter(Boolean).join("\n"));
      }

      return pages.join("\n\n");
    }

    static async parseDocx(file) {
      if (!window.mammoth) {
        throw new Error("mammoth.js is not loaded.");
      }
      const data = await this.readAsArrayBuffer(file);
      const result = await window.mammoth.extractRawText({ arrayBuffer: data });
      return (result.value || "").replace(/\r\n/g, "\n").trim();
    }

    static getExt(name) {
      const parts = (name || "").split(".");
      return (parts.pop() || "").toLowerCase();
    }

    static async parseFile(file) {
      const ext = this.getExt(file.name);
      let text = "";

      if (ext === "pdf") {
        text = await this.parsePdf(file);
      } else if (ext === "docx") {
        text = await this.parseDocx(file);
      } else {
        text = await this.readAsText(file);
      }

      const detectedType = window.DiffEngine ? window.DiffEngine.detectContentType(text) : "prose";

      return {
        text,
        fileName: file.name,
        fileSize: this.formatSize(file.size),
        contentType: detectedType,
        extension: ext
      };
    }
  }

  window.FileParser = FileParser;

})();

