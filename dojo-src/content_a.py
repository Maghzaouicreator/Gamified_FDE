import random
def learn(h, b, code=None, lang=None, run=False, tip=None, db=None):
    r = {'k': 'learn', 'h': h, 'b': b}
    if code: r['code'] = code
    if lang: r['lang'] = lang
    if run: r['run'] = True
    if tip: r['tip'] = tip
    if db: r['db'] = db
    return r
def mcq(q, o, a, e, code=None, lang=None, mono=False):
    r = {'k': 'mcq', 'q': q, 'o': o, 'a': a, 'e': e}
    if code: r['code'] = code
    if lang: r['lang'] = lang
    if mono: r['mono'] = True
    return r
def blank(q, code, bank, ans, e, lang=None):
    r = {'k': 'blank', 'q': q, 'code': code, 'bank': bank, 'ans': ans, 'e': e}
    if lang: r['lang'] = lang
    return r
def order(q, lines, e, extra=None, lang=None):
    r = {'k': 'order', 'q': q, 'lines': lines, 'e': e}
    if extra: r['extra'] = extra
    if lang: r['lang'] = lang
    return r
def bug(q, code, line, e, fix=None, lang=None):
    r = {'k': 'bug', 'q': q, 'code': code, 'line': line, 'e': e}
    if fix: r['fix'] = fix
    if lang: r['lang'] = lang
    return r
def typ(q, a, e, hint=None, show=None, prompt=None, ph=None, code=None, lang=None):
    r = {'k': 'type', 'q': q, 'a': a, 'e': e}
    for k, v in [('hint', hint), ('show', show), ('prompt', prompt), ('ph', ph), ('code', code), ('lang', lang)]:
        if v is not None: r[k] = v
    return r
def code(t, q, starter, sol, tests=None, hints=(), e=None, lang=None, **kw):
    r = {'k': 'code', 't': t, 'q': q, 'starter': starter, 'sol': sol, 'hints': list(hints)}
    if tests is not None: r['tests'] = tests
    if e: r['e'] = e
    if lang: r['lang'] = lang
    r.update(kw)
    return r
def T(c, e, n=None):
    d = {'c': c, 'e': e}
    if n: d['n'] = n
    return d
def X(x, n):
    return {'x': x, 'n': n}
def term(t, q, setup, goals, sol, hints=(), e=None, **kw):
    r = {'k': 'term', 't': t, 'q': q, 'setup': setup, 'goals': goals, 'sol': sol, 'hints': list(hints)}
    if e: r['e'] = e
    r.update(kw)
    return r
def G(t, **kw):
    d = {'t': t}
    if 'not_' in kw: kw['not'] = kw.pop('not_')
    d.update(kw)
    return d
def flash(f, b):
    return {'k': 'flash', 'f': f, 'b': b}
def match(q, pairs, e=None):
    r = {'k': 'match', 'q': q, 'pairs': pairs}
    if e: r['e'] = e
    return r
def explain(q, key, to=None):
    r = {'k': 'explain', 'q': q, 'key': key}
    if to: r['to'] = to
    return r
def L(id, t, goal, field, reps, node=None, deep=None):
    r = {'id': id, 't': t, 'goal': goal, 'field': field, 'reps': reps}
    if node: r['node'] = node
    if deep: r['deep'] = deep
    return r

# ---------------- Helix Logistics sample database ----------------
def helix_sql():
    rnd = random.Random(7)
    cust = [(1, 'Northwind Freight', 'NA', 'Enterprise', '2024-03-12'), (2, 'Blue Harbor Shipping', 'EMEA', 'Enterprise', '2023-11-02'),
            (3, 'Atlas Cold Chain', 'NA', 'Growth', '2025-01-20'), (4, 'Kestrel Parts', 'APAC', 'Starter', '2025-06-01'),
            (5, 'Maple Route Logistics', 'NA', 'Growth', '2024-08-15'), (6, 'Orion Medical Supply', 'EMEA', 'Enterprise', '2024-01-30'),
            (7, 'Sakura Retail Group', 'APAC', 'Enterprise', '2025-02-11'), (8, 'Fjord Fisheries', 'EMEA', 'Starter', '2025-09-09'),
            (9, 'Cactus Freight Co', None, 'Growth', '2025-10-01'), (10, 'Pampas Agro', 'LATAM', 'Growth', '2024-12-05'),
            (11, 'Delta Pharma Freight', 'NA', 'Enterprise', '2023-07-19'), (12, 'Quiet Owl Books', 'NA', 'Starter', '2026-02-14')]
    st = ['paid', 'paid', 'paid', 'paid', 'pending', 'refunded', 'cancelled']
    orders, oid = [], 100
    for c in cust:
        n = {12: 0, 8: 1, 4: 2}.get(c[0], rnd.randint(3, 6))
        for _ in range(n):
            oid += 1
            m = rnd.randint(7, 12)
            d = f"2026-{m:02d}-{rnd.randint(1, 28):02d}"
            base = 9000 if c[3] == 'Enterprise' else 3000 if c[3] == 'Growth' else 800
            orders.append((oid, c[0], d, rnd.choice(st), round(base * rnd.uniform(.4, 2.2), 2)))
    carriers = ['Fastline', 'Polar Express Cargo', 'Route 9', 'BlueSky Air']
    ships, sid = [], 500
    for o in orders:
        if o[3] in ('paid', 'refunded'):
            sid += 1
            delay = rnd.choice([0, 0, 0, 1, 2, 3, 5, 8]) + (3 if carriers[sid % 4] == 'Route 9' else 0)
            dd = None if rnd.random() < .15 else o[2]
            ships.append((sid, o[0], carriers[sid % 4], o[2], dd, delay))
    tickets, tid = [], 900
    for c in cust:
        for _ in range(rnd.randint(0, 3)):
            tid += 1
            sev = rnd.choice(['P1', 'P2', 'P2', 'P3', 'P3'])
            stt = rnd.choice(['open', 'resolved', 'resolved', 'resolved'])
            hrs = None if stt == 'open' else round(rnd.uniform(1, 60), 1)
            tickets.append((tid, c[0], f"2026-{rnd.randint(9, 12):02d}-{rnd.randint(1, 28):02d}", sev, stt, hrs))
    tickets.append((tid + 1, 1, '2026-12-03', 'P1', 'open', None))
    tickets.append((tid + 2, 6, '2026-12-04', 'P1', 'open', None))
    q = lambda v: 'NULL' if v is None else (repr(v) if isinstance(v, (int, float)) else "'" + str(v).replace("'", "''") + "'")
    ins = lambda t, rows: ''.join(f"INSERT INTO {t} VALUES ({', '.join(q(v) for v in r)});\n" for r in rows)
    return ("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, region TEXT, tier TEXT, signed_on TEXT);\n"
            "CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), ordered_on TEXT, status TEXT, amount REAL);\n"
            "CREATE TABLE shipments (id INTEGER PRIMARY KEY, order_id INTEGER REFERENCES orders(id), carrier TEXT, shipped_on TEXT, delivered_on TEXT, delay_days INTEGER);\n"
            "CREATE TABLE tickets (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), opened_on TEXT, severity TEXT, status TEXT, resolved_hours REAL);\n"
            + ins('customers', cust) + ins('orders', orders) + ins('shipments', ships) + ins('tickets', tickets))
HELIX_SCHEMA = """**Helix Logistics** (your client's ops database)
- `customers(id, name, region, tier, signed_on)` tier is Enterprise, Growth or Starter; region can be NULL
- `orders(id, customer_id, ordered_on, status, amount)` status: paid, pending, refunded, cancelled
- `shipments(id, order_id, carrier, shipped_on, delivered_on, delay_days)` delivered_on is NULL while in transit
- `tickets(id, customer_id, opened_on, severity, status, resolved_hours)` severity P1 to P3; resolved_hours is NULL while open
Dates are text like `2026-11-04`."""

# ================= PYTHON =================
PY = dict(id='py', name='Python', icon='d-py', color='#3B82F6', lang='py', nodes=['python', 'dsa--system-design'],
 blurb='From your first f-string to parsing a client\'s messy exports, retry logic and dataclasses. Every exercise runs real Python 3.12 in your browser against hidden tests.',
 why='Python is the glue of FDE work: one-off data fixes on day one, integration scripts in week one, the eval harness and the agent loop after that. If you can\'t write it fluently, you can\'t move at client speed.',
 deeper=[['Python official tutorial', 'https://docs.python.org/3/tutorial/', 'docs'], ['100 Days of Code: The Complete Python Pro Bootcamp (Udemy)', 'https://www.udemy.com/course/100-days-of-code/', 'course'],
         ['Automate the Boring Stuff with Python (free online)', 'https://automatetheboringstuff.com/', 'book'], ['Exercism Python track, with free mentoring', 'https://exercism.org/tracks/python', 'practice'],
         ['Corey Schafer: Python tutorials', 'https://www.youtube.com/@coreyms', 'video']],
 lessons=[
 L('py1', 'Values, variables and f-strings', 'Store values, do arithmetic and print clean status lines.', 'Your first hour at a client usually ends with a script that prints one tidy line per deployment. That line is an f-string.', [
  learn('Python runs top to bottom', 'A **variable** is a name that points at a value. The four types you use every day are `int` (1200), `float` (4.5), `str` ("Helix") and `bool` (True).\n\nAn **f-string** puts values inside text: put `f` before the quotes and wrap expressions in `{}`. After a colon you can format: `{x:,}` adds thousands separators, `{x:.2f}` gives two decimals.',
        'client = "Helix Logistics"\nseats = 1200\ncost_per_seat = 4.5\nmonthly = seats * cost_per_seat\nprint(f"{client}: {seats:,} seats, ${monthly:,.2f}/month")\nprint(type(seats), type(cost_per_seat), type(client))', run=True,
        tip='Press **Run it**. The first run downloads Python into your browser (about 10 MB, once); after that it is instant.'),
  mcq('What does this print?', ['`33`', '`6`', 'TypeError', '`32`'], 0, 'Multiplying a string by an int repeats it. `"3" * 2` is `"33"`. Data from CSV files and forms arrives as strings, so convert with `int()` before doing maths.', code='x = "3"\ny = 2\nprint(x * y)'),
  mcq('`7 / 2` and `7 // 2` give…', ['`3.5` and `3`', '`3` and `3.5`', '`3.5` and `3.5`', '`3` and `3`'], 0, '`/` always returns a float. `//` is floor division and drops the remainder. `%` gives the remainder: `7 % 2` is `1`.'),
  blank('Complete the status line so it prints `Helix renewed for 12.0 months`.', 'client = "Helix"\nmonths_left = 12\nprint(___"{client} renewed for {___:.1f} months")', ['f', 'r', 'months_left', 'months', '%'], ['f', 'months_left'], 'The `f` prefix turns on interpolation, and `:.1f` formats the number with one decimal.'),
  code('Seat invoice line', 'Print exactly this line, computed from the variables (don\'t hard-code the numbers):\n\n`Helix Logistics: 1,200 seats at $4.50 = $5,400.00/month`',
       'client = "Helix Logistics"\nseats = 1200\nprice = 4.5\n\n# print the line here\n', 'client = "Helix Logistics"\nseats = 1200\nprice = 4.5\nprint(f"{client}: {seats:,} seats at ${price:.2f} = ${seats * price:,.2f}/month")',
       [{'out': 'Helix Logistics: 1,200 seats at $4.50 = $5,400.00/month', 'n': 'prints the exact line'}, {'src': r'\{\s*seats', 'n': 'uses the seats variable, not a hard-coded number'}],
       ['Use one f-string. `{seats:,}` gives `1,200`.', 'Money with two decimals and commas: `{value:,.2f}`. The dollar sign is plain text before the braces.']),
  typ('Convert the string `"42"` into an integer. Type the expression.', ['/int\\(\\s*["\']42["\']\\s*\\)/'], '`int()` parses whole numbers, `float()` parses decimals, `str()` goes the other way.', prompt='>>>', show='int("42")'),
  flash('How do you format `1234.5` as `1,234.50` inside an f-string?', '`f"{x:,.2f}"`: the comma adds separators and `.2f` gives two decimals.'),
 ], deep=[['f-string formatting (docs)', 'https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals']]),
 L('py2', 'Lists and loops', 'Index, slice, loop and batch lists of records.', 'Clients hand you lists of ticket IDs, order rows and hostnames. Counting, filtering and batching them is daily work.', [
  learn('Lists hold things in order', 'Lists are written with square brackets. Indexes start at 0, and negative indexes count from the end. **Slicing** `items[a:b]` takes positions a up to but not including b.\n\nLoop with `for x in items:`. Use `enumerate(items)` when you also need the position, and `range(n)` to count.',
        'tickets = ["T-101", "T-102", "T-103", "T-104"]\nprint(tickets[0], tickets[-1])\nprint(tickets[1:3])\ntickets.append("T-105")\nfor i, t in enumerate(tickets, start=1):\n    print(i, t)\nprint(len(tickets), "tickets")', run=True),
  mcq('What does this print?', ['`[20, 30] 50`', '`[20, 30, 40] 50`', '`[10, 20] 40`', '`[20, 30] 10`'], 0, '`nums[1:3]` takes indexes 1 and 2. `nums[-1]` is the last item.', code='nums = [10, 20, 30, 40, 50]\nprint(nums[1:3], nums[-1])'),
  order('Put the lines in order to total only the positive invoice amounts.', ['total = 0', 'for amount in invoices:', '    if amount > 0:', '        total += amount', 'print(total)'], 'Initialise before the loop, test inside it, print after it. Indentation is what puts a line inside the loop.', extra=['    total = 0']),
  bug('This should print every name with its number. Which line is wrong?', 'names = ["ana", "ben", "chen"]\nfor i in range(1, len(names)):\n    print(i, names[i])', 1, '`range(1, …)` starts at 1, so "ana" is skipped. Off-by-one errors like this are the most common loop bug.', fix='for i, name in enumerate(names):'),
  code('Count the failures', 'Write `count_failed(statuses)`: return how many items are `"failed"`, ignoring case and surrounding spaces. `["ok", " FAILED", "failed"]` → `2`.',
       'def count_failed(statuses):\n    # your code\n    pass\n', 'def count_failed(statuses):\n    n = 0\n    for s in statuses:\n        if s.strip().lower() == "failed":\n            n += 1\n    return n',
       [T('count_failed(["ok", " FAILED", "failed"])', '2'), T('count_failed([])', '0'), T('count_failed(["ok", "pending"])', '0'), T('count_failed(["Failed "] * 5)', '5')],
       ['Start a counter at 0 and loop over the list.', 'Clean each item with `s.strip().lower()` before comparing.']),
  code('Batch the IDs', 'APIs often accept at most N ids per call. Write `chunk(items, size)` returning a list of lists, each at most `size` long, in order.\n\n`chunk([1, 2, 3, 4, 5], 2)` → `[[1, 2], [3, 4], [5]]`',
       'def chunk(items, size):\n    pass\n', 'def chunk(items, size):\n    return [items[i:i + size] for i in range(0, len(items), size)]',
       [T('chunk([1, 2, 3, 4, 5], 2)', '[[1, 2], [3, 4], [5]]'), T('chunk([], 3)', '[]'), T('chunk(list(range(6)), 3)', '[[0, 1, 2], [3, 4, 5]]'), T('chunk(["a"], 10)', '[["a"]]')],
       ['`range(0, len(items), size)` gives the start of each batch: 0, size, 2×size…', 'Slice from the start: `items[i:i + size]`.']),
  typ('Add the string `"done"` to the end of the list `steps`.', ['/steps\\.append\\(\\s*["\']done["\']\\s*\\)/'], '`append` adds one item to the end. `extend` adds every item from another list.', prompt='>>>', show='steps.append("done")'),
 ]),
 L('py3', 'Dicts: the JSON of Python', 'Read, count and dig into nested payloads safely.', 'Every API response, config file and webhook you touch at a client turns into dicts and lists the moment you parse it.', [
  learn('Key → value', 'A dict maps keys to values: `{"id": 7, "status": "paid"}`. Read with `d["key"]`, which raises KeyError if the key is missing, or with `d.get("key", default)`, which never does.\n\nLoop with `for k, v in d.items():`. JSON is just dicts and lists nested inside each other.',
        'order = {"id": 7, "status": "paid", "customer": {"name": "Atlas", "tier": "Growth"}}\nprint(order["customer"]["name"])\nprint(order.get("coupon", "none"))\ncounts = {}\nfor s in ["paid", "paid", "refunded"]:\n    counts[s] = counts.get(s, 0) + 1\nprint(counts)', run=True),
  mcq('`user = {"name": "Ana"}`. What does `user["email"]` do?', ['Raises KeyError', 'Returns None', 'Returns ""', 'Adds the key'], 0, 'Square brackets raise on a missing key. `user.get("email")` returns None instead. In integration code, decide on purpose which one you want.'),
  blank('Loop over keys and values together.', 'for key, value in config.___():\n    print(key, "=", value)', ['items', 'keys', 'values', 'entries'], ['items'], '`.items()` yields `(key, value)` pairs, `.keys()` only keys, and `.values()` only values.'),
  code('Count by status', 'Write `count_by_status(orders)` where each order is a dict with a `"status"` key. Return a dict mapping each status to how many orders have it.',
       'def count_by_status(orders):\n    pass\n', 'def count_by_status(orders):\n    out = {}\n    for o in orders:\n        out[o["status"]] = out.get(o["status"], 0) + 1\n    return out',
       [T('count_by_status([{"status": "paid"}, {"status": "paid"}, {"status": "pending"}])', '{"paid": 2, "pending": 1}'), T('count_by_status([])', '{}'), T('count_by_status([{"status": "x", "id": 1}])', '{"x": 1}')],
       ['Start with an empty dict.', '`out[k] = out.get(k, 0) + 1` increments safely.']),
  code('Dig into a webhook', 'A user-sync webhook looks like `{"data": {"users": [{"email": "A@x.com", "active": True}, …]}}`. Write `active_emails(payload)`: the emails of **active** users, lowercased and sorted. Skip users without an email. A payload without `data` or `users` returns `[]`.',
       'def active_emails(payload):\n    pass\n', 'def active_emails(payload):\n    users = payload.get("data", {}).get("users", [])\n    return sorted(u["email"].lower() for u in users if u.get("active") and u.get("email"))',
       [T('active_emails({"data": {"users": [{"email": "B@x.com", "active": True}, {"email": "a@x.com", "active": True}, {"email": "c@x.com", "active": False}]}})', '["a@x.com", "b@x.com"]'),
        T('active_emails({"data": {"users": [{"active": True}]}})', '[]'), T('active_emails({})', '[]')],
       ['Chain `.get()` with defaults: `payload.get("data", {}).get("users", [])`.', 'Keep a user only if `u.get("active") and u.get("email")`.']),
  match('Match the dict method to what it does.', [['`d.get(k, x)`', 'value, or x if missing'], ['`d.items()`', '(key, value) pairs'], ['`d.pop(k)`', 'remove and return'], ['`d.update(o)`', 'merge another dict in']]),
  flash('Safest way to read a key that might not exist?', '`d.get("key", default)` returns the default instead of raising KeyError.'),
 ]),
 L('py4', 'Functions and clean code', 'Write small, testable functions with clear inputs and outputs.', 'Your notebook hack becomes something the client\'s team has to maintain after you leave. Functions with clear inputs and outputs are what make that possible.', [
  learn('Functions are contracts', 'A function takes inputs and **returns** an output. A function without `return` gives back `None`. Give parameters defaults for the common case, and add type hints and a one-line docstring.\n\nA **pure** function only uses its inputs and has no side effects, which makes it easy to test.',
        'def monthly_cost(seats: int, price: float = 4.5, discount: float = 0) -> float:\n    """Monthly bill in dollars after a percentage discount."""\n    return round(seats * price * (1 - discount / 100), 2)\n\nprint(monthly_cost(1200))\nprint(monthly_cost(1200, discount=10))', run=True),
  mcq('What does the second call print?', ['`[\'a\', \'b\']`', '`[\'b\']`', '`[]`', 'Error'], 0, 'Default values are created once, when the function is defined, so the same list is reused on every call. Use `bucket=None` and create the list inside the function.', code='def add(item, bucket=[]):\n    bucket.append(item)\n    return bucket\n\nadd("a")\nprint(add("b"))'),
  bug('This prints `None`. Which line is the problem?', 'def apply_discount(price, pct):\n    discounted = price * (1 - pct / 100)\n\nprint(apply_discount(200, 10))', 1, 'The value is computed but never returned, so the function returns None.', fix='return price * (1 - pct / 100)'),
  code('Normalise phone numbers', 'The client\'s CRM export has phones like `"+1 (514) 555-0199"`, `"514.555.0199"` and `"5145550199"`. Write `normalize_phone(raw)`:\n- keep digits only\n- if there are 11 digits starting with `1`, drop that 1\n- if exactly 10 digits remain, return `"(514) 555-0199"` format\n- otherwise return `None`',
       'def normalize_phone(raw):\n    pass\n', 'def normalize_phone(raw):\n    d = "".join(ch for ch in raw if ch.isdigit())\n    if len(d) == 11 and d[0] == "1":\n        d = d[1:]\n    if len(d) != 10:\n        return None\n    return f"({d[:3]}) {d[3:6]}-{d[6:]}"',
       [T('normalize_phone("+1 (514) 555-0199")', '"(514) 555-0199"'), T('normalize_phone("514.555.0199")', '"(514) 555-0199"'), T('normalize_phone("5145550199")', '"(514) 555-0199"'), T('normalize_phone("555-0199")', 'None'), T('normalize_phone("")', 'None')],
       ['`"".join(ch for ch in raw if ch.isdigit())` keeps only the digits.', 'Slice the 10 digits: `d[:3]`, `d[3:6]`, `d[6:]`.']),
  code('Slugify titles', 'Write `slugify(title)`: lowercase it, turn every run of characters that are not letters or digits into one `-`, and strip `-` from both ends. `"  Q4 Board Deck: FINAL (v2)! "` → `"q4-board-deck-final-v2"`',
       'import re\n\ndef slugify(title):\n    pass\n', 'import re\n\ndef slugify(title):\n    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")',
       [T('slugify("  Q4 Board Deck: FINAL (v2)! ")', '"q4-board-deck-final-v2"'), T('slugify("Hello")', '"hello"'), T('slugify("--a--b--")', '"a-b"'), T('slugify("")', '""')],
       ['`re.sub(pattern, replacement, text)` replaces every match.', 'The pattern `[^a-z0-9]+` matches one or more characters that are not lowercase letters or digits.']),
  explain('What makes a function "pure", and why do FDEs prefer pure functions for data transforms?', 'Same inputs always give the same output; no hidden state, I/O or mutation of inputs. That makes transforms testable, safe to re-run on client data, easy to debug and easy to hand over.', to="a client's engineering manager"),
 ], node='python'),
 L('py5', 'Comprehensions and sorting', 'Filter, transform and rank data in one readable line.', 'Ranking accounts, picking the top offenders, re-keying a list of rows: comprehensions and `sorted(key=…)` do it in one line you can read.', [
  learn('One-line transforms', '`[expr for x in items if cond]` builds a list. `{k: v for …}` builds a dict.\n\n`sorted(items, key=lambda x: …, reverse=True)` sorts by any field. To sort by several fields, return a tuple from the key; negate a number to sort it descending inside that tuple.',
        'deals = [{"name": "Atlas", "value": 40}, {"name": "Orion", "value": 90}, {"name": "Kestrel", "value": 40}]\nbig = [d["name"] for d in deals if d["value"] >= 40]\nby_name = {d["name"]: d["value"] for d in deals}\nranked = sorted(deals, key=lambda d: (-d["value"], d["name"]))\nprint(big)\nprint(by_name)\nprint([d["name"] for d in ranked])', run=True),
  mcq('What does this produce?', ['`[1, 9]`', '`[0, 4, 16]`', '`[1, 3]`', '`[0, 1, 4, 9, 16]`'], 0, '`x % 2` is truthy for odd x, so only 1 and 3 pass, and their squares are 1 and 9.', code='[x * x for x in range(5) if x % 2]'),
  blank('Top three deals by value.', 'top = sorted(deals, key=___ d: d["value"], reverse=___)[:3]', ['lambda', 'def', 'True', 'False'], ['lambda', 'True'], '`reverse=True` puts the largest first, and the slice `[:3]` keeps three.'),
  code('Top customers', 'Write `top_customers(rows, n)`: each row is `{"name": str, "revenue": number}`. Return the names of the top `n` by revenue. If two have the same revenue, the one whose name comes first alphabetically wins.',
       'def top_customers(rows, n):\n    pass\n', 'def top_customers(rows, n):\n    return [r["name"] for r in sorted(rows, key=lambda r: (-r["revenue"], r["name"]))[:n]]',
       [T('top_customers([{"name": "B", "revenue": 5}, {"name": "A", "revenue": 5}, {"name": "C", "revenue": 9}], 2)', '["C", "A"]'), T('top_customers([], 3)', '[]'), T('top_customers([{"name": "X", "revenue": 1}], 5)', '["X"]')],
       ['Sort by a tuple key: `(-r["revenue"], r["name"])`.', 'Then slice and take the names: `[r["name"] for r in …[:n]]`.']),
  code('Index rows by id', 'Write `index_by(rows, key)` returning a dict from `row[key]` to the row. If a key appears twice, the later row wins. Use a dict comprehension.',
       'def index_by(rows, key):\n    pass\n', 'def index_by(rows, key):\n    return {r[key]: r for r in rows}',
       [T('index_by([{"id": 1, "v": "a"}, {"id": 2, "v": "b"}], "id")[2]["v"]', '"b"'), T('index_by([{"id": 1, "v": "a"}, {"id": 1, "v": "z"}], "id")[1]["v"]', '"z"'), T('index_by([], "id")', '{}'), {'src': r'\{[^}]*:[^}]*\bfor\b', 'n': 'uses a dict comprehension'}],
       ['`{r[key]: r for r in rows}`']),
  typ('Write a list comprehension that uppercases every string in `names`.', ['/\\[\\s*(\\w+)\\.upper\\(\\)\\s+for\\s+\\1\\s+in\\s+names\\s*\\]/'], 'This is the shape for every map-style transform: `[f(x) for x in items]`.', prompt='>>>', show='[n.upper() for n in names]'),
  flash('How do you sort by score descending, then name ascending?', '`sorted(rows, key=lambda r: (-r["score"], r["name"]))`'),
 ]),
 L('py6', 'Errors and exceptions', 'Catch the right errors, raise clear ones, retry flaky calls.', 'Client systems fail: VPNs drop, legacy APIs time out, CSVs contain "N/A". Code that handles exactly the failures it expects is what survives production.', [
  learn('Fail loudly, recover narrowly', '`try:` runs risky code. `except SomeError as e:` handles only that error. `else:` runs if nothing failed, and `finally:` always runs.\n\n`raise ValueError("clear message")` signals bad input. Never write a bare `except:` that swallows everything, because it hides the real bug.',
        'def parse_qty(s):\n    try:\n        return int(s)\n    except ValueError:\n        raise ValueError(f"quantity must be a whole number, got {s!r}") from None\n\nfor raw in ["12", "twelve"]:\n    try:\n        print(parse_qty(raw))\n    except ValueError as e:\n        print("skipped:", e)', run=True),
  mcq('A nightly job hits an API that sometimes times out. Which handler is best?', ['`except TimeoutError:` retry with backoff, otherwise let it raise', '`except Exception: pass`', '`except:` and log nothing', 'No try at all'], 0, 'Catch the specific failure you can recover from. Swallowing everything turns a 2-minute outage into a week of silently missing data.'),
  order('Order the retry loop with exponential backoff.', ['for attempt in range(3):', '    try:', '        return call_api()', '    except TimeoutError:', '        time.sleep(2 ** attempt)', 'raise RuntimeError("API still down after 3 tries")'], 'Try, catch only the timeout, wait 1s, 2s, then 4s, and give up loudly after the loop.'),
  code('Parse money', 'Write `parse_amount(s)` for strings like `"$1,234.50"`, `"1234"` or `" 99.9 "`, returning a float. For empty strings or `"N/A"` (any case), raise `ValueError`.',
       'def parse_amount(s):\n    pass\n', 'def parse_amount(s):\n    t = s.strip().replace("$", "").replace(",", "")\n    if not t or t.upper() == "N/A":\n        raise ValueError(f"no amount in {s!r}")\n    return float(t)',
       [T('parse_amount("$1,234.50")', '1234.5'), T('parse_amount(" 99.9 ")', '99.9'), T('parse_amount("1234")', '1234.0'),
        X('try:\n    parse_amount("n/a")\n    raise AssertionError("expected ValueError for n/a")\nexcept ValueError:\n    pass', 'raises ValueError for "n/a"'),
        X('try:\n    parse_amount("  ")\n    raise AssertionError("expected ValueError for blank")\nexcept ValueError:\n    pass', 'raises ValueError for blank')],
       ['Strip spaces, then remove `$` and `,`.', 'Check for empty and `"N/A"` before calling `float()`.']),
  code('Retry wrapper', 'Write `with_retry(fn, attempts)`: call `fn()` and return its result. If it raises `ConnectionError`, try again, up to `attempts` calls in total, then re-raise the last error. Any other exception must raise immediately, without retrying.',
       'def with_retry(fn, attempts):\n    pass\n', 'def with_retry(fn, attempts):\n    for i in range(attempts):\n        try:\n            return fn()\n        except ConnectionError:\n            if i == attempts - 1:\n                raise',
       [X('calls = []\ndef flaky():\n    calls.append(1)\n    if len(calls) < 3:\n        raise ConnectionError("reset")\n    return "ok"\nassert with_retry(flaky, 5) == "ok", "should succeed on the 3rd call"\nassert len(calls) == 3', 'succeeds after two failures'),
        X('n = []\ndef down():\n    n.append(1)\n    raise ConnectionError("down")\ntry:\n    with_retry(down, 4)\n    raise AssertionError("should re-raise")\nexcept ConnectionError:\n    pass\nassert len(n) == 4, f"expected 4 calls, got {len(n)}"', 'gives up after `attempts` calls'),
        X('m = []\ndef bad():\n    m.append(1)\n    raise ValueError("bad input")\ntry:\n    with_retry(bad, 5)\nexcept ValueError:\n    pass\nassert len(m) == 1, "must not retry other errors"', 'does not retry other errors')],
       ['Loop `for i in range(attempts):` with a try inside.', 'In `except ConnectionError:`, re-raise only on the last attempt: `if i == attempts - 1: raise`.']),
  flash('What does `finally` guarantee?', 'Its block runs whether the try succeeded, raised, or returned. Use it to close connections and release locks.'),
 ]),
 L('py7', 'Files, CSV and JSON', 'Turn exports into records and records into clean JSON.', 'The first deliverable at most clients is "take this export and make it usable". That means reading CSV, cleaning it and writing JSON another system can load.', [
  learn('Text in, records out', 'Read files with `with open(path) as f:` so they always close. The `csv` module handles quoting, so use `csv.DictReader` to get one dict per row.\n\n`json.loads(text)` parses a JSON string and `json.dumps(obj)` writes one (`load` and `dump` work on files). In the browser there are no files, so `io.StringIO(text)` makes a string behave like one.',
        'import csv, io, json\nraw = "id,name,amount\\n1,Atlas,120.5\\n2,\\"Orion, Inc\\",99\\n"\nrows = list(csv.DictReader(io.StringIO(raw)))\nprint(rows[1]["name"])\nprint(json.dumps(rows[0]))\nprint(json.loads(\'{"ok": true}\')["ok"])', run=True),
  mcq('You received a JSON **string** from an HTTP response body. Which call parses it?', ['`json.loads(text)`', '`json.load(text)`', '`json.dumps(text)`', '`dict(text)`'], 0, 'The trailing **s** means string. `json.load(f)` reads from a file object.'),
  bug('Which line will crash?', 'import json\nresponse_text = \'{"status": "ok"}\'\ndata = json.load(response_text)\nprint(data["status"])', 2, '`json.load` expects a file-like object; for a string use `json.loads`.', fix='data = json.loads(response_text)'),
  code('CSV to records', 'Write `csv_to_records(text)`: parse CSV text that has a header row, convert the `amount` column to float, and skip rows where `amount` is empty. Return a list of dicts.',
       'import csv, io\n\ndef csv_to_records(text):\n    pass\n', 'import csv, io\n\ndef csv_to_records(text):\n    out = []\n    for row in csv.DictReader(io.StringIO(text)):\n        if not row["amount"].strip():\n            continue\n        row["amount"] = float(row["amount"])\n        out.append(row)\n    return out',
       [T('csv_to_records("id,amount\\n1,10.5\\n2,\\n3,7")', '[{"id": "1", "amount": 10.5}, {"id": "3", "amount": 7.0}]'), T('csv_to_records("id,amount\\n")', '[]'), T('csv_to_records(\'id,name,amount\\n9,"Smith, J",1\')[0]["name"]', '"Smith, J"')],
       ['`csv.DictReader(io.StringIO(text))` yields dicts.', 'Skip with `continue` when `row["amount"].strip()` is empty.']),
  code('Merge configs', 'Write `merge_configs(base_json, override_json)`: both are JSON strings of flat objects. Return a JSON **string** with the override\'s keys winning, keys sorted (`sort_keys=True`).',
       'import json\n\ndef merge_configs(base_json, override_json):\n    pass\n', 'import json\n\ndef merge_configs(base_json, override_json):\n    merged = {**json.loads(base_json), **json.loads(override_json)}\n    return json.dumps(merged, sort_keys=True)',
       [T('merge_configs(\'{"b": 1, "a": 2}\', \'{"b": 5}\')', '\'{"a": 2, "b": 5}\''), T('json.loads(merge_configs("{}", \'{"x": true}\'))', '{"x": True}')],
       ['`{**a, **b}` merges two dicts, and b wins.', '`json.dumps(obj, sort_keys=True)`']),
  flash('Why `with open(...) as f:` instead of `f = open(...)`?', 'The context manager closes the file even if an exception happens, so nothing leaks.'),
 ], deep=[['csv module (docs)', 'https://docs.python.org/3/library/csv.html']]),
 L('py8', 'Classes and dataclasses', 'Model domain objects with behaviour and state.', 'Once a script grows past a page, you need nouns: a Ticket, a Client, a RateLimiter. Dataclasses give you that with almost no boilerplate.', [
  learn('Objects bundle data and behaviour', '`@dataclass` writes `__init__`, `__repr__` and `__eq__` for you from type-annotated fields. Methods are functions that take `self`, the object itself.',
        'from dataclasses import dataclass, field\n\n@dataclass\nclass Deployment:\n    client: str\n    env: str = "staging"\n    tags: list = field(default_factory=list)\n\n    def label(self):\n        return f"{self.client}/{self.env}"\n\nd = Deployment("helix", tags=["pilot"])\nprint(d)\nprint(d.label(), d == Deployment("helix", tags=["pilot"]))', run=True),
  mcq('What does `@dataclass` generate for you?', ['`__init__`, `__repr__` and `__eq__`', 'Only `__init__`', 'A database table', 'Getters and setters'], 0, 'It writes the boilerplate methods. Use `field(default_factory=list)` for mutable defaults.'),
  blank('Complete the constructor.', 'class Client:\n    def __init__(___, name):\n        ___.name = name', ['self', 'self', 'this', 'cls'], ['self', 'self'], 'The first parameter of an instance method is the instance itself, named `self` by convention.'),
  code('SLA breach check', 'Write a dataclass `Ticket` with fields `id: int`, `severity: str` and `hours_open: float`, plus a method `breached()`: P1 breaches after more than 4 hours, P2 after 24, P3 after 72.',
       'from dataclasses import dataclass\n\n# define Ticket here\n', 'from dataclasses import dataclass\n\nLIMITS = {"P1": 4, "P2": 24, "P3": 72}\n\n@dataclass\nclass Ticket:\n    id: int\n    severity: str\n    hours_open: float\n\n    def breached(self):\n        return self.hours_open > LIMITS[self.severity]',
       [T('Ticket(1, "P1", 5).breached()', 'True'), T('Ticket(2, "P1", 4).breached()', 'False'), T('Ticket(3, "P2", 30).breached()', 'True'), T('Ticket(4, "P3", 71.5).breached()', 'False'), T('Ticket(5, "P2", 1) == Ticket(5, "P2", 1)', 'True', 'equality comes for free')],
       ['Decorate the class with `@dataclass` and list the three typed fields.', 'Keep the limits in a dict: `{"P1": 4, "P2": 24, "P3": 72}`.']),
  code('Rate limiter', 'Write a class `RateLimiter(max_calls, window)` with `allow(t)`: given the current time `t` in seconds, return True and record the call if fewer than `max_calls` calls happened in the last `window` seconds (calls at time > t - window). Otherwise return False and don\'t record it.',
       'class RateLimiter:\n    def __init__(self, max_calls, window):\n        pass\n\n    def allow(self, t):\n        pass\n', 'class RateLimiter:\n    def __init__(self, max_calls, window):\n        self.max_calls = max_calls\n        self.window = window\n        self.calls = []\n\n    def allow(self, t):\n        self.calls = [c for c in self.calls if c > t - self.window]\n        if len(self.calls) < self.max_calls:\n            self.calls.append(t)\n            return True\n        return False',
       [X('r = RateLimiter(2, 10)\nassert [r.allow(0), r.allow(1), r.allow(2)] == [True, True, False]', 'blocks the third call in the window'), X('r = RateLimiter(2, 10)\nr.allow(0); r.allow(1); r.allow(2)\nassert r.allow(10.5) is True, "the call at t=0 has expired by 10.5"', 'frees up as calls expire'), X('r = RateLimiter(1, 1)\nassert all(r.allow(i) for i in range(5))', 'one per second is fine')],
       ['Keep a list of call timestamps on `self`.', 'In `allow`, first drop timestamps `<= t - window`, then compare the count to `max_calls`.']),
 ]),
 L('py9', 'Modules, packages and environments', 'Structure a project, isolate dependencies, pin versions.', '"Works on my laptop" is how pilots die. Clean environments and pinned dependencies are how your code runs the same on the client\'s server.', [
  learn('One project, one environment', 'A **virtual environment** (`python3 -m venv .venv`) gives a project its own packages. `pip install -r requirements.txt` installs pinned versions such as `requests==2.32.3`.\n\nA file is a **module**: `import billing` or `from billing import charge`. The guard `if __name__ == "__main__":` runs code only when the file is executed directly, not when it is imported.',
        'my-integration/\n  .venv/              # never commit this\n  requirements.txt    # pinned: fastapi==0.115.6\n  src/helix_sync/__init__.py\n  src/helix_sync/client.py\n  tests/test_client.py\n  README.md', lang='sh'),
  mcq('Why one virtual environment per project?', ['Each project keeps its own package versions without clashing', 'It makes Python faster', 'It is required to run any script', 'It encrypts the code'], 0, 'Client A needs pandas 1.x and client B needs 2.x. A venv per project keeps both working.'),
  order('Set up a fresh checkout of a client project.', ['python3 -m venv .venv', 'source .venv/bin/activate', 'pip install -r requirements.txt', 'python main.py'], 'Create the venv, activate it, install pinned dependencies, then run.', lang='sh'),
  term('Bootstrap the integration repo', 'You just cloned the Helix sync service onto a jump box. Set it up properly.', {'cwd': '~/helix-sync', 'fs': {'~/helix-sync/requirements.txt': 'requests==2.32.3\npydantic==2.10.4\n', '~/helix-sync/main.py': 'import requests\nprint("sync")\n', '~/helix-sync/README.md': '# helix-sync\nSet up a venv, install requirements, run main.py\n'}},
       [G('Create a virtual environment in `.venv`', dir='~/helix-sync/.venv'), G('Activate it', env=['VIRTUAL_ENV', '/home/fde/helix-sync/.venv']), G('Install the pinned requirements', ran='pip3? install -r requirements\\.txt'), G('Freeze what got installed into `lock.txt`', file='~/helix-sync/lock.txt', has='requests')],
       ['python3 -m venv .venv', 'source .venv/bin/activate', 'pip install -r requirements.txt', 'pip freeze > lock.txt'], ['`python3 -m venv .venv` creates it.', 'Activate with `source .venv/bin/activate`.', '`pip freeze > lock.txt` writes the exact versions to a file.']),
  mcq('What does `if __name__ == "__main__":` do?', ['Runs the block only when the file is executed directly, not on import', 'Marks the main class', 'Makes the file importable', 'Starts a web server'], 0, 'Importing a module should never trigger its script behaviour, such as sending emails or running a sync.'),
  typ('Save the current environment\'s exact package versions to `requirements.txt`.', ['pip freeze > requirements.txt', 'pip3 freeze > requirements.txt', 'python -m pip freeze > requirements.txt', 'python3 -m pip freeze > requirements.txt'], 'Pinning means the client\'s server installs the same versions you tested.'),
 ]),
 L('py10', 'Concurrency and async', 'Know when to go concurrent, and how to cap it.', 'Syncing 10,000 records one call at a time takes hours. Concurrent calls with a sensible cap take minutes, without getting you rate-limited or banned by the client\'s API.', [
  learn('Waiting is the bottleneck', 'Most integration code is **I/O-bound**: it waits on networks and disks. `asyncio` lets one thread juggle many waits: `async def` defines a coroutine, `await` pauses it, and `asyncio.gather(*tasks)` runs many at once.\n\nFor **CPU-bound** work such as parsing gigabytes, use processes. In both cases **cap concurrency** (for example `asyncio.Semaphore(10)`) so you don\'t flatten the client\'s API.',
        'import asyncio\n\nsem = asyncio.Semaphore(10)\n\nasync def fetch(session, order_id):\n    async with sem:\n        r = await session.get(f"/orders/{order_id}")\n        return await r.json()\n\nasync def fetch_all(session, ids):\n    return await asyncio.gather(*(fetch(session, i) for i in ids))'),
  mcq('10 API calls take 1 second each. Roughly how long sequentially, and with `asyncio.gather`?', ['10s and about 1s', '10s and 10s', '1s and 1s', '10s and 5s'], 0, 'gather overlaps the waiting. That is the entire win for I/O-bound work.'),
  bug('This returns a coroutine object instead of results. Which line?', 'async def fetch_all(ids):\n    tasks = [fetch(i) for i in ids]\n    results = asyncio.gather(*tasks)\n    return results', 2, 'Without `await`, gather returns an awaitable instead of running it to completion.', fix='results = await asyncio.gather(*tasks)'),
  code('Model a worker pool', 'Before you crank up concurrency, estimate it. Write `total_time(durations, workers)`: jobs start in list order, and each job goes to whichever worker frees up first. Return when the last job finishes.\n\n`total_time([4, 2, 2, 2], 2)` → `6`',
       'def total_time(durations, workers):\n    pass\n', 'import heapq\n\ndef total_time(durations, workers):\n    free = [0] * workers\n    end = 0\n    for d in durations:\n        start = heapq.heappop(free)\n        heapq.heappush(free, start + d)\n        end = max(end, start + d)\n    return end',
       [T('total_time([4, 2, 2, 2], 2)', '6'), T('total_time([1] * 10, 10)', '1'), T('total_time([1] * 10, 1)', '10'), T('total_time([], 3)', '0'), T('total_time([5, 1, 1, 1, 1, 1], 2)', '5')],
       ['Track when each worker is next free; all start at 0.', 'For each job, take the earliest-free worker (min, or `heapq`), add the duration, and record the finish time.']),
  explain('When do you reach for asyncio, and when for multiprocessing?', 'asyncio for I/O-bound work (HTTP calls, DB queries) where time is spent waiting; multiprocessing for CPU-bound work (heavy parsing, number crunching) because the GIL stops threads from using several cores for Python bytecode. Always cap concurrency against client APIs.'),
  flash('How do you cap concurrency in asyncio?', '`asyncio.Semaphore(n)` and `async with sem:` around each call.'),
 ]),
 ],
 boss=dict(t='The messy ERP export', client='Helix Logistics · Dana Okafor, VP Operations', who='Dana Okafor', time=900, xp=350,
  brief='The board deck locks in 15 minutes. Finance dumped revenue from the legacy ERP as CSV: stray spaces, mixed currencies, "N/A" rows and thousands separators. Build the pipeline that turns it into revenue per region in USD.',
  open='hey, finance just sent the ERP dump. I need USD revenue per region for slide 4. can you turn it around before the deck locks?',
  pings=[[90, 'Dana Okafor', 'quick check, how is it going? 🙏'], [300, 'Dana Okafor', 'heads up: last quarter CAD rows got counted as USD and the CFO noticed. please handle currency.'], [600, 'Dana Okafor', '5 min left. just need region totals, biggest first.'], [780, 'Raj (Finance)', 'fyi EUR rate today is 1.08, CAD 0.73']],
  steps=[
   code('Step 1 · Parse the dump', 'Write `parse_rows(raw)`. The CSV has a header `region,amount,currency`. For each row: strip whitespace, title-case the region (`" north america "` → `"North America"`), parse amounts like `"1,200.50"` to float, and uppercase the currency. Skip blank lines and rows whose amount is `N/A` or empty. Return a list of dicts with those three keys.',
        'import csv, io\n\ndef parse_rows(raw):\n    pass\n', 'import csv, io\n\ndef parse_rows(raw):\n    out = []\n    for r in csv.DictReader(io.StringIO(raw.strip())):\n        if not r or not any((v or "").strip() for v in r.values()):\n            continue\n        a = (r["amount"] or "").strip().replace(",", "")\n        if not a or a.upper() == "N/A":\n            continue\n        out.append({"region": r["region"].strip().title(), "amount": float(a), "currency": r["currency"].strip().upper()})\n    return out',
        [T('parse_rows(\'region,amount,currency\\n north america ,"1,200.50", usd\\n\\nEMEA,N/A,EUR\\napac,300,cad\\n\')', '[{"region": "North America", "amount": 1200.5, "currency": "USD"}, {"region": "Apac", "amount": 300.0, "currency": "CAD"}]'), T('parse_rows("region,amount,currency\\n")', '[]'), T('len(parse_rows("region,amount,currency\\nA,,USD\\nB,1,usd"))', '1')],
        ['`csv.DictReader(io.StringIO(raw.strip()))` handles the quoted "1,200.50".', 'Clean the amount with `.strip().replace(",", "")`, then skip it if it is empty or N/A.']),
   code('Step 2 · Convert to USD', 'Write `to_usd(rows, rates)`: `rates` maps a currency to its USD rate, for example `{"USD": 1, "EUR": 1.08, "CAD": 0.73}`. Return new dicts with `region` and `usd` (amount × rate, rounded to 2 decimals). Raise `KeyError` for an unknown currency, because silently skipping it is exactly how last quarter went wrong.',
        'def to_usd(rows, rates):\n    pass\n', 'def to_usd(rows, rates):\n    return [{"region": r["region"], "usd": round(r["amount"] * rates[r["currency"]], 2)} for r in rows]',
        [T('to_usd([{"region": "A", "amount": 100.0, "currency": "CAD"}], {"CAD": 0.73})', '[{"region": "A", "usd": 73.0}]'), T('to_usd([], {})', '[]'),
         X('try:\n    to_usd([{"region": "A", "amount": 1.0, "currency": "GBP"}], {"USD": 1})\n    raise AssertionError("expected KeyError")\nexcept KeyError:\n    pass', 'unknown currency raises KeyError')]),
   code('Step 3 · The slide', 'Write `report(usd_rows)`: total USD per region, rounded to 2 decimals, returned as a list of `(region, total)` tuples, biggest first. Ties go alphabetically.',
        'def report(usd_rows):\n    pass\n', 'def report(usd_rows):\n    totals = {}\n    for r in usd_rows:\n        totals[r["region"]] = totals.get(r["region"], 0) + r["usd"]\n    return sorted(((k, round(v, 2)) for k, v in totals.items()), key=lambda kv: (-kv[1], kv[0]))',
        [T('report([{"region": "B", "usd": 10.0}, {"region": "A", "usd": 5.5}, {"region": "A", "usd": 4.5}, {"region": "C", "usd": 1.0}])', '[("A", 10.0), ("B", 10.0), ("C", 1.0)]'), T('report([])', '[]'), T('report([{"region": "X", "usd": 0.1}, {"region": "X", "usd": 0.2}])', '[("X", 0.3)]')]),
  ]))

# ================= SQL =================
H = 'helix'
SQL = dict(id='sql', name='SQL', icon='d-sql', color='#6366F1', lang='sql', nodes=['sql', 'postgresql', 'nosql-dbs', 'data-modeling', 'data-warehouses'],
 blurb='Answer real business questions on Helix Logistics\' live database. Every query runs on SQLite in your browser and is checked against the reference answer row by row.',
 why='The fastest way to earn a client\'s trust is to answer their question with their own data, live in the meeting. SQL is how you get it out of their warehouse.',
 deeper=[['SQLBolt: interactive lessons', 'https://sqlbolt.com/', 'practice'], ['The Complete SQL Bootcamp (Udemy)', 'https://www.udemy.com/course/the-complete-sql-bootcamp/', 'course'], ['Select Star SQL (free book)', 'https://selectstarsql.com/', 'book'], ['PostgreSQL tutorial (official)', 'https://www.postgresql.org/docs/current/tutorial.html', 'docs'], ['Mode SQL tutorial', 'https://mode.com/sql-tutorial/', 'docs']],
 lessons=[
 L('sql1', 'SELECT, WHERE, ORDER BY', 'Pull exactly the rows and columns you need.', 'The VP asks "which enterprise accounts are in EMEA?" on a call. You answer before the next slide.', [
  learn('Ask for rows', '`SELECT columns FROM table WHERE condition ORDER BY column LIMIT n;`\n\nText goes in single quotes, and `AND`/`OR` combine conditions. `IN (\'a\', \'b\')` matches a list, and `LIKE \'%Freight%\'` matches a pattern (`%` means anything).', 'SELECT name, region, tier\nFROM customers\nWHERE tier = \'Enterprise\'\nORDER BY name\nLIMIT 5;', lang='sql', run=True, tip='This is the client\'s data. Run it, then try changing the WHERE clause.'),
  code('Enterprise roster', 'List the **name** and **region** of every Enterprise-tier customer, alphabetically by name.', '-- your query\nSELECT \n', "SELECT name, region FROM customers WHERE tier = 'Enterprise' ORDER BY name;", hints=['Filter with `WHERE tier = \'Enterprise\'`.', 'Finish with `ORDER BY name`.'], ordered=True),
  mcq('Which clause order is valid?', ['SELECT … FROM … WHERE … ORDER BY … LIMIT', 'SELECT … WHERE … FROM … LIMIT … ORDER BY', 'FROM … SELECT … ORDER BY … WHERE', 'SELECT … FROM … LIMIT … WHERE'], 0, 'Written order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. Learn it once.'),
  code('Biggest orders', 'Show the **id** and **amount** of the 5 largest orders, biggest first.', 'SELECT \n', 'SELECT id, amount FROM orders ORDER BY amount DESC LIMIT 5;', hints=['`ORDER BY amount DESC` puts the largest first.', '`LIMIT 5`'], ordered=True),
  blank('Customers in EMEA or APAC, by name.', "SELECT name FROM customers\nWHERE region ___ ('EMEA', 'APAC')\n___ BY name;", ['IN', '=', 'ORDER', 'GROUP', 'LIKE'], ['IN', 'ORDER'], '`IN` matches any value in the list.', lang='sql'),
  code('Find the freight companies', 'List the **name** of every customer whose name contains `Freight`.', 'SELECT \n', "SELECT name FROM customers WHERE name LIKE '%Freight%';", hints=['`LIKE` with `%` on both sides matches anywhere in the text.']),
  typ('Write the query: all columns from `tickets` where severity is `P1`.', ["/select \\* from tickets where severity ?= ?'P1' ?;?/"], 'Use `*` for exploration; in production queries name the columns you need.', prompt='sql>', show="SELECT * FROM tickets WHERE severity = 'P1';"),
 ]),
 L('sql2', 'Aggregates and GROUP BY', 'Count, sum and average by group.', '"How much did we bill last quarter, and from whom?" is GROUP BY plus SUM, and it is the most common question you will get.', [
  learn('Collapse rows into numbers', '`COUNT(*)`, `SUM(x)`, `AVG(x)`, `MIN`, `MAX`. `GROUP BY col` gives one output row per distinct value. `WHERE` filters rows **before** grouping; `HAVING` filters groups **after**.', "SELECT status, COUNT(*) AS n, ROUND(SUM(amount), 2) AS total\nFROM orders\nGROUP BY status\nORDER BY total DESC;", lang='sql', run=True),
  code('Paid revenue', 'What is the total **amount** of orders with status `paid`? Round to 2 decimals.', 'SELECT \n', "SELECT ROUND(SUM(amount), 2) FROM orders WHERE status = 'paid';", hints=['`SUM(amount)` with a `WHERE status = \'paid\'`.', 'Wrap it in `ROUND(…, 2)`.']),
  code('Orders per status', 'Return each **status** and its number of orders.', 'SELECT \n', 'SELECT status, COUNT(*) FROM orders GROUP BY status;', hints=['`GROUP BY status` with `COUNT(*)`.']),
  mcq('You want regions with more than 2 customers. Where does the condition go?', ['`HAVING COUNT(*) > 2`', '`WHERE COUNT(*) > 2`', '`GROUP BY COUNT(*) > 2`', '`ORDER BY COUNT(*) > 2`'], 0, 'Aggregates do not exist yet when WHERE runs, so filter groups with HAVING.'),
  code('Busy regions', 'Return **region** and number of customers for regions with more than 2 customers. Ignore customers with no region.', 'SELECT \n', 'SELECT region, COUNT(*) FROM customers WHERE region IS NOT NULL GROUP BY region HAVING COUNT(*) > 2;', hints=['Filter out NULL regions in WHERE.', 'Then `GROUP BY region HAVING COUNT(*) > 2`.']),
  bug('This runs in SQLite but fails in Postgres. Which line is the problem?', 'SELECT region,\n       tier,\n       COUNT(*) AS n\nFROM customers\nGROUP BY region;', 4, 'Every non-aggregated column in SELECT must be in GROUP BY. SQLite quietly picks an arbitrary tier; Postgres refuses.', fix='GROUP BY region, tier;', lang='sql'),
  flash('WHERE vs HAVING?', 'WHERE filters rows before grouping. HAVING filters groups after aggregation.'),
 ]),
 L('sql3', 'JOINs', 'Combine tables on keys; find what is missing.', 'Every real question spans tables: orders need customer names, tickets need tiers. JOINs are where most wrong numbers come from, so drill them.', [
  learn('Match rows across tables', '`INNER JOIN` keeps only rows that match on both sides. `LEFT JOIN` keeps every row on the left, with NULLs where nothing matches on the right. That is how you find "customers with no orders".\n\nAlias tables to stay readable: `FROM orders o JOIN customers c ON c.id = o.customer_id`.', "SELECT o.id, c.name, o.amount\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.status = 'paid'\nORDER BY o.amount DESC\nLIMIT 5;", lang='sql', run=True),
  code('Paid orders with names', 'Return **order id**, **customer name** and **amount** for every paid order.', 'SELECT \n', "SELECT o.id, c.name, o.amount FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid';", hints=['Join on `c.id = o.customer_id`.', "Filter `o.status = 'paid'`."]),
  mcq('`customers c LEFT JOIN orders o ON o.customer_id = c.id`: a customer with no orders appears as…', ['One row with NULL order columns', 'No row', 'One row per other customer', 'An error'], 0, 'LEFT JOIN keeps the left row and fills the right side with NULLs. Filtering `o.id IS NULL` gives you the customers with no orders.'),
  code('Never ordered', 'Return the **name** of every customer who has never placed an order.', 'SELECT \n', 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;', hints=['LEFT JOIN orders onto customers.', 'Keep rows where `o.id IS NULL`.']),
  code('Top 3 accounts', 'Return **customer name** and **total paid revenue** (rounded to 2 decimals) for the top 3 customers, biggest first.', 'SELECT \n', "SELECT c.name, ROUND(SUM(o.amount), 2) AS revenue FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid' GROUP BY c.id, c.name ORDER BY revenue DESC LIMIT 3;", hints=['JOIN, then `GROUP BY c.id, c.name`.', '`ORDER BY` the summed revenue `DESC LIMIT 3`.'], ordered=True),
  match('Match the join to what it keeps.', [['INNER JOIN', 'only matching rows'], ['LEFT JOIN', 'all left rows, NULLs on the right'], ['FULL OUTER JOIN', 'all rows from both sides'], ['CROSS JOIN', 'every combination']]),
 ], node='sql'),
 L('sql4', 'NULLs, CASE and COALESCE', 'Handle missing data on purpose and label rows.', 'Client data is full of holes. In SQL, NULL means "unknown", and it silently breaks naive filters and counts.', [
  learn('NULL is not a value', '`x = NULL` is never true; use `x IS NULL`. `COUNT(col)` skips NULLs while `COUNT(*)` counts every row. `COALESCE(x, \'fallback\')` replaces NULL.\n\n`CASE WHEN … THEN … ELSE … END` labels rows inline.', "SELECT id, severity,\n  CASE WHEN resolved_hours IS NULL THEN 'open'\n       WHEN resolved_hours > 24 THEN 'breached'\n       ELSE 'ok' END AS sla\nFROM tickets\nLIMIT 8;", lang='sql', run=True),
  mcq('What does `SELECT COUNT(delivered_on) FROM shipments` count?', ['Shipments with a delivery date', 'All shipments', 'Distinct dates', 'Undelivered shipments'], 0, '`COUNT(column)` skips NULLs. Compare it with COUNT(*) to see how much is missing.'),
  code('In transit', 'Return **id** and **carrier** of shipments that have not been delivered yet.', 'SELECT \n', 'SELECT id, carrier FROM shipments WHERE delivered_on IS NULL;', hints=['Use `IS NULL`, not `= NULL`.']),
  code('Label SLAs', "Return each ticket's **id** and a label: `open` if resolved_hours is NULL, `breached` if it is over 24, otherwise `ok`.", 'SELECT id,\n  CASE\n', "SELECT id, CASE WHEN resolved_hours IS NULL THEN 'open' WHEN resolved_hours > 24 THEN 'breached' ELSE 'ok' END FROM tickets;", hints=['Check NULL first: the first matching WHEN wins.']),
  code('Unknown regions', "Count customers per region, showing NULL regions as `Unknown`. Return the region label and the count.", 'SELECT \n', "SELECT COALESCE(region, 'Unknown') AS region, COUNT(*) FROM customers GROUP BY COALESCE(region, 'Unknown');", hints=["`COALESCE(region, 'Unknown')` in both SELECT and GROUP BY."]),
  flash('Why does `WHERE region = NULL` return nothing?', 'Comparing with NULL gives NULL (unknown), never true. Use `IS NULL` or `IS NOT NULL`.'),
 ]),
 L('sql5', 'Subqueries and CTEs', 'Build answers in readable steps.', 'Client questions come in layers: "above-average accounts in regions that grew". CTEs let you build those layers in readable steps that the client\'s analysts can maintain.', [
  learn('Name your intermediate steps', 'A **CTE** names a subquery: `WITH revenue AS (SELECT …) SELECT … FROM revenue`. You can chain several. Subqueries can also sit in WHERE: `WHERE amount > (SELECT AVG(amount) FROM orders)`.', "WITH revenue AS (\n  SELECT customer_id, SUM(amount) AS total\n  FROM orders WHERE status = 'paid'\n  GROUP BY customer_id\n)\nSELECT c.name, ROUND(r.total, 2) AS total\nFROM revenue r JOIN customers c ON c.id = r.customer_id\nORDER BY total DESC LIMIT 5;", lang='sql', run=True),
  code('Above-average orders', 'Return **id** and **amount** of every order larger than the average order amount (across all orders).', 'SELECT \n', 'SELECT id, amount FROM orders WHERE amount > (SELECT AVG(amount) FROM orders);', hints=['A scalar subquery: `(SELECT AVG(amount) FROM orders)`.']),
  code('Above-average accounts', "Return the **name** of customers whose total **paid** revenue is above the average of all customers' paid totals.", 'WITH revenue AS (\n  -- per-customer paid total\n)\nSELECT \n', "WITH revenue AS (SELECT customer_id, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY customer_id) SELECT c.name FROM revenue r JOIN customers c ON c.id = r.customer_id WHERE r.total > (SELECT AVG(total) FROM revenue);", hints=['The CTE: `SELECT customer_id, SUM(amount) AS total … GROUP BY customer_id`.', 'Compare with `(SELECT AVG(total) FROM revenue)`.']),
  order('Order the CTE query.', ['WITH late AS (', '  SELECT order_id FROM shipments WHERE delay_days > 3', ')', 'SELECT o.id, o.amount', 'FROM orders o JOIN late l ON l.order_id = o.id;'], 'The CTE comes first, then the main query uses it like a table.', lang='sql'),
  explain('Why do CTEs matter when you hand SQL over to a client\'s analysts?', 'They name each step, so the logic reads top-down like a story; analysts can test each step alone, change one layer without untangling nested subqueries, and reuse an intermediate result.'),
 ]),
 L('sql6', 'Window functions', 'Rank, running totals and "the latest per group".', 'Window functions answer "the top order per customer", "the running total by day" and "the change since last month": exactly the questions dashboards are built on.', [
  learn('Aggregate without collapsing rows', '`fn() OVER (PARTITION BY a ORDER BY b)` computes across related rows but keeps every row. Use `ROW_NUMBER()` for rankings and "first per group", `SUM(x) OVER (ORDER BY d)` for running totals and `LAG(x)` for the previous row.', "SELECT customer_id, id, amount,\n  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rnk\nFROM orders\nORDER BY customer_id, rnk\nLIMIT 10;", lang='sql', run=True),
  mcq('Main difference between GROUP BY and a window function?', ['Windows keep every row; GROUP BY collapses rows', 'Windows are faster', 'GROUP BY cannot sum', 'Windows only work on dates'], 0, 'That is why windows can put a rank or running total next to each original row.'),
  code('Rank within customer', "Return **customer_id**, order **id**, **amount**, and its rank within that customer's orders (1 = biggest) using ROW_NUMBER.", 'SELECT customer_id, id, amount,\n  \n', 'SELECT customer_id, id, amount, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) FROM orders;', hints=['`PARTITION BY customer_id ORDER BY amount DESC`.']),
  code('Biggest order per customer', 'Return **customer_id**, order **id** and **amount** of each customer\'s single largest order.', 'WITH ranked AS (\n  \n)\nSELECT \n', 'WITH ranked AS (SELECT customer_id, id, amount, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rn FROM orders) SELECT customer_id, id, amount FROM ranked WHERE rn = 1;', hints=['Rank in a CTE, then filter `rn = 1` outside it. You cannot filter on a window function inside the same SELECT.']),
  code('Running revenue', 'For **paid** orders: per **ordered_on** date, the day\'s total and the running total, both rounded to 2 decimals, in date order.', 'WITH daily AS (\n  \n)\nSELECT \n', "WITH daily AS (SELECT ordered_on, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY ordered_on) SELECT ordered_on, ROUND(total, 2), ROUND(SUM(total) OVER (ORDER BY ordered_on), 2) FROM daily ORDER BY ordered_on;", hints=['Aggregate per day in a CTE first.', '`SUM(total) OVER (ORDER BY ordered_on)` is the running total.'], ordered=True),
  flash('How do you get "the latest row per group"?', 'ROW_NUMBER() OVER (PARTITION BY group ORDER BY ts DESC) in a CTE, then WHERE rn = 1.'),
 ], node='postgresql'),
 L('sql7', 'Writes, transactions and indexes', 'Change data safely and make queries fast.', 'At some point you will run an UPDATE on a client\'s production database. Do it the way that lets you sleep that night.', [
  learn('Change carefully', '`UPDATE t SET col = v WHERE …` and `DELETE FROM t WHERE …`. Always run the WHERE as a SELECT first. Wrap risky changes in `BEGIN; … COMMIT;` (or `ROLLBACK;`).\n\nAn **index** (`CREATE INDEX idx ON orders(customer_id)`) turns full-table scans into lookups for the columns you filter and join on.', "BEGIN;\nUPDATE orders SET status = 'cancelled'\nWHERE status = 'pending' AND ordered_on < '2026-09-01';\nSELECT status, COUNT(*) FROM orders GROUP BY status;\nROLLBACK;", lang='sql', run=True, tip='Each run starts from a fresh copy of the database, so experiment freely.'),
  code('Cancel stale orders', "Mark every `pending` order with ordered_on before `2026-10-01` as `cancelled`.", 'UPDATE \n', "UPDATE orders SET status = 'cancelled' WHERE status = 'pending' AND ordered_on < '2026-10-01';", chk='SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY status', hints=["`UPDATE orders SET status = 'cancelled' WHERE …`", 'Two conditions joined with AND.']),
  mcq("A teammate runs `UPDATE customers SET tier = 'Starter';` on production. What happened?", ['Every customer is now Starter', 'Only the first row changed', 'Nothing: it needs a WHERE', 'It errors'], 0, 'No WHERE means every row. That is why you SELECT with the same WHERE first, and why transactions exist.'),
  code('Log a ticket', 'Insert ticket id `999` for customer `3`, opened `2026-12-06`, severity `P2`, status `open`, resolved_hours NULL.', 'INSERT INTO tickets \n', "INSERT INTO tickets (id, customer_id, opened_on, severity, status, resolved_hours) VALUES (999, 3, '2026-12-06', 'P2', 'open', NULL);", chk='SELECT * FROM tickets WHERE id = 999', hints=['`INSERT INTO tickets (cols…) VALUES (…);`']),
  code('Speed up the join', 'Dashboards keep joining orders on `customer_id`. Create an index on `orders(customer_id)`; name it whatever you like.', 'CREATE INDEX \n', 'CREATE INDEX idx_orders_customer ON orders(customer_id);', chk="SELECT ii.name FROM pragma_index_list('orders') il JOIN pragma_index_info(il.name) ii", hints=['`CREATE INDEX some_name ON orders(customer_id);`']),
  mcq('When does an index help most?', ['Columns you filter or join on in big tables', 'Every column, always', 'Tiny lookup tables', 'Columns you only SELECT'], 0, 'Indexes speed up reads on filtered or joined columns but slow down writes. Add them deliberately.'),
 ]),
 ],
 boss=dict(t='Four numbers before the board call', client='Helix Logistics · Marcus Lee, CFO', who='Marcus Lee', time=720, xp=350,
  brief='The board call starts in 12 minutes. Marcus needs four numbers straight from the ops database, and he will read them out loud, so they have to be right.',
  open="I'm dialing in at the top of the hour. Four numbers. Can you pull them live?",
  pings=[[120, 'Marcus Lee', 'first one is the big one: Q4 paid revenue.'], [420, 'Marcus Lee', 'the board will ask about delivery delays, have the worst carrier ready.'], [600, 'Marcus Lee', '2 minutes.']],
  steps=[
   code('Q4 paid revenue', 'Total amount of **paid** orders with ordered_on from `2026-10-01` to `2026-12-31` inclusive, rounded to 2 decimals.', 'SELECT \n', "SELECT ROUND(SUM(amount), 2) FROM orders WHERE status = 'paid' AND ordered_on BETWEEN '2026-10-01' AND '2026-12-31';", db=H),
   code('Top regions', 'Top 3 **regions** by paid revenue (all time): region and revenue rounded to 2 decimals, biggest first. Leave out customers with no region.', 'SELECT \n', "SELECT c.region, ROUND(SUM(o.amount), 2) AS rev FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid' AND c.region IS NOT NULL GROUP BY c.region ORDER BY rev DESC LIMIT 3;", ordered=True),
   code('Worst carrier', 'The **carrier** with the highest average delay_days, and that average rounded to 1 decimal. One row.', 'SELECT \n', 'SELECT carrier, ROUND(AVG(delay_days), 1) AS d FROM shipments GROUP BY carrier ORDER BY d DESC LIMIT 1;'),
   code('Enterprise accounts at risk', 'Names of **Enterprise** customers with at least one **open P1** ticket, no duplicates.', 'SELECT \n', "SELECT DISTINCT c.name FROM customers c JOIN tickets t ON t.customer_id = c.id WHERE c.tier = 'Enterprise' AND t.severity = 'P1' AND t.status = 'open';"),
  ]))
