(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in window;

  // Mobile navigation.
  var menuToggle = $('#menu-toggle');
  var primaryNav = $('#primary-nav');
  if (menuToggle && primaryNav) {
    function setMenu(open) {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      primaryNav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    }
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  // Scroll-reveal. Content is visible by default; the hidden state only exists when JS runs.
  var reveals = $$('.reveal');
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });

  // Accessible tabs (arrow keys, Home/End).
  $$('[data-tabs]').forEach(function (root) {
    var list = $('[role=tablist]', root);
    var tabs = $$('[role=tab]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      tab.dispatchEvent(new CustomEvent('tabshown', { bubbles: true }));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  // Highlight the nav link for the section in view (home page).
  var links = $$('.nav nav a').filter(function (a) { return a.getAttribute('href').indexOf('/#') === 0; });
  if (hasIO && links.length && $('#experience')) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(2)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !map[e.target.id]) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        map[e.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  // Case study: table of contents highlight and "expand all".
  var toc = $$('.toc a');
  if (hasIO && toc.length) {
    var tmap = {};
    toc.forEach(function (a) { tmap[a.getAttribute('href').slice(1)] = a; });
    var to = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        toc.forEach(function (a) { a.classList.remove('on'); });
        if (tmap[e.target.id]) tmap[e.target.id].classList.add('on');
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(tmap).forEach(function (id) { var s = document.getElementById(id); if (s) to.observe(s); });
  }
  var expand = $('#expand-all');
  if (expand) expand.addEventListener('click', function () {
    var open = expand.getAttribute('aria-pressed') !== 'true';
    $$('details.dd').forEach(function (d) { d.open = open; });
    expand.setAttribute('aria-pressed', open ? 'true' : 'false');
    expand.textContent = open ? 'Collapse all' : 'Expand all';
  });
})();
