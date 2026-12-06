/* ⌘K command palette — fuzzy search across pages, research, films, shows. */
(function () {
  var root = document.getElementById('cmdk');
  var dataEl = document.getElementById('cmdk-data');
  var input = document.getElementById('cmdk-input');
  var list = document.getElementById('cmdk-results');
  if (!root || !dataEl || !input || !list) return;

  var ITEMS = [];
  try { ITEMS = (JSON.parse(dataEl.textContent) || {}).items || []; } catch (e) { return; }

  var GROUP_ORDER = ['Pages', 'Research', 'Films', 'TV Shows'];
  var MAX = 40;
  var active = 0;
  var results = [];

  function lower(s) { return (s || '').toString().toLowerCase(); }

  // Subsequence fuzzy match with bonuses for contiguous / word-start hits.
  function score(query, item) {
    var hay = lower(item.title) + ' ' + lower(item.subtitle) + ' ' + lower(item.group);
    var q = lower(query);
    var hi = 0, qi = 0, s = 0, streak = 0;
    while (hi < hay.length && qi < q.length) {
      if (hay[hi] === q[qi]) {
        s += 1 + streak;
        if (hi === 0 || /[\s·\-]/.test(hay[hi - 1])) s += 3; // word start
        streak += 1;
        qi++;
      } else {
        streak = 0;
      }
      hi++;
    }
    if (qi < q.length) return -1;
    if (lower(item.title).indexOf(q) === 0) s += 8;
    return s;
  }

  function defaultResults() {
    var out = [];
    GROUP_ORDER.forEach(function (g) {
      var items = ITEMS.filter(function (it) { return it.group === g; });
      var take = g === 'Pages' || g === 'Research' ? items.length : 6;
      out = out.concat(items.slice(0, take));
    });
    return out;
  }

  function compute(query) {
    if (!query) return defaultResults();
    return ITEMS
      .map(function (it) { return { it: it, s: score(query, it) }; })
      .filter(function (r) { return r.s >= 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, MAX)
      .map(function (r) { return r.it; });
  }

  function render() {
    list.innerHTML = '';
    if (!results.length) {
      var empty = document.createElement('li');
      empty.className = 'cmdk-empty';
      empty.textContent = 'No matches';
      list.appendChild(empty);
      return;
    }
    results.forEach(function (it, i) {
      var li = document.createElement('li');
      li.className = 'cmdk-item' + (i === active ? ' is-active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === active ? 'true' : 'false');
      li.dataset.index = i;

      var title = document.createElement('span');
      title.className = 'cmdk-item-title';
      title.textContent = it.title;

      var meta = document.createElement('span');
      meta.className = 'cmdk-item-meta';
      var sub = document.createElement('span');
      sub.className = 'cmdk-item-sub';
      sub.textContent = it.subtitle || '';
      var tag = document.createElement('span');
      tag.className = 'cmdk-item-tag';
      tag.textContent = it.group;
      meta.appendChild(sub);
      meta.appendChild(tag);

      li.appendChild(title);
      li.appendChild(meta);
      list.appendChild(li);
    });
  }

  function setActive(i) {
    if (!results.length) return;
    active = (i + results.length) % results.length;
    var items = list.querySelectorAll('.cmdk-item');
    items.forEach(function (el, idx) {
      el.classList.toggle('is-active', idx === active);
      el.setAttribute('aria-selected', idx === active ? 'true' : 'false');
    });
    if (items[active]) items[active].scrollIntoView({ block: 'nearest' });
  }

  function open() {
    root.hidden = false;
    document.body.classList.add('cmdk-open');
    input.value = '';
    results = defaultResults();
    active = 0;
    render();
    input.focus();
    input.select();
  }

  function close() {
    root.hidden = true;
    document.body.classList.remove('cmdk-open');
    var trig = document.getElementById('cmdk-trigger');
    if (trig) trig.focus();
  }

  function go(it) {
    if (!it) return;
    var isExternal = /^https?:\/\//i.test(it.url) && it.url.indexOf(location.origin) !== 0;
    close();
    if (isExternal) window.open(it.url, '_blank', 'noopener');
    else window.location.assign(it.url);
  }

  input.addEventListener('input', function () {
    results = compute(input.value.trim());
    active = 0;
    render();
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[active]); }
  });

  list.addEventListener('mousemove', function (e) {
    var li = e.target.closest('.cmdk-item');
    if (li) setActive(parseInt(li.dataset.index, 10));
  });
  list.addEventListener('click', function (e) {
    var li = e.target.closest('.cmdk-item');
    if (li) go(results[parseInt(li.dataset.index, 10)]);
  });

  root.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-cmdk-close')) close();
  });

  document.addEventListener('keydown', function (e) {
    var mod = e.metaKey || e.ctrlKey;
    if (mod && lower(e.key) === 'k') {
      e.preventDefault();
      if (root.hidden) open(); else close();
    } else if (e.key === 'Escape' && !root.hidden) {
      e.preventDefault();
      close();
    }
  });

  var trigger = document.getElementById('cmdk-trigger');
  if (trigger) trigger.addEventListener('click', open);
})();
