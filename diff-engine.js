(function () {
  class DiffEngine {
    static tokenizeText(text) {
      const lines = (text || "").replace(/\r\n/g, "\n").split("\n");
      return {
        lines,
        wordsByLine: lines.map((line) => this.tokenizeLine(line))
      };
    }

    static tokenizeLine(line) {
      return (line.match(/\s+|[A-Za-z0-9_]+|[^A-Za-z0-9_\s]/g) || []);
    }

    static detectContentType(text) {
      const input = (text || "").toLowerCase();
      if (/(\{|\}|;|\bfunction\b|\bconst\b|\blet\b|\bvar\b|=>)/.test(input)) {
        return "code";
      }
      if (/(\bwhereas\b|\bherein\b|\bparty of\b|\bagreement\b|\bclause\b)/.test(input)) {
        return "legal";
      }
      const lines = input.split("\n").map((line) => line.trim()).filter(Boolean);
      const dataLike = lines.filter((line) => /^[-\d.,\s]+$/.test(line) && /[,\t]/.test(line));
      if (dataLike.length >= 3 && dataLike.length / Math.max(1, lines.length) >= 0.45) {
        return "data";
      }
      return "prose";
    }

    static myersDiff(a, b, equalsFn) {
      const equals = equalsFn || ((x, y) => x === y);
      const n = a.length;
      const m = b.length;
      const max = n + m;
      const offset = max;
      const v = new Array(2 * max + 1).fill(0);
      const trace = [];

      for (let d = 0; d <= max; d += 1) {
        trace.push(v.slice());
        for (let k = -d; k <= d; k += 2) {
          const kIndex = offset + k;
          let x;
          if (k === -d || (k !== d && v[kIndex - 1] < v[kIndex + 1])) {
            x = v[kIndex + 1];
          } else {
            x = v[kIndex - 1] + 1;
          }
          let y = x - k;
          while (x < n && y < m && equals(a[x], b[y])) {
            x += 1;
            y += 1;
          }
          v[kIndex] = x;
          if (x >= n && y >= m) {
            return this.backtrack(trace, a, b, equals, d, offset);
          }
        }
      }
      return [];
    }

    static backtrack(trace, a, b, equals, dMax, offset) {
      let x = a.length;
      let y = b.length;
      const ops = [];

      for (let d = dMax; d >= 0; d -= 1) {
        const v = trace[d];
        const k = x - y;
        const kIndex = offset + k;
        let prevK;

        if (d === 0) {
          prevK = 0;
        } else if (k === -d || (k !== d && v[kIndex - 1] < v[kIndex + 1])) {
          prevK = k + 1;
        } else {
          prevK = k - 1;
        }

        const prevX = d === 0 ? 0 : v[offset + prevK];
        const prevY = prevX - prevK;

        while (x > prevX && y > prevY) {
          ops.push({ type: "equal", oldIndex: x - 1, newIndex: y - 1, value: a[x - 1] });
          x -= 1;
          y -= 1;
        }

        if (d > 0) {
          if (x === prevX) {
            ops.push({ type: "insert", oldIndex: x, newIndex: y - 1, value: b[y - 1] });
            y -= 1;
          } else {
            ops.push({ type: "delete", oldIndex: x - 1, newIndex: y, value: a[x - 1] });
            x -= 1;
          }
        }
      }

      return ops.reverse();
    }

    static pairWordChanges(oldTokens, newTokens) {
      const ops = this.myersDiff(oldTokens, newTokens);
      const changes = [];
      const oldOps = [];
      const newOps = [];
      let pos = 0;

      for (const op of ops) {
        if (op.type === "equal") {
          pos += 1;
          continue;
        }
        if (op.type === "delete") {
          oldOps.push(op.value);
          continue;
        }
        if (op.type === "insert") {
          newOps.push(op.value);
          continue;
        }
      }

      const maxLen = Math.max(oldOps.length, newOps.length);
      for (let i = 0; i < maxLen; i += 1) {
        const oldToken = oldOps[i] || "";
        const newToken = newOps[i] || "";
        if (oldToken.trim() === "" && newToken.trim() === "") {
          continue;
        }
        changes.push({ old: oldToken, new: newToken, position: pos + i });
      }

      return { ops, changes };
    }

    static labelForChange(change, contextType, runSize) {
      if (change.type === "added") {
        if (/[.!?]/.test(change.newContent) && change.newContent.length > 45) {
          return "Sentence added";
        }
        return "Line added";
      }
      if (change.type === "removed") {
        return "Line removed";
      }

      const numberOld = (change.oldContent.match(/-?\d+(?:\.\d+)?/g) || [])[0];
      const numberNew = (change.newContent.match(/-?\d+(?:\.\d+)?/g) || [])[0];
      if (numberOld && numberNew && numberOld !== numberNew) {
        return `Value updated: ${numberOld} → ${numberNew}`;
      }

      const realChanges = change.wordChanges.filter((w) => (w.old || "").trim() || (w.new || "").trim());
      if (realChanges.length >= 1 && realChanges.length <= 3) {
        return "Word modified";
      }

      if (contextType === "code" && /(function|=>)/.test(`${change.oldContent} ${change.newContent}`)) {
        return "Function modified";
      }

      if (realChanges.length >= 4 && runSize > 1) {
        return "Section modified";
      }

      if (/[.!?]/.test(change.newContent) && change.newContent.length > change.oldContent.length) {
        return "Sentence added";
      }

      return realChanges.length >= 4 ? "Section modified" : "Word modified";
    }

    static compareTexts(textA, textB) {
      const parsedA = this.tokenizeText(textA);
      const parsedB = this.tokenizeText(textB);
      const contentType = this.detectContentType(`${textA || ""}\n${textB || ""}`);
      const ops = this.myersDiff(parsedA.lines, parsedB.lines);

      const changes = [];
      let additions = 0;
      let removals = 0;
      let modifications = 0;

      for (let i = 0; i < ops.length; i += 1) {
        const op = ops[i];
        if (op.type === "equal") {
          continue;
        }

        const run = [];
        while (i < ops.length && ops[i].type !== "equal") {
          run.push(ops[i]);
          i += 1;
        }
        i -= 1;

        const delRun = run.filter((item) => item.type === "delete");
        const insRun = run.filter((item) => item.type === "insert");

        const pairCount = Math.min(delRun.length, insRun.length);
        for (let p = 0; p < pairCount; p += 1) {
          const oldLine = delRun[p];
          const newLine = insRun[p];
          const oldTokens = this.tokenizeLine(oldLine.value);
          const newTokens = this.tokenizeLine(newLine.value);
          const wordDiff = this.pairWordChanges(oldTokens, newTokens);
          const change = {
            type: "modified",
            lineNumber: (newLine.newIndex || 0) + 1,
            oldContent: oldLine.value,
            newContent: newLine.value,
            wordChanges: wordDiff.changes,
            wordOps: wordDiff.ops,
            label: ""
          };
          change.label = this.labelForChange(change, contentType, run.length);
          changes.push(change);
          modifications += 1;
        }

        for (let r = pairCount; r < delRun.length; r += 1) {
          const removed = delRun[r];
          const change = {
            type: "removed",
            lineNumber: (removed.oldIndex || 0) + 1,
            oldContent: removed.value,
            newContent: "",
            wordChanges: [],
            label: "Line removed"
          };
          changes.push(change);
          removals += 1;
        }

        for (let a = pairCount; a < insRun.length; a += 1) {
          const added = insRun[a];
          const change = {
            type: "added",
            lineNumber: (added.newIndex || 0) + 1,
            oldContent: "",
            newContent: added.value,
            wordChanges: [],
            label: ""
          };
          change.label = this.labelForChange(change, contentType, run.length);
          changes.push(change);
          additions += 1;
        }
      }

      const summary = `🟢 ${additions} additions  🔴 ${removals} removals  🟡 ${modifications} modified`;

      return {
        contentType,
        additions,
        removals,
        modifications,
        changes,
        summary
      };
    }
  }

window.DiffEngine = DiffEngine;
})();