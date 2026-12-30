"""JavaScript and TypeScript track."""

from .dsl import L, T, blank, bug, code, flash, learn, match, mcq, order, typ

JS = dict(
    id="js",
    name="JavaScript & TypeScript",
    icon="d-js",
    color="#EAB308",
    lang="js",
    nodes=["javascript--typescript", "javascript", "nodejs", "react", "frontend-skills"],
    blurb="Modern JavaScript that runs and is tested in your browser: data shaping, async, error handling. Then the TypeScript types that keep client codebases sane.",
    why="Client frontends, Node services, webhook handlers and most internal tools are JS or TS. You will read it on day one even if you write Python.",
    deeper=[
        ["javascript.info (the modern tutorial)", "https://javascript.info/", "docs"],
        ["TypeScript Handbook", "https://www.typescriptlang.org/docs/handbook/intro.html", "docs"],
        [
            "The Complete JavaScript Course (Udemy)",
            "https://www.udemy.com/course/the-complete-javascript-course/",
            "course",
        ],
        ["MDN JavaScript Guide", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", "docs"],
        ["Exercism JavaScript track", "https://exercism.org/tracks/javascript", "practice"],
    ],
    lessons=[
        L(
            "js1",
            "JavaScript essentials",
            "const and let, templates, arrow functions, strict equality.",
            "Reading a client's Node service or React app starts with these four ideas.",
            [
                learn(
                    "The modern basics",
                    'Use `const` by default and `let` when you reassign; never `var`. Template literals use backticks with `${expr}`. Arrow functions look like `(a, b) => a + b`.\n\nAlways compare with `===`: `==` converts types first, so `"0" == 0` is true.',
                    'const client = "Helix";\nlet seats = 1200;\nconst cost = (n, price = 4.5) => n * price;\nconsole.log(`${client}: $${cost(seats).toFixed(2)}`);\nconsole.log("5" + 3, "5" - 3, 0 == "0", 0 === "0");',
                    lang="js",
                    run=True,
                ),
                mcq(
                    'What do `"5" + 3` and `"5" - 3` give?',
                    ['`"53"` and `2`', "`8` and `2`", '`"53"` and `"2"`', "Error"],
                    0,
                    "`+` with a string concatenates, and `-` converts to numbers. Parse inputs explicitly with `Number()`.",
                ),
                code(
                    "Format money",
                    'Write `formatUSD(n)` returning strings like `"$1,234.50"` (two decimals, thousands separators). Negative numbers look like `"-$5.00"`.',
                    "function formatUSD(n) {\n  \n}\n",
                    'function formatUSD(n) {\n  const s = Math.abs(n).toFixed(2).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");\n  return (n < 0 ? "-$" : "$") + s;\n}',
                    [
                        T("formatUSD(1234.5)", '"$1,234.50"'),
                        T("formatUSD(0)", '"$0.00"'),
                        T("formatUSD(-5)", '"-$5.00"'),
                        T("formatUSD(1000000)", '"$1,000,000.00"'),
                    ],
                    [
                        "`Math.abs(n).toFixed(2)` handles the decimals.",
                        'Insert commas with a regex, or use `toLocaleString("en-US", {minimumFractionDigits: 2})`.',
                    ],
                ),
                blank(
                    "Arrow function returning a greeting.",
                    "const greet = (name) ___ `Hello, ___{name}`;",
                    ["=>", "->", "$", "#"],
                    ["=>", "$"],
                    "Arrow plus template literal.",
                    lang="js",
                ),
                flash("`==` vs `===`?", "`===` compares value and type with no conversion. Always use it."),
            ],
        ),
        L(
            "js2",
            "Arrays and objects",
            "map, filter, reduce, destructuring and spread.",
            "Most frontend and Node code is reshaping arrays of objects from one API format to another.",
            [
                learn(
                    "Transform, don't mutate",
                    "`arr.map(f)` transforms each item, `filter` keeps some, and `reduce((acc, x) => …, init)` folds the array into one value. Destructuring pulls fields out (`const {id, status} = order`), and spread copies (`{...a, b: 2}`, `[...xs, y]`).",
                    'const orders = [{id: 1, status: "paid", amount: 120}, {id: 2, status: "pending", amount: 40}];\nconst paid = orders.filter(o => o.status === "paid").map(o => o.amount);\nconst total = orders.reduce((s, o) => s + o.amount, 0);\nconst {id, ...rest} = orders[0];\nconsole.log(paid, total, id, rest);',
                    lang="js",
                    run=True,
                ),
                code(
                    "Summarise orders",
                    "Write `summarize(orders)` returning `{count, total, byStatus}` where byStatus maps each status to its count. The total is a sum of amounts.",
                    "function summarize(orders) {\n  \n}\n",
                    "function summarize(orders) {\n  const byStatus = {};\n  let total = 0;\n  for (const o of orders) {\n    byStatus[o.status] = (byStatus[o.status] || 0) + 1;\n    total += o.amount;\n  }\n  return { count: orders.length, total, byStatus };\n}",
                    [
                        T(
                            'summarize([{status: "paid", amount: 10}, {status: "paid", amount: 5}, {status: "refunded", amount: 2}])',
                            "({count: 3, total: 17, byStatus: {paid: 2, refunded: 1}})",
                        ),
                        T("summarize([])", "({count: 0, total: 0, byStatus: {}})"),
                    ],
                    ["A `for…of` loop, or `reduce`.", "`(byStatus[s] || 0) + 1` increments safely."],
                ),
                code(
                    "Pick fields",
                    "Write `pick(obj, keys)` returning a new object with only those keys (skip missing ones). Don't mutate obj.",
                    "function pick(obj, keys) {\n  \n}\n",
                    "function pick(obj, keys) {\n  return Object.fromEntries(keys.filter(k => k in obj).map(k => [k, obj[k]]));\n}",
                    [
                        T('pick({a: 1, b: 2, c: 3}, ["a", "c"])', "({a: 1, c: 3})"),
                        T('pick({a: 1}, ["z"])', "({})"),
                        {
                            "x": 'const o = {a: 1}; pick(o, ["a"]).a = 9; if (o.a !== 1) throw new Error("mutated input")',
                            "n": "does not mutate the input",
                        },
                    ],
                ),
                mcq(
                    "What does `[1, 2, 3].map(x => x * 2).filter(x => x > 2)` return?",
                    ["`[4, 6]`", "`[2, 4, 6]`", "`[6]`", "`[3]`"],
                    0,
                    "Map first gives [2, 4, 6], then the filter keeps the values above 2.",
                ),
            ],
        ),
        L(
            "js3",
            "Async JavaScript",
            "Promises, async/await, Promise.all and timeouts.",
            "Every Node integration awaits something. Forgetting an await, or awaiting in a loop, is how 30-second endpoints happen.",
            [
                learn(
                    "Await the waiting",
                    "A Promise is a future value. `async` functions return Promises, and `await` pauses until one settles. `Promise.all([...])` runs things in parallel and rejects if any fails; `Promise.allSettled` never rejects. `Promise.race` takes whichever settles first, which is how you build timeouts.",
                    'const sleep = (ms) => new Promise(r => setTimeout(r, ms));\nasync function getOrder(id) { await sleep(50); return {id, status: "paid"}; }\nconst t0 = Date.now();\nconst all = await Promise.all([1, 2, 3].map(getOrder));\nconsole.log(all.length, "orders in", Date.now() - t0, "ms (parallel)");',
                    lang="js",
                    run=True,
                ),
                code(
                    "Fetch them all",
                    "Write `async function fetchAll(ids, fetchOne)` that calls `fetchOne(id)` for every id **in parallel** and returns the results in the same order.",
                    "async function fetchAll(ids, fetchOne) {\n  \n}\n",
                    "async function fetchAll(ids, fetchOne) {\n  return Promise.all(ids.map(fetchOne));\n}",
                    [
                        T("fetchAll([1, 2, 3], async id => id * 10)", "[10, 20, 30]"),
                        {
                            "x": 'let live = 0, peak = 0; const f = async id => { live++; peak = Math.max(peak, live); await new Promise(r => setTimeout(r, 20)); live--; return id }; await fetchAll([1, 2, 3, 4], f); if (peak < 4) throw new Error("ran sequentially (peak concurrency " + peak + ")")',
                            "n": "runs in parallel",
                        },
                    ],
                ),
                code(
                    "Timeout",
                    'Write `withTimeout(promise, ms)` that resolves like `promise`, or rejects with `new Error("timeout")` if it takes longer than `ms`.',
                    "function withTimeout(promise, ms) {\n  \n}\n",
                    'function withTimeout(promise, ms) {\n  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);\n}',
                    [
                        T("withTimeout(Promise.resolve(7), 50)", "7"),
                        T(
                            "withTimeout(new Promise(r => setTimeout(() => r(1), 200)), 20).catch(e => e.message)",
                            '"timeout"',
                        ),
                    ],
                    ["`Promise.race` with a Promise that rejects after `ms`."],
                ),
                bug(
                    "This takes 10× longer than it should. Which line?",
                    "async function loadAll(ids) {\n  const out = [];\n  for (const id of ids) out.push(await fetchOrder(id));\n  return out;\n}",
                    2,
                    "Awaiting inside the loop runs the calls one at a time. Use `Promise.all(ids.map(fetchOrder))`, with a concurrency cap for big lists.",
                    fix="return Promise.all(ids.map(fetchOrder));",
                    lang="js",
                ),
            ],
            node=["javascript--typescript", "javascript"],
        ),
        L(
            "js4",
            "JSON, fetch and errors",
            "Call APIs safely and fail clearly.",
            "The client's frontend shows a blank screen because one API call returned HTML instead of JSON. Defensive fetch code prevents that.",
            [
                learn(
                    "fetch does not throw on 404",
                    "`const res = await fetch(url, {method, headers, body: JSON.stringify(data)})`. A 404 or 500 **does not throw**, so check `res.ok` or `res.status` yourself. Then call `await res.json()`. Wrap the call in try/catch for network errors and bad JSON.",
                    'async function getJSON(url) {\n  const res = await fetch(url, { headers: { Accept: "application/json" } });\n  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);\n  return res.json();\n}',
                    lang="js",
                ),
                bug(
                    "Which line lets a 500 error slip through as if it worked?",
                    "async function getUser(id) {\n  const res = await fetch(`/api/users/${id}`);\n  const data = await res.json();\n  return data.user;\n}",
                    1,
                    "fetch resolves on HTTP errors. Without checking `res.ok`, you parse an error body and return undefined.",
                    fix="if (!res.ok) throw new Error(`HTTP ${res.status}`);",
                    lang="js",
                ),
                code(
                    "Safe parse",
                    'Write `safeParse(str)` returning `{ok: true, value}` for valid JSON, or `{ok: false, error: "<message>"}` when it is invalid. Never throw.',
                    "function safeParse(str) {\n  \n}\n",
                    "function safeParse(str) {\n  try {\n    return { ok: true, value: JSON.parse(str) };\n  } catch (e) {\n    return { ok: false, error: e.message };\n  }\n}",
                    [
                        T("safeParse('{\"a\":1}')", "({ok: true, value: {a: 1}})"),
                        T('safeParse("<html>").ok', "false"),
                        T('typeof safeParse("{").error', '"string"'),
                    ],
                ),
                code(
                    "Retry fetch",
                    'Write `async function retryFetch(doFetch, attempts)`: `doFetch()` resolves to `{ok, status, data}`. Return `data` when ok. Retry (up to attempts calls in total) only if the status is 429 or ≥ 500; otherwise throw `Error("HTTP " + status)` at once. After the last attempt, throw too.',
                    "async function retryFetch(doFetch, attempts) {\n  \n}\n",
                    'async function retryFetch(doFetch, attempts) {\n  let last;\n  for (let i = 0; i < attempts; i++) {\n    const r = await doFetch();\n    if (r.ok) return r.data;\n    last = r.status;\n    if (!(r.status === 429 || r.status >= 500)) throw new Error("HTTP " + r.status);\n  }\n  throw new Error("HTTP " + last);\n}',
                    [
                        {
                            "x": 'const seq = [{ok: false, status: 503}, {ok: true, status: 200, data: 42}]; let i = 0; const v = await retryFetch(async () => seq[i++], 3); if (v !== 42) throw new Error("got " + v)',
                            "n": "retries a 503",
                        },
                        {
                            "x": 'let n = 0; try { await retryFetch(async () => { n++; return {ok: false, status: 404} }, 5); throw new Error("no throw") } catch (e) { if (e.message !== "HTTP 404" || n !== 1) throw new Error("bad: " + e.message + " after " + n) }',
                            "n": "does not retry a 404",
                        },
                    ],
                ),
            ],
        ),
        L(
            "js5",
            "TypeScript essentials",
            "Types, interfaces, unions, generics and narrowing.",
            "Most client codebases are TypeScript. Its types are the documentation, and they catch your bugs before the client's CI does.",
            [
                learn(
                    "Types describe the shape",
                    '```ts\ninterface Order { id: string; status: "paid" | "pending" | "refunded"; amount: number; note?: string }\nfunction total(orders: Order[]): number { return orders.reduce((s, o) => s + o.amount, 0) }\nfunction first<T>(xs: T[]): T | undefined { return xs[0] }\n```\nUnions (`"paid" | "pending"`) restrict values, and `?` marks optional fields. Generics (`<T>`) keep types flowing through functions, and **narrowing** (`if (typeof x === "string")`) refines a union.',
                    tip="TS types disappear at runtime. Validate external data (API responses) with a schema library such as zod.",
                ),
                bug(
                    "Which line will TypeScript reject?",
                    'interface Order { id: string; status: "paid" | "pending"; amount: number }\nconst o: Order = { id: "ord_1", status: "paid", amount: 10 };\no.status = "shipped";\nconsole.log(o.amount.toFixed(2));',
                    2,
                    '"shipped" is not in the union, so TS catches the typo at compile time.',
                    fix='o.status = "pending";',
                    lang="ts",
                ),
                blank(
                    "Make `note` optional and `status` limited.",
                    'interface Ticket {\n  id: number;\n  status: "open" ___ "closed";\n  note___: string;\n}',
                    ["|", "&", "?", "!"],
                    ["|", "?"],
                    "`|` makes a union and `?` marks an optional property.",
                    lang="ts",
                ),
                mcq(
                    '`function first<T>(xs: T[]): T | undefined`. What does `first(["a", "b"])` have as its type?',
                    ["`string | undefined`", "`any`", "`T`", "`string[]`"],
                    0,
                    "T is inferred as string. Generics keep the precise type flowing through.",
                ),
                mcq(
                    "An API returns JSON you have typed as `Order`. Does TS check the real response at runtime?",
                    [
                        "No; types are erased, so validate it with a schema (for example zod)",
                        "Yes, always",
                        "Only in strict mode",
                        "Only for interfaces",
                    ],
                    0,
                    "TS trusts your annotations. External data must be validated at the boundary.",
                ),
                match(
                    "Match the TS feature.",
                    [
                        ["`a | b`", "union: one or the other"],
                        ["`prop?:`", "optional property"],
                        ["`<T>`", "generic type parameter"],
                        ["`as const`", "literal, read-only types"],
                    ],
                ),
            ],
        ),
        L(
            "js6",
            "Node.js and npm",
            "Projects, scripts, modules and environment.",
            "You clone the client's Node service. `package.json` tells you how to install it, run it, test it and what it depends on.",
            [
                learn(
                    "package.json is the map",
                    '`npm install` installs dependencies (`npm ci` for clean, lockfile-exact installs in CI). `scripts` define the commands: `npm run dev`, `npm test`.\n\n`"type": "module"` enables ESM (`import x from "y"`); otherwise it is CommonJS (`require`). Read config from `process.env.API_KEY`.',
                    '{\n  "name": "helix-webhooks",\n  "type": "module",\n  "scripts": { "dev": "node --watch src/index.js", "test": "node --test" },\n  "dependencies": { "zod": "^3.23.8" }\n}',
                    lang="json",
                ),
                mcq(
                    "In CI, `npm install` vs `npm ci`?",
                    [
                        "`npm ci` installs exactly what the lockfile says and fails if it is out of sync",
                        "They are identical",
                        "`npm ci` is for production only",
                        "`npm install` is faster always",
                    ],
                    0,
                    "Reproducible installs are as important in JS as pinned requirements are in Python.",
                ),
                typ(
                    "Add the `zod` package to the project.",
                    ["npm install zod", "npm i zod", "npm add zod", "pnpm add zod", "yarn add zod"],
                    "It is saved to dependencies and the lockfile.",
                    prompt="$",
                ),
                order(
                    "Onboard a client Node repo.",
                    [
                        "git clone <repo>",
                        "cat package.json",
                        "npm ci",
                        "cp .env.example .env",
                        "npm test",
                        "npm run dev",
                    ],
                    "Read the map first, install exactly, configure, verify, run.",
                    lang="sh",
                ),
                flash(
                    "How do you read an env var in Node?",
                    "`process.env.NAME`. It is undefined if unset, so validate it at startup.",
                ),
            ],
        ),
    ],
    boss=dict(
        t="Ship the webhook handler",
        client="Helix Logistics · platform team",
        who="Ivan (Helix platform)",
        time=720,
        xp=340,
        brief="Helix's carrier sends webhooks for shipment events. The handler must validate, route by type, and never process the same event twice. Retries happen constantly.",
        open="carrier webhooks go live tomorrow. they retry aggressively and sometimes send garbage. can you write the handler?",
        pings=[
            [
                150,
                "Ivan (Helix platform)",
                "events look like {id, type, data}. types: shipment.delayed, shipment.delivered",
            ],
            [
                450,
                "Ivan (Helix platform)",
                "please make sure duplicates are no-ops, last vendor double-emailed customers",
            ],
            [640, "Ivan (Helix platform)", "going into a meeting, ping me when tests are green"],
        ],
        steps=[
            code(
                "Validate the event",
                'Write `validate(evt)` returning an array of error strings: `"id"` if `evt.id` is not a non-empty string, `"type"` if `evt.type` is not one of `"shipment.delayed"` or `"shipment.delivered"`, and `"data"` if `evt.data` is not an object (null and arrays count as invalid). An empty array means valid.',
                "function validate(evt) {\n  \n}\n",
                'function validate(evt) {\n  const e = [];\n  if (!evt || typeof evt.id !== "string" || !evt.id) e.push("id");\n  if (!evt || !["shipment.delayed", "shipment.delivered"].includes(evt.type)) e.push("type");\n  if (!evt || typeof evt.data !== "object" || evt.data === null || Array.isArray(evt.data)) e.push("data");\n  return e;\n}',
                [
                    T('validate({id: "e1", type: "shipment.delayed", data: {}})', "[]"),
                    T('validate({id: "", type: "x", data: null})', '["id", "type", "data"]'),
                    T('validate({id: "e2", type: "shipment.delivered", data: []})', '["data"]'),
                ],
            ),
            code(
                "Handle it exactly once",
                'Write `handleEvent(evt, seen)`. `seen` is a Set of processed ids. Return:\n- `{status: 400, errors}` if validation fails (use your validate, provided below)\n- `{status: 200, action: "duplicate"}` if `evt.id` is in seen\n- otherwise add the id to seen and return `{status: 200, action: "notify_customer"}` for delayed, or `{status: 200, action: "close_shipment"}` for delivered.',
                'function validate(evt) {\n  const e = [];\n  if (!evt || typeof evt.id !== "string" || !evt.id) e.push("id");\n  if (!evt || !["shipment.delayed", "shipment.delivered"].includes(evt.type)) e.push("type");\n  if (!evt || typeof evt.data !== "object" || evt.data === null || Array.isArray(evt.data)) e.push("data");\n  return e;\n}\n\nfunction handleEvent(evt, seen) {\n  \n}\n',
                'function validate(evt) {\n  const e = [];\n  if (!evt || typeof evt.id !== "string" || !evt.id) e.push("id");\n  if (!evt || !["shipment.delayed", "shipment.delivered"].includes(evt.type)) e.push("type");\n  if (!evt || typeof evt.data !== "object" || evt.data === null || Array.isArray(evt.data)) e.push("data");\n  return e;\n}\n\nfunction handleEvent(evt, seen) {\n  const errors = validate(evt);\n  if (errors.length) return { status: 400, errors };\n  if (seen.has(evt.id)) return { status: 200, action: "duplicate" };\n  seen.add(evt.id);\n  return { status: 200, action: evt.type === "shipment.delayed" ? "notify_customer" : "close_shipment" };\n}',
                [
                    {
                        "x": 'const s = new Set(); const a = handleEvent({id: "e1", type: "shipment.delayed", data: {}}, s); const b = handleEvent({id: "e1", type: "shipment.delayed", data: {}}, s); if (a.action !== "notify_customer" || b.action !== "duplicate") throw new Error(JSON.stringify([a, b]))',
                        "n": "second delivery of the same event is a no-op",
                    },
                    T(
                        'handleEvent({id: "e9", type: "shipment.delivered", data: {}}, new Set())',
                        '({status: 200, action: "close_shipment"})',
                    ),
                    T('handleEvent({id: "e3", type: "nope", data: {}}, new Set()).status', "400"),
                    {
                        "x": 'const s = new Set(); handleEvent({id: "", type: "nope", data: 1}, s); if (s.size) throw new Error("invalid events must not be recorded as seen")',
                        "n": "invalid events are not marked as seen",
                    },
                ],
            ),
        ],
    ),
)
