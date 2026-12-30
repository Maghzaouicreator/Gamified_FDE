/* CodeMirror (optional upgrade) */
const CMU = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/';
let cmP = null;
const addScript = src =>
  new Promise(r => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => r(true);
    s.onerror = () => r(false);
    document.head.appendChild(s);
  });
function loadCM() {
  if (cmP) return cmP;
  cmP = (async () => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = CMU + 'codemirror.min.css';
    document.head.appendChild(l);
    const t = setTimeout(() => {}, 0);
    if (!(await addScript(CMU + 'codemirror.min.js'))) return null;
    for (const m of [
      'addon/mode/simple.min.js',
      'mode/python/python.min.js',
      'mode/sql/sql.min.js',
      'mode/javascript/javascript.min.js',
      'mode/yaml/yaml.min.js',
      'mode/dockerfile/dockerfile.min.js',
      'mode/shell/shell.min.js',
      'addon/edit/matchbrackets.min.js',
      'addon/edit/closebrackets.min.js',
    ])
      await addScript(CMU + m);
    clearTimeout(t);
    return window.CodeMirror || null;
  })();
  return cmP;
}
const CMMODE = {
  py: 'python',
  sql: 'text/x-sqlite',
  js: 'javascript',
  ts: 'text/typescript',
  docker: 'dockerfile',
  yaml: 'yaml',
  sh: 'shell',
  json: { name: 'javascript', json: true },
};
function editor(host, val, lang, onRun) {
  host.innerHTML = `<textarea class="edta" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor"></textarea>`;
  const ta = host.firstChild;
  ta.value = val;
  let cm = null;
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart;
      ta.setRangeText('    ', s, ta.selectionEnd, 'end');
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onRun && onRun();
    } else if (e.key === 'Enter') {
      const s = ta.selectionStart;
      const line = ta.value.slice(0, s).split('\n').pop();
      let ind = line.match(/^\s*/)[0];
      if ((/:\s*$/.test(line) && lang === 'py') || /[{(\[]\s*$/.test(line)) ind += '    ';
      if (ind) {
        e.preventDefault();
        ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end');
      }
    }
  });
  const api = {
    get: () => (cm ? cm.getValue() : ta.value),
    set: v => {
      cm ? cm.setValue(v) : (ta.value = v);
    },
    mark: ln => {
      if (cm) {
        cm.eachLine(l => cm.removeLineClass(l, 'background', 'errl'));
        if (ln) cm.addLineClass(ln - 1, 'background', 'errl');
      }
    },
    focus: () => {
      cm ? cm.focus() : ta.focus();
    },
  };
  if (!matchMedia('(pointer:coarse)').matches)
    loadCM().then(CM => {
      if (!CM || !host.isConnected) return;
      cm = CM.fromTextArea(ta, {
        mode: CMMODE[lang] || 'python',
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        matchBrackets: true,
        autoCloseBrackets: true,
        viewportMargin: Infinity,
        lineWrapping: true,
        extraKeys: {
          'Cmd-Enter': () => onRun && onRun(),
          'Ctrl-Enter': () => onRun && onRun(),
          Tab: c => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ')),
        },
      });
      host.classList.add('hascm');
    });
  return api;
}
