(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NW = 142, NH = 50, W = 680;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function init(root) {
    var host = root.querySelector('[data-graph]');
    var g = JSON.parse(host.getAttribute('data-graph'));
    var caption = root.querySelector('[data-caption]');
    var traceBtn = root.querySelector('[data-trace]');
    var H = Math.max.apply(null, g.nodes.map(function (n) { return n.y; })) + 58;
    var svg = el('svg', { viewBox: '-14 0 ' + (W + 28) + ' ' + H, role: 'group', 'aria-label': 'Diagram of connected components' }, host);
    var byId = {};
    g.nodes.forEach(function (n) { byId[n.id] = n; });

    var edgeEls = g.edges.map(function (e, i) {
      var a = byId[e.from], b = byId[e.to];
      var d = 'M' + a.x + ' ' + a.y + ' L' + b.x + ' ' + b.y;
      var path = el('path', { d: d, class: 'g-edge' }, svg);
      if (e.label) {
        var t = el('text', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 6, 'text-anchor': 'middle', class: 'g-edge-label' }, svg);
        t.textContent = e.label;
      }
      if (!reduce) {
        var dot = el('circle', { r: 3, class: 'g-packet' }, svg);
        var am = el('animateMotion', { dur: (3 + (i % 3) * 0.7) + 's', repeatCount: 'indefinite', begin: '-' + (i * 0.9 + 0.3) + 's', path: d }, dot);
        am.setAttribute('keyPoints', e.back ? '1;0' : '0;1'); am.setAttribute('keyTimes', '0;1'); am.setAttribute('calcMode', 'linear');
      }
      return { e: e, path: path };
    });

    var nodeEls = {};
    g.nodes.forEach(function (n) {
      var grp = el('g', { class: 'g-node ' + n.type, tabindex: 0, role: 'button', 'aria-label': n.label + ': ' + n.sub }, svg);
      el('rect', { x: n.x - NW / 2, y: n.y - NH / 2, width: NW, height: NH, rx: 11 }, grp);
      var t1 = el('text', { x: n.x, y: n.y - 3, 'text-anchor': 'middle', class: 't1' }, grp); t1.textContent = n.label;
      var t2 = el('text', { x: n.x, y: n.y + 13, 'text-anchor': 'middle', class: 't2' }, grp); t2.textContent = n.sub;
      nodeEls[n.id] = grp;
      grp.addEventListener('click', function (ev) { ev.stopPropagation(); toggle(n.id); });
      grp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(n.id); } });
    });

    var selected = null, running = false;
    function connected(id) { return g.edges.map(function (e, i) { return (e.from === id || e.to === id) ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function clear() {
      host.classList.remove('has-focus');
      Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.remove('hot', 'active', 'pulse'); });
      edgeEls.forEach(function (x) { x.path.classList.remove('hot'); });
    }
    function setCaption(n, extra) {
      if (!caption) return;
      caption.textContent = '';
      var b = document.createElement('b'); b.textContent = n.label; caption.appendChild(b);
      caption.appendChild(document.createTextNode(' (' + n.sub + '): ' + n.desc + ' '));
      if (n.href && location.pathname !== n.href) { var a = document.createElement('a'); a.href = n.href; a.textContent = 'See it in the case study →'; caption.appendChild(a); }
      if (extra) caption.appendChild(document.createTextNode(' ' + extra));
    }
    function select(id) {
      clear(); selected = id;
      host.classList.add('has-focus');
      nodeEls[id].classList.add('hot', 'active');
      connected(id).forEach(function (i) {
        edgeEls[i].path.classList.add('hot');
        var other = edgeEls[i].e.from === id ? edgeEls[i].e.to : edgeEls[i].e.from;
        nodeEls[other].classList.add('hot');
      });
      setCaption(byId[id]);
    }
    function toggle(id) { if (running) return; if (selected === id) { clear(); selected = null; if (caption) caption.textContent = 'Select a component to see what it does.'; } else select(id); }
    host.addEventListener('click', function () { if (!running && selected) { clear(); selected = null; if (caption) caption.textContent = 'Select a component to see what it does.'; } });

    function edgeBetween(a, b) {
      for (var i = 0; i < g.edges.length; i++) { var e = g.edges[i]; if ((e.from === a && e.to === b) || (e.from === b && e.to === a)) return i; }
      return -1;
    }
    if (traceBtn && g.trace) traceBtn.addEventListener('click', async function () {
      if (running) return;
      running = true; selected = null; traceBtn.disabled = true; clear();
      host.classList.add('has-focus');
      for (var i = 0; i < g.trace.length; i++) {
        var id = g.trace[i];
        if (i > 0) { var ei = edgeBetween(g.trace[i - 1], id); if (ei >= 0) edgeEls[ei].path.classList.add('hot'); }
        Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.remove('pulse'); });
        nodeEls[id].classList.add('pulse', 'hot');
        setCaption(byId[id], '(step ' + (i + 1) + ' of ' + g.trace.length + ')');
        await sleep(reduce ? 900 : 650);
      }
      clear(); running = false; traceBtn.disabled = false;
      caption.textContent = 'Trace complete. Select any component to inspect it.';
    });
  }

  document.querySelectorAll('[data-graph-root]').forEach(init);
})();
