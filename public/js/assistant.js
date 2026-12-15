(function () {
  'use strict';
  var form = document.getElementById('ask-form');
  if (!form) return;
  var input = document.getElementById('ask-input');
  var chat = document.getElementById('chat');
  var busy = false;

  function bubble(cls) { var d = document.createElement('div'); d.className = 'msg ' + cls; chat.appendChild(d); return d; }
  function para(parent, text) { var p = document.createElement('p'); p.textContent = text; parent.appendChild(p); return p; }
  function scroll() { chat.lastElementChild && chat.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

  function renderSources(parent, sources) {
    if (!sources || !sources.length) return;
    var ul = document.createElement('ul'); ul.className = 'sources';
    sources.forEach(function (s) {
      var li = document.createElement('li');
      var a = document.createElement('a'); a.href = s.url; a.textContent = '[' + s.n + '] ' + s.label;
      li.appendChild(a); li.appendChild(document.createTextNode(' · ' + s.excerpt));
      ul.appendChild(li);
    });
    parent.appendChild(ul);
  }

  async function ask(q) {
    if (busy) return;
    busy = true;
    bubble('q').textContent = q;
    var a = bubble('a'); a.textContent = 'Searching verified facts…';
    input.value = '';
    try {
      var res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q }) });
      var body = await res.json();
      a.textContent = '';
      if (!res.ok) para(a, (body.error && body.error.message) || 'Something went wrong. Please try again.');
      else { para(a, body.answer); renderSources(a, body.sources); }
    } catch (e) { a.textContent = 'Could not reach the server. Please try again.'; }
    busy = false; scroll();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (q.length < 3) { input.focus(); return; }
    ask(q);
  });
  document.querySelectorAll('#ask-suggest button').forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
})();
