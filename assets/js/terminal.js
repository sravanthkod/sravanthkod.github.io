/* A tiny interactive terminal in the hero — an easter egg, Claude-Code flavored. */
(function () {
  var form = document.getElementById('terminal-form');
  var input = document.getElementById('terminal-input');
  var body = document.getElementById('terminal-body');
  if (!form || !input || !body) return;

  var history = [];
  var histIdx = -1;
  var BASE = (window.__siteBase || '');

  function line(text, cls) {
    var div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.textContent = text;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }

  function htmlLine(html, cls) {
    var div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.innerHTML = html;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }

  function toggleTheme() {
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.click();
    var now = document.documentElement.getAttribute('data-theme');
    line('theme → ' + now, 'term-ok');
  }

  var commands = {
    help: function () {
      line('available commands:');
      line('  whoami     who is this guy');
      line('  ls         list the site');
      line('  cat about  short bio');
      line('  now        what I am up to');
      line('  papers     research highlights');
      line('  films      binge stats');
      line('  theme      toggle light / dark');
      line('  clear      clear the screen');
    },
    whoami: function () {
      line('Sravanth Kodavanti — AI Infra Engineer @ Nava · MS CS @ Georgia Tech');
    },
    ls: function () {
      line('about/   research/   projects/   teaching/');
      line('binge/   travel/     visitors/   cv.pdf');
    },
    now: function () {
      line('building AI infrastructure @ Nava · studying at Georgia Tech');
      line('watching True Detective · optimizing inference on GPUs');
    },
    papers: function () {
      line('10+ papers at CVPR, ACL, ICASSP · 2 patents filed');
      htmlLine('→ <a href="' + BASE + '/research/">open /research/</a>', 'term-ok');
    },
    films: function () {
      line('103 films logged · 24 series tracked');
      htmlLine('→ <a href="' + BASE + '/binge/">open /binge/</a>', 'term-ok');
    },
    theme: toggleTheme,
    clear: function () { body.innerHTML = ''; },
    sudo: function () {
      line('nice try 🙂  (permission denied, but flattered)', 'term-warn');
    },
  };

  function run(raw) {
    var cmd = (raw || '').trim();
    line('➜ ' + cmd, 'term-cmd');
    if (!cmd) return;
    history.push(cmd);
    histIdx = history.length;

    if (cmd === 'cat about') {
      line('Research Engineer turned AI Infra Engineer. I make large models run fast and');
      line('cheap on GPUs; previously compressed LLMs and diffusion models for on-device');
      line('deployment at Samsung Research. Now pursuing an MS at Georgia Tech.');
      return;
    }
    if (cmd.indexOf('cat ') === 0) {
      line("cat: " + cmd.slice(4) + ": try 'cat about'", 'term-warn');
      return;
    }
    if (cmd.indexOf('echo ') === 0) {
      line(cmd.slice(5));
      return;
    }
    var fn = commands[cmd.split(' ')[0]];
    if (fn) fn();
    else line("zsh: command not found: " + cmd.split(' ')[0] + "  — type 'help'", 'term-warn');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx > 0) { histIdx--; input.value = history[histIdx] || ''; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < history.length - 1) { histIdx++; input.value = history[histIdx] || ''; }
      else { histIdx = history.length; input.value = ''; }
    }
  });

  // Click anywhere in the terminal focuses the input
  body.addEventListener('click', function () { input.focus(); });

  line('SravanthOS 1.0 — interactive shell', 'term-dim');
  line("type 'help' and press enter …", 'term-dim');
})();
