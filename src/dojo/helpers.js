/* shared helpers */
const BELTS = [
  ['White', '#ECECF1'],
  ['Yellow', '#FFD23F'],
  ['Orange', '#FF9F43'],
  ['Green', '#2BB673'],
  ['Blue', '#3B82F6'],
  ['Brown', '#9A6B3F'],
  ['Black', '#1A1A1A'],
];
const LANGN = {
  py: 'Python',
  sql: 'SQL',
  js: 'JavaScript',
  sh: 'bash',
  docker: 'Dockerfile',
  yaml: 'YAML',
  json: 'JSON',
  txt: 'text',
  ts: 'TypeScript',
  http: 'HTTP',
};
const DS = () => {
  if (!S.dojo) S.dojo = {};
  const d = S.dojo;
  for (const [k, v] of Object.entries({
    l: {},
    srs: {},
    kata: {},
    boss: {},
    speed: {},
    stats: { run: 0, pass: 0, cmd: 0, reps: 0, cards: 0 },
  }))
    if (d[k] === undefined) d[k] = v;
  return d;
};
const todayD = (o = 0) => {
  const d = new Date(Date.now() + o * 864e5);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const dayN = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const ansi = s =>
  esc(s).replace(/\x1b([a-z0])/g, (m, c) => (c === '0' ? '</span>' : `<span class="a${c}">`)) +
  '</span>'.repeat(Math.max(0, (s.match(/\x1b[a-z]/g) || []).length - (s.match(/\x1b0/g) || []).length));
const KW = {
  py: 'def return if elif else for while in not and or import from as class with try except finally raise lambda None True False pass break continue yield async await is global assert del',
  js: 'const let var function return if else for while of in new class extends import from export async await try catch finally throw typeof null undefined true false interface type implements enum readonly',
  ts: 'const let var function return if else for while of in new class extends import from export async await try catch finally throw typeof null undefined true false interface type implements enum readonly string number boolean',
  sql: 'select from where and or not group by order having join left right inner outer full on as limit insert into values update set delete create table index distinct count sum avg min max case when then else end with over partition is null in like desc asc primary key references integer text real begin commit rollback explain query plan union all row_number rank dense_rank lag lead coalesce round date',
  sh: 'docker git sudo cd ls cat echo grep export curl run build compose kubectl',
  docker: 'FROM RUN COPY ADD CMD WORKDIR ENV EXPOSE ENTRYPOINT ARG USER HEALTHCHECK LABEL AS',
  yaml: '',
  json: '',
  http: 'GET POST PUT PATCH DELETE HTTP',
};
function hl(code, lang = 'py') {
  const kw = new Set((KW[lang] || '').split(' '));
  const ci = lang === 'sql' || lang === 'docker';
  const com =
    lang === 'sql'
      ? /^--[^\n]*/
      : lang === 'js' || lang === 'ts' || lang === 'json'
        ? /^\/\/[^\n]*/
        : /^#[^\n]*/;
  let o = '',
    s = code;
  while (s) {
    let m;
    if ((m = s.match(com)) && lang !== 'json') {
      o += `<span class="tc">${esc(m[0])}</span>`;
    } else if ((m = s.match(/^("""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)/))) {
      o += `<span class="ts">${esc(m[0])}</span>`;
    } else if ((m = s.match(/^\b\d+(\.\d+)?\b/))) {
      o += `<span class="tn">${m[0]}</span>`;
    } else if ((m = s.match(/^[A-Za-z_][\w-]*/))) {
      const w = m[0];
      o +=
        kw.has(ci ? w.toLowerCase() : w) || (lang === 'docker' && kw.has(w))
          ? `<span class="tk">${esc(w)}</span>`
          : /^\(/.test(s.slice(w.length))
            ? `<span class="tf">${esc(w)}</span>`
            : esc(w);
    } else {
      m = [s[0]];
      o += esc(s[0]);
    }
    s = s.slice(m[0].length);
  }
  return o;
}
const md = t => {
  const blocks = [];
  t = String(t || '').replace(/```(\w*)\n([\s\S]*?)```/g, (m, l, c) => {
    blocks.push(`<pre class="dk"><code>${hl(c.replace(/\n$/, ''), l || 'py')}</code></pre>`);
    return `\u0000${blocks.length - 1}\u0000`;
  });
  return (
    '<p>' +
    esc(t)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n- /g, '<br>• ')
      .replace(/\n/g, '<br>')
      .replace(/\u0000(\d+)\u0000/g, (m, i) => '</p>' + blocks[i] + '<p>') +
    '</p>'
  );
};
const codeBlock = (c, l) => `<pre class="dk"><code>${hl(c, l)}</code></pre>`;
const glyph = (id, cls = 'dg') => `<svg class="${cls}" viewBox="0 0 22 22"><use href="#${id}"/></svg>`;
