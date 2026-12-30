// Runs every SQL and JavaScript reference solution through the same code the app uses.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { dojo, load, read, reps } from './helpers.mjs';

const wasm = fileURLToPath(new URL('../web/py/', import.meta.url));

// sql-wasm.js is CommonJS, but this package is ESM, so evaluate it by hand.
const cjs = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', read('web/py/sql-wasm.js'))(
  cjs,
  cjs.exports,
  createRequire(import.meta.url),
  wasm,
);
const initSqlJs = cjs.exports;

// Just enough of a browser Worker for the JavaScript runner.
class FakeWorker {
  constructor(source) {
    this.self = {};
    const postMessage = data => setImmediate(() => this.onmessage({ data }));
    vm.runInNewContext(source, { self: this.self, postMessage, setTimeout, console: {} });
  }
  postMessage() {
    this.self.onmessage();
  }
  terminate() {}
}
const Blob = class {
  constructor([text]) {
    this.text = text;
  }
};
const fakeUrl = Object.assign(function () {}, { createObjectURL: blob => blob.text });

const stats = { run: 0, pass: 0 };
function runtime({ pyState = 'idle', reply } = {}) {
  return load(['runtime-sql', 'runtime-javascript', 'run-code'], 'runCode', {
    PYURL: wasm,
    window: { initSqlJs },
    initSqlJs,
    DJ: { data: dojo },
    DS: () => ({ stats }),
    Worker: FakeWorker,
    Blob,
    URL: fakeUrl,
    pyState,
    AI: reply ? {} : null,
    LANGN: { py: 'Python', sql: 'SQL', js: 'JavaScript' },
    ask: async () => reply,
    parseJ: JSON.parse,
    pyRun: () => assert.fail('Python must not run here'),
  }).runCode;
}
const runCode = runtime();

for (const { id, lang, rep } of reps().filter(r => r.rep.k === 'code' && ['sql', 'js'].includes(r.lang))) {
  test(`${id} ${rep.t}`, async () => {
    const good = await runCode({ ...rep, lang }, rep.sol);
    assert.ok(good.pass, good.error || JSON.stringify(good.results.filter(r => !r.pass)));
    const starter = await runCode({ ...rep, lang }, rep.starter);
    assert.ok(!starter.pass, 'the starter code already passes');
  });
}

test('when Python cannot start, Claude can still pass or fail an answer', async () => {
  const rep = { k: 'code', lang: 'py', q: 'Add', sol: 'x', tests: [{ c: 'add(1, 2)', e: '3' }] };
  const verdict = pass => JSON.stringify({ out: '', error: '', results: [{ pass, msg: '' }] });
  const passed = await runtime({ pyState: 'fail', reply: verdict(true) })(rep, 'def add(a, b): return a + b');
  assert.equal(passed.pass, true);
  assert.equal(passed.ai, true);
  const failed = await runtime({ pyState: 'fail', reply: verdict(false) })(rep, 'def add(a, b): pass');
  assert.equal(failed.pass, false);
});
