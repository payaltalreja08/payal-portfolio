(function () {
  'use strict';
  var dataEl = document.getElementById('skills-data');
  var panel = document.getElementById('skill-detail');
  if (!dataEl || !panel) return;
  var groups = JSON.parse(dataEl.textContent);
  var index = {};
  groups.forEach(function (g) { g.items.forEach(function (s) { index[s.name] = Object.assign({ category: g.category }, s); }); });
  var nameEl = panel.querySelector('[data-sd-name]');
  var textEl = panel.querySelector('[data-sd-text]');
  var linksEl = panel.querySelector('[data-sd-links]');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.skill'));

  function show(name) {
    var s = index[name];
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-skill') === name ? 'true' : 'false'); });
    nameEl.textContent = s.name;
    linksEl.textContent = '';
    if (s.level === 'practical') {
      textEl.textContent = (s.usedIn.length ? 'Used in project or role work (' + s.category + ').' : '') + (s.evidence ? (s.usedIn.length ? ' ' : '') + s.evidence : '');
      s.usedIn.forEach(function (u) {
        var li = document.createElement('li'), a = document.createElement('a'), sm = document.createElement('small');
        a.href = u.href; a.textContent = u.label;
        sm.textContent = u.type === 'project' ? 'Project case study' : 'Experience';
        a.appendChild(sm); li.appendChild(a); linksEl.appendChild(li);
      });
    } else {
      textEl.textContent = 'Listed or studied, but not shown in a project on this site. ' + (s.evidence || '');
    }
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var name = b.getAttribute('data-skill');
      if (b.getAttribute('aria-pressed') === 'true') {
        b.setAttribute('aria-pressed', 'false'); nameEl.textContent = 'Pick a technology'; linksEl.textContent = '';
        textEl.textContent = 'Filled chips are backed by a project, role, or hands-on practice. Outlined chips are skills I list but haven\'t linked to an example yet.';
      } else show(name);
    });
  });
})();
