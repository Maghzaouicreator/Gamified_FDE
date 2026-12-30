/* curl against a fake internet */
class HttpSim extends ShellSim {
  c_curl(x) {
    const { fl, pos, val } = this.flags(x, 'X,H,d,data,header,request,o,w,u');
    const url = pos[0];
    if (!url) return this.err("curl: try 'curl --help' for more information", 2);
    const hdr = {};
    const hs = [];
    for (let i = 0; i < x.length; i++) if (x[i] === '-H' || x[i] === '--header') hs.push(x[i + 1]);
    for (const h of hs) {
      const [k, ...v] = h.split(':');
      hdr[k.trim().toLowerCase()] = v.join(':').trim();
    }
    const body = val.d ?? val.data ?? null;
    const m = (val.X || val.request || (body != null ? 'POST' : 'GET')).toUpperCase();
    this.curls = (this.curls || []).concat({ url, m, hdr, body });
    const r = this.http(m, url, hdr, body);
    if (r.err) return this.err('curl: ' + r.err, 7);
    const head =
      `HTTP/1.1 ${r.s} ${{ 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' }[r.s] || ''}\n` +
      Object.entries({ 'content-type': 'application/json', ...(r.h || {}) })
        .map(([k, v]) => k + ': ' + v)
        .join('\n');
    const b = typeof r.b === 'string' ? r.b : JSON.stringify(r.b, null, 2);
    this.lastStatus = r.s;
    if (fl.has('I')) return head;
    return { out: (fl.has('i') ? head + '\n\n' : '') + b, code: fl.has('f') && r.s >= 400 ? 22 : 0 };
  }
  http(m, url, hdr, body) {
    let u;
    try {
      u = new URL(url.includes('://') ? url : 'http://' + url);
    } catch {
      return { err: '(3) URL using bad/illegal format' };
    }
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '0.0.0.0') {
      const port = +(u.port || 80);
      const svc = Object.values(this.services).find(s => s.port === port);
      if (svc)
        return svc.up
          ? { s: svc.status || 200, b: svc.body || { status: 'ok' } }
          : { err: `(7) Failed to connect to localhost port ${port} after 0 ms: Couldn't connect to server` };
      const c = this.dk.cs.find(c => c.status === 'running' && c.ports.some(([h]) => +h === port));
      if (!c)
        return {
          err: `(7) Failed to connect to localhost port ${port} after 0 ms: Couldn't connect to server`,
        };
      const cp = +c.ports.find(([h]) => +h === port)[1];
      return this.reply(c, cp, u.pathname);
    }
    const eps = this.api.filter(e => {
      const re = new RegExp(
        '^' +
          e.u
            .replace(/[.?]/g, '\\$&')
            .replace(/\\\?/g, '\\?')
            .replace(/\{\w+\}/g, '[^/?]+') +
          '$',
      );
      return re.test(u.origin + u.pathname) || re.test(u.origin + u.pathname + u.search);
    });
    if (!eps.length) {
      if (this.api.some(e => e.u.startsWith(u.origin)))
        return { s: 404, b: { error: 'not_found', message: `No route for ${u.pathname}` } };
      return { err: `(6) Could not resolve host: ${u.hostname}` };
    }
    const e = eps.find(e => (e.m || 'GET') === m);
    if (!e) return { s: 405, b: { error: 'method_not_allowed', allowed: eps.map(e => e.m || 'GET') } };
    this.apiCalls++;
    if (e.auth) {
      const a = hdr['authorization'] || (e.authHeader ? hdr[e.authHeader.toLowerCase()] : '');
      if (!a) return { s: 401, b: { error: 'unauthorized', message: 'Missing Authorization header' } };
      if (a !== e.auth)
        return {
          s: 403,
          b: { error: 'forbidden', message: 'API key is invalid or lacks the scope for this resource' },
        };
    }
    if (e.rate && (e.n = (e.n || 0) + 1) > e.rate)
      return {
        s: 429,
        h: { 'retry-after': '2' },
        b: { error: 'rate_limited', message: 'Slow down. Retry after 2 seconds.' },
      };
    if (e.json) {
      if (!/json/.test(hdr['content-type'] || ''))
        return {
          s: 415,
          b: { error: 'unsupported_media_type', message: 'Send Content-Type: application/json' },
        };
      let d;
      try {
        d = JSON.parse(body || '');
      } catch {
        return { s: 400, b: { error: 'bad_request', message: 'Body is not valid JSON' } };
      }
      const miss = e.json.filter(k => d[k] === undefined);
      if (miss.length) return { s: 422, b: { error: 'validation_error', missing: miss } };
      return { s: e.s || 201, b: typeof e.b === 'function' ? e.b(d) : { ...e.b, ...d } };
    }
    return { s: e.s || 200, b: e.b, h: e.h };
  }
}
