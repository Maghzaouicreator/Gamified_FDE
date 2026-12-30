/* Parsing helpers shared by the simulator: shell tokens, YAML, jq, diffs */
const C = { g: '\x1bg', r: '\x1br', y: '\x1by', b: '\x1bb', d: '\x1bd', m: '\x1bm', o: '\x1b0' };
const HOME = '/home/fde';
const hex = n => Array.from({ length: n }, () => '0123456789abcdef'[(Math.random() * 16) | 0]).join('');
const pad = (s, n) => String(s).padEnd(n);
const human = b =>
  b >= 1e9
    ? (b / 1e9).toFixed(1) + 'G'
    : b >= 1e6
      ? (b / 1e6).toFixed(1) + 'M'
      : b >= 1e3
        ? (b / 1e3).toFixed(1) + 'K'
        : b + 'B';
const globRe = g =>
  new RegExp(
    '^' +
      g
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.') +
      '$',
  );
function lcsDiff(a, b) {
  a = a.split('\n');
  b = b.split('\n');
  const n = a.length,
    m = b.length;
  const T = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const o = [];
  let i = 0,
    j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      o.push(' ' + a[i]);
      i++;
      j++;
    } else if (j < m && (i >= n || T[i][j + 1] >= T[i + 1][j])) {
      o.push(C.g + '+' + b[j] + C.o);
      j++;
    } else {
      o.push(C.r + '-' + a[i] + C.o);
      i++;
    }
  }
  return o;
}
function tokenize(line, env) {
  const out = [];
  let cur = '',
    q = null,
    has = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === q) {
        q = null;
        continue;
      }
      if (ch === '$' && q === '"') {
        const m = line.slice(i + 1).match(/^\{?(\w+)\}?/);
        if (m) {
          cur += env[m[1]] ?? '';
          i += m[0].length;
          continue;
        }
      }
      cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      q = ch;
      has = true;
      continue;
    }
    if (ch === '$') {
      const m = line.slice(i + 1).match(/^\{?(\w+)\}?/);
      if (m) {
        cur += env[m[1]] ?? '';
        i += m[0].length;
        has = true;
        continue;
      }
    }
    if (/\s/.test(ch)) {
      if (cur || has) {
        out.push(cur);
        cur = '';
        has = false;
      }
      continue;
    }
    if ((ch === '|' || ch === '>' || ch === '&' || ch === ';') && !q) {
      if (cur || has) {
        out.push(cur);
        cur = '';
        has = false;
      }
      if (ch === '>' && line[i + 1] === '>') {
        out.push({ op: '>>' });
        i++;
      } else if (ch === '&' && line[i + 1] === '&') {
        out.push({ op: '&&' });
        i++;
      } else if (ch === '|' && line[i + 1] === '|') {
        out.push({ op: '||' });
        i++;
      } else out.push({ op: ch });
      continue;
    }
    cur += ch;
  }
  if (cur || has) out.push(cur);
  return out;
}
function yaml(src) {
  const lines = src
    .replace(/\t/g, '  ')
    .split('\n')
    .map(l => l.replace(/\s+#.*$/, ''))
    .filter(l => l.trim() && !l.trim().startsWith('#'));
  let i = 0;
  const ind = l => l.match(/^ */)[0].length;
  const val = v => {
    v = v.trim();
    if (/^["'].*["']$/.test(v)) return v.slice(1, -1);
    if (/^\[.*\]$/.test(v))
      return v
        .slice(1, -1)
        .split(',')
        .map(x => val(x))
        .filter(x => x !== '');
    if (/^-?\d+(\.\d+)?$/.test(v)) return +v;
    if (v === 'true') return true;
    if (v === 'false') return false;
    return v;
  };
  function block(d) {
    if (i >= lines.length) return null;
    const first = lines[i].trim();
    if (first.startsWith('- ') || first === '-') {
      const arr = [];
      while (i < lines.length && ind(lines[i]) === d && lines[i].trim().startsWith('-')) {
        const rest = lines[i].trim().slice(1).trim();
        i++;
        if (!rest) {
          arr.push(block(i < lines.length ? ind(lines[i]) : d + 2));
        } else if (/^[\w.-]+:(\s|$)/.test(rest) && !/^\w+:\/\//.test(rest)) {
          const o = {};
          const [k, ...v] = rest.split(':');
          const vv = v.join(':').trim();
          o[k.trim()] = vv ? val(vv) : i < lines.length && ind(lines[i]) > d ? block(ind(lines[i])) : null;
          while (i < lines.length && ind(lines[i]) > d) {
            const n = block(ind(lines[i]));
            if (n && typeof n === 'object') Object.assign(o, n);
            else break;
          }
          arr.push(o);
        } else arr.push(val(rest));
      }
      return arr;
    }
    const o = {};
    while (i < lines.length && ind(lines[i]) === d) {
      const t = lines[i].trim();
      const m = t.match(/^("[^"]+"|'[^']+'|[^:]+):\s*(.*)$/);
      if (!m) {
        i++;
        continue;
      }
      const k = m[1].replace(/^["']|["']$/g, '').trim();
      i++;
      if (m[2] !== '' && m[2] !== '|' && m[2] !== '>') o[k] = val(m[2]);
      else if (i < lines.length && ind(lines[i]) > d) o[k] = block(ind(lines[i]));
      else o[k] = null;
    }
    return o;
  }
  return block(lines.length ? ind(lines[0]) : 0) || {};
}
const envList = e =>
  !e
    ? {}
    : Array.isArray(e)
      ? Object.fromEntries(
          e.map(x => {
            const [k, ...v] = String(x).split('=');
            return [k, v.join('=')];
          }),
        )
      : Object.fromEntries(Object.entries(e).map(([k, v]) => [k, String(v ?? '')]));
function jq(data, f) {
  f = f.trim();
  if (!f || f === '.') return [data];
  const parts = f.split('|').map(s => s.trim());
  let cur = [data];
  for (const p of parts) {
    if (p === 'length') {
      cur = cur.map(x =>
        Array.isArray(x) || typeof x === 'string'
          ? x.length
          : x && typeof x === 'object'
            ? Object.keys(x).length
            : 0,
      );
      continue;
    }
    if (p === 'keys') {
      cur = cur.map(x => Object.keys(x || {}).sort());
      continue;
    }
    const toks = p.match(/\.[\w-]+|\[\d*\]|\./g) || [];
    let next = cur;
    for (const t of toks) {
      if (t === '.') continue;
      const nn = [];
      for (const x of next) {
        if (t === '[]') {
          if (Array.isArray(x)) nn.push(...x);
          else if (x && typeof x === 'object') nn.push(...Object.values(x));
        } else if (t.startsWith('[')) {
          nn.push(x?.[+t.slice(1, -1)] ?? null);
        } else nn.push(x?.[t.slice(1)] ?? null);
      }
      next = nn;
    }
    cur = next;
  }
  return cur;
}
const jfmt = (v, raw) => (raw && typeof v === 'string' ? v : JSON.stringify(v, null, 2));
const IMGS = {
  nginx: { size: 192e6, port: 80, cmd: 'nginx -g daemon off;', kind: 'nginx' },
  python: { size: 130e6, cmd: 'python3', kind: 'exit0' },
  node: { size: 135e6, cmd: 'node', kind: 'exit0' },
  postgres: { size: 438e6, port: 5432, cmd: 'postgres', kind: 'pg' },
  redis: { size: 117e6, port: 6379, cmd: 'redis-server', kind: 'redis' },
  alpine: { size: 7.8e6, cmd: '/bin/sh', kind: 'exit0' },
  ubuntu: { size: 78e6, cmd: '/bin/bash', kind: 'exit0' },
  busybox: { size: 4.3e6, cmd: 'sh', kind: 'exit0' },
  'hello-world': { size: 13e3, cmd: '/hello', kind: 'hello' },
  mysql: { size: 590e6, port: 3306, cmd: 'mysqld', kind: 'mysql' },
};
const baseOf = ref => {
  const r = ref.replace(/^docker\.io\/(library\/)?/, '');
  const n = r.split(':')[0].split('/').pop();
  return IMGS[n] ? n : null;
};
const normImg = ref => (ref.includes(':') ? ref : ref + ':latest');
