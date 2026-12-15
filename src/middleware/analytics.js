const BOT = /bot|crawl|spider|slurp|headless|preview|monitor/i;

// Privacy-friendly page-view counting: no cookies, no IPs, no user agents stored.
// Honours Do Not Track / Global Privacy Control, and only counts successful HTML page loads.
function pageViews(store) {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();
    res.on('finish', () => {
      if (res.statusCode !== 200) return;
      if (!String(res.getHeader('content-type') || '').includes('text/html')) return;
      if (req.headers.dnt === '1' || req.headers['sec-gpc'] === '1') return;
      if (BOT.test(req.headers['user-agent'] || '')) return;
      store.analytics.hit(req.path.length > 1 ? req.path.replace(/\/$/, '') : '/');
    });
    next();
  };
}
module.exports = { pageViews };
