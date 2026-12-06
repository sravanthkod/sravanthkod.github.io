/* Research page — filter publications and copy BibTeX. */
(function () {
  var list = document.getElementById('pub-list');
  if (!list) return;

  var pubs = Array.prototype.slice.call(list.querySelectorAll('.pub'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('.pub-filter'));
  var yearSel = document.getElementById('pub-year');
  var countEl = document.getElementById('pub-count');

  var state = { filter: 'all', year: '' };

  function matches(pub) {
    var topicOk = true;
    if (state.filter === 'language' || state.filter === 'vision') {
      topicOk = pub.dataset.topic === state.filter;
    } else if (state.filter === 'first') {
      topicOk = pub.dataset.first === 'true';
    }
    var yearOk = !state.year || pub.dataset.year === state.year;
    return topicOk && yearOk;
  }

  function apply() {
    var shown = 0;
    pubs.forEach(function (pub) {
      var ok = matches(pub);
      pub.classList.toggle('is-hidden', !ok);
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = shown + ' of ' + pubs.length + ' papers';
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.filter = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
  });

  if (yearSel) {
    yearSel.addEventListener('change', function () {
      state.year = yearSel.value;
      apply();
    });
  }

  // Copy BibTeX to the clipboard.
  list.addEventListener('click', function (e) {
    var btn = e.target.closest('.pub-cite');
    if (!btn) return;
    var article = btn.closest('.pub');
    if (!article) return;
    var text = buildBibtex(article);
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('is-copied');
      setTimeout(function () { btn.textContent = old; btn.classList.remove('is-copied'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  });

  function buildBibtex(el) {
    var d = el.dataset;
    var title = d.title || '';
    var authors = d.authors || '';
    var venue = d.venue || '';
    var year = d.year || '';
    var first = authors.split(',')[0].trim();
    var last = first.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
    var word = title.split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    var key = last + year + word;
    var authorStr = authors.split(/,\s*/).join(' and ');
    return '@inproceedings{' + key + ',\n' +
      '  title = {' + title + '},\n' +
      '  author = {' + authorStr + '},\n' +
      '  booktitle = {' + venue + '},\n' +
      '  year = {' + year + '}\n' +
      '}';
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  apply();
})();
