/* Python: Pyodide in a worker, so an endless loop in student code cannot freeze the page */
const PYURL = new URL('py/', location.href).href;
let pyWorker = null;
let pyReady = null; // promise while Python is starting or running
let pyState = 'idle'; // idle | loading | ready | fail
let pyError = '';
let pyNextId = 0;
const pyPending = {}; // request id -> callback

/* Runs inside the worker. Turned into source text below, so it must not use anything from outside. */
function pyWorkerMain(base, grader) {
  importScripts(base + 'pyodide.js', base + 'stdlib.js');
  let py;
  const boot = (async () => {
    // The standard library ships as base64 in a .js file, because artifact hosting serves no .zip.
    const bytes = Uint8Array.from(atob(self.PY_STDLIB), c => c.charCodeAt(0));
    self.PY_STDLIB = null;
    py = await loadPyodide({ indexURL: base, stdLibURL: URL.createObjectURL(new Blob([bytes])) });
    py.runPython(grader);
    postMessage({ ready: true });
  })();
  boot.catch(e => postMessage({ fatal: String((e && e.message) || e) }));
  onmessage = async ({ data }) => {
    try {
      await boot;
      const run = py.globals.get('_run');
      const result = run(py.toPy(data));
      postMessage({ id: data.id, res: result.toJs({ dict_converter: Object.fromEntries }) });
      result.destroy();
      run.destroy();
    } catch (e) {
      const text = String((e && e.message) || e);
      postMessage({ id: data.id, res: { error: text.split('\n').slice(-3).join('\n') } });
    }
  };
}

function pyStart(timeout) {
  return new Promise((resolve, reject) => {
    const source = `(${pyWorkerMain})(${JSON.stringify(PYURL)}, ${JSON.stringify(PYHELP)})`;
    const worker = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
    const fail = message => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(message));
    };
    const timer = setTimeout(() => fail('download timed out'), timeout);
    worker.onerror = e => {
      e.preventDefault();
      fail(e.message || 'worker could not start');
    };
    worker.onmessage = ({ data }) => {
      if (data.fatal) return fail(data.fatal);
      if (data.ready) {
        clearTimeout(timer);
        pyWorker = worker;
        return resolve(true);
      }
      const done = pyPending[data.id];
      delete pyPending[data.id];
      if (done) done(data.res);
    };
  });
}

function pyBoot() {
  if (pyReady) return pyReady;
  if (pyState === 'fail') return Promise.reject(new Error(pyError));
  pyState = 'loading';
  pyReady = (async () => {
    try {
      await pyStart(90000);
      pyState = 'ready';
    } catch (e) {
      pyState = 'fail';
      pyError = e.message;
      throw e;
    }
  })();
  pyReady.catch(() => {
    pyReady = null;
  });
  return pyReady;
}

DJ.pyRetry = () => {
  pyState = 'idle';
  pyReady = null;
  pyError = '';
};

async function pyRun(req, ms = 12000) {
  await pyBoot();
  const id = ++pyNextId;
  return new Promise(res => {
    const t = setTimeout(() => {
      delete pyPending[id];
      try {
        pyWorker.terminate();
      } catch {}
      pyWorker = null;
      pyReady = null;
      pyState = 'idle';
      res({
        error: `TimeoutError: your code ran longer than ${ms / 1000}s (an infinite loop?). Python was restarted.`,
        results: [],
      });
    }, ms);
    pyPending[id] = r => {
      clearTimeout(t);
      res(r);
    };
    pyWorker.postMessage({ ...req, id });
  });
}
