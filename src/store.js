// Tiny file-backed store. Justification: this site has two low-volume needs (contact messages and
// aggregate page-view counts) and no relational queries, so a database server would be pure overhead.
// Swap this module for MongoDB or PostgreSQL if traffic ever justifies it.
const fs = require('fs');
const path = require('path');

function createStore(dir, logger) {
  fs.mkdirSync(dir, { recursive: true });
  const analyticsFile = path.join(dir, 'analytics.json');
  const messagesFile = path.join(dir, 'messages.jsonl');

  let days = {};
  try { days = JSON.parse(fs.readFileSync(analyticsFile, 'utf8')).days || {}; } catch { /* first run */ }

  let timer = null;
  const flush = () => {
    timer = null;
    fs.writeFile(analyticsFile, JSON.stringify({ days }), err => err && logger.error({ err }, 'analytics flush failed'));
  };
  const schedule = () => { if (!timer) { timer = setTimeout(flush, 5000); timer.unref(); } };

  return {
    analytics: {
      // Only a path and a date are stored: no IP, user agent, cookie or fingerprint.
      hit(pagePath) {
        const day = new Date().toISOString().slice(0, 10);
        days[day] = days[day] || {};
        days[day][pagePath] = (days[day][pagePath] || 0) + 1;
        schedule();
      },
      summary(windowDays = 30) {
        const cutoff = Date.now() - windowDays * 864e5;
        const pages = {};
        let total = 0;
        for (const [day, paths] of Object.entries(days)) {
          if (Date.parse(day) < cutoff) continue;
          for (const [p, n] of Object.entries(paths)) { pages[p] = (pages[p] || 0) + n; total += n; }
        }
        const top = Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([page, views]) => ({ page, views }));
        return { windowDays, totalViews: total, topPages: top };
      },
      flush
    },
    messages: {
      add(record) {
        return fs.promises.appendFile(messagesFile, JSON.stringify(record) + '\n', { mode: 0o600 });
      }
    }
  };
}
module.exports = { createStore };
