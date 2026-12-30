"""HTTP and APIs track."""

from .dsl import G, L, T, X, bug, code, explain, flash, learn, match, mcq, term, typ

ORD = {
    "data": [
        {
            "id": "ord_101",
            "status": "paid",
            "amount": 1250.0,
            "customer": {"name": "Atlas Cold Chain", "email": "ops@atlascold.example"},
        },
        {
            "id": "ord_102",
            "status": "pending",
            "amount": 310.5,
            "customer": {"name": "Kestrel Parts", "email": "ap@kestrel.example"},
        },
        {
            "id": "ord_103",
            "status": "paid",
            "amount": 9800.0,
            "customer": {"name": "Orion Medical", "email": "finance@orion.example"},
        },
    ],
    "next_cursor": "c_3",
    "has_more": True,
}
JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfNDIiLCJyb2xlIjoiYWRqdXN0ZXIiLCJleHAiOjE3OTk5OTk5OTl9.c2lnbmF0dXJl"
API = dict(
    id="api",
    name="HTTP & APIs",
    icon="d-api",
    color="#F59E0B",
    lang="sh",
    nodes=[
        "apis-design",
        "backend-skills",
        "authentication",
        "api-security",
        "graphql",
        "integration-engineering",
        "last-mile-integration",
    ],
    blurb="Speak HTTP fluently: curl and jq against a live fake API, then auth, rate limits, retries, webhooks and signatures, with the Python that handles them.",
    why="Integration is most of the job. Every client system you connect to is an API with its own auth, quirks, limits and failure modes, and you are the one who makes it reliable.",
    deeper=[
        ["MDN: An overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", "docs"],
        ["MDN: HTTP status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status", "docs"],
        ["Stripe API reference (a model of good API design)", "https://docs.stripe.com/api", "docs"],
        ["jq manual", "https://jqlang.github.io/jq/manual/", "docs"],
        ["REST API courses on Udemy", "https://www.udemy.com/courses/search/?q=rest%20api%20design", "course"],
        ["OWASP API Security Top 10", "https://owasp.org/API-Security/", "docs"],
    ],
    lessons=[
        L(
            "api1",
            "HTTP on one page",
            "Methods, status codes, headers and bodies.",
            'When the client says "the integration is broken", the first question is always: what request, what status, what body?',
            [
                learn(
                    "Request in, response out",
                    "A request is a **method** (GET reads, POST creates, PUT replaces, PATCH updates, DELETE removes) plus a URL, **headers** (Authorization, Content-Type) and an optional **body**.\n\nThe response has a **status code**:\n- 2xx means OK\n- 3xx means go elsewhere\n- 4xx means you sent something wrong\n- 5xx means the server broke",
                    'GET /v1/orders?status=paid HTTP/1.1\nHost: api.helix.dev\nAuthorization: Bearer hx_live_…\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{"data": [ … ], "has_more": true}',
                    lang="http",
                ),
                match(
                    "Match the status code to its meaning.",
                    [
                        ["200", "OK"],
                        ["201", "Created"],
                        ["401", "not authenticated"],
                        ["403", "authenticated, not allowed"],
                        ["429", "rate limited"],
                        ["503", "service unavailable"],
                    ],
                ),
                term(
                    "First contact",
                    "Talk to the Helix status API.",
                    {
                        "api": [
                            {
                                "u": "https://api.helix.dev/v1/status",
                                "b": {"status": "operational", "region": "us-east-1", "version": "2026.12.1"},
                                "h": {"x-request-id": "req_8f2a", "ratelimit-remaining": "98"},
                            }
                        ]
                    },
                    [
                        G("GET the status endpoint", ran="curl .*api\\.helix\\.dev/v1/status", out="operational"),
                        G("Show the response headers too", ran="curl .*-(i|I)|curl -(i|I)", out="x-request-id"),
                    ],
                    ["curl https://api.helix.dev/v1/status", "curl -i https://api.helix.dev/v1/status"],
                    ["`curl URL` does a GET.", "`-i` includes the response headers."],
                    files=False,
                ),
                mcq(
                    "Which methods are idempotent, meaning repeating the call leaves the same result?",
                    ["GET, PUT and DELETE", "POST and PATCH", "Only GET", "All of them"],
                    0,
                    "Retrying a POST can create duplicates. That is why payment APIs support idempotency keys.",
                ),
                flash(
                    "401 vs 403?",
                    "401: we don't know who you are (missing or invalid credentials). 403: we know who you are, and you can't do this.",
                ),
            ],
            node="backend-skills",
        ),
        L(
            "api2",
            "curl and jq",
            "Call APIs and slice JSON straight from the terminal.",
            'In a client meeting, "can you check?" means curl and jq, live, in under a minute.',
            [
                learn(
                    "jq is grep for JSON",
                    "Pipe JSON into `jq`:\n- `.data` picks a field\n- `.data[0]` picks the first item\n- `.data[].id` gives every id\n- `.data | length` counts\n\n`-r` prints raw strings without quotes.",
                    "curl -s https://api.helix.dev/v1/orders | jq '.data | length'\ncurl -s https://api.helix.dev/v1/orders | jq -r '.data[].customer.email'",
                    lang="sh",
                ),
                term(
                    "Interrogate the orders API",
                    "Answer the account manager's questions from the terminal.",
                    {"api": [{"u": "https://api.helix.dev/v1/orders", "b": ORD}]},
                    [
                        G("Fetch the orders", ran="curl .*/v1/orders"),
                        G("How many orders came back? Use jq", ran="jq", out="^3$"),
                        G("Print just the order ids", out='"?ord_101"?\\n"?ord_102"?'),
                        G("Print the first customer's email, raw", out="^ops@atlascold\\.example$"),
                        G("Is there another page? Get `has_more`", out="^true$"),
                    ],
                    [
                        "curl -s https://api.helix.dev/v1/orders",
                        "curl -s https://api.helix.dev/v1/orders | jq '.data | length'",
                        "curl -s https://api.helix.dev/v1/orders | jq '.data[].id'",
                        "curl -s https://api.helix.dev/v1/orders | jq -r '.data[0].customer.email'",
                        "curl -s https://api.helix.dev/v1/orders | jq .has_more",
                    ],
                    ["`… | jq '.data | length'`", "`… | jq '.data[].id'`", "`… | jq -r '.data[0].customer.email'`"],
                    files=False,
                ),
                typ(
                    "From `$RESP` (JSON), print the `id` of every element of `items`. Type the jq filter only.",
                    ["'.items[].id'", ".items[].id", '".items[].id"'],
                    "The `[]` iterates over the array.",
                    prompt="jq",
                    ph=".items[].id",
                ),
            ],
            node="apis-design",
        ),
        L(
            "api3",
            "Designing REST APIs",
            "Resources, pagination, versioning and errors that help.",
            "Half the time you are building the API the client's team will call, and they will judge you by how obvious it is.",
            [
                learn(
                    "Nouns, verbs, contracts",
                    "URLs name **resources** (`/v1/claims/{id}/documents`), and methods are the verbs. Paginate with cursors (`?after=c_3&limit=50`), version in the path or a header, and return errors as JSON with a code, a message and the field at fault. Make POSTs safely retryable with an `Idempotency-Key` header.",
                    'POST /v1/claims\nIdempotency-Key: 6f1c…\n\n422 Unprocessable Entity\n{"error": {"code": "validation_error", "field": "policy_id", "message": "policy_id is required"}}',
                    lang="http",
                ),
                bug(
                    "Which endpoint breaks REST conventions?",
                    "GET    /v1/claims\nGET    /v1/claims/{id}\nPOST   /v1/getClaimDocuments\nPATCH  /v1/claims/{id}\nDELETE /v1/claims/{id}",
                    2,
                    "A verb in the URL plus POST for a read. It should be `GET /v1/claims/{id}/documents`.",
                    fix="GET /v1/claims/{id}/documents",
                    lang="http",
                ),
                mcq(
                    "Why prefer cursor pagination over `?page=7` for a feed that changes constantly?",
                    [
                        "Inserted rows don't shift pages, so nothing is skipped or duplicated",
                        "It is shorter",
                        "Offsets are not allowed in REST",
                        "Cursors are faster to type",
                    ],
                    0,
                    "Offsets shift when new rows arrive, so a sync job silently misses records. Cursors point at a stable position.",
                ),
                mcq(
                    "PUT vs PATCH on `/v1/users/42`?",
                    [
                        "PUT replaces the whole resource; PATCH changes the fields you send",
                        "They are identical",
                        "PATCH creates, PUT updates",
                        "PUT is for files only",
                    ],
                    0,
                    "Sending a partial body with PUT can wipe the fields you left out.",
                ),
                explain(
                    'The client\'s VP asks why the API needs versioning (`/v1/`) if it is "just for us". Explain.',
                    "Integrations outlive their authors: versioning lets you ship breaking changes as v2 while existing consumers on v1 keep working; it makes deprecations explicit and schedulable instead of surprise outages.",
                ),
            ],
        ),
        L(
            "api4",
            "Auth: keys, tokens, OAuth",
            "Authenticate correctly and read what a token says.",
            "Day one at every client is auth: API keys in a vault, OAuth client credentials, SSO tokens. Getting a 401 at 9am is normal. Still getting it at noon is not.",
            [
                learn(
                    "Who are you, what may you do",
                    "An **API key** or **Bearer token** goes in a header: `Authorization: Bearer …`. **OAuth2 client credentials** trade an id and secret for a short-lived token (service to service), and the **authorization code** flow is for acting as a user.\n\nA **JWT** is three base64url parts, `header.payload.signature`. Anyone can read the payload, and only the signature proves it is genuine.",
                    'curl https://api.helix.dev/v1/claims \\\n  -H "Authorization: Bearer $HELIX_TOKEN"',
                    lang="sh",
                    tip="Keep tokens in environment variables or a vault, never in code or shell history.",
                ),
                term(
                    "Get past the 401",
                    "The claims API needs the token in `$HELIX_TOKEN`.",
                    {
                        "env": {"HELIX_TOKEN": "hx_test_7Kq2"},
                        "api": [
                            {
                                "u": "https://api.helix.dev/v1/claims",
                                "auth": "Bearer hx_test_7Kq2",
                                "b": {"data": [{"id": "clm_1", "status": "open"}]},
                            }
                        ],
                    },
                    [
                        G("Call it with no credentials and see the status", out="Missing Authorization"),
                        G("Call it with a made-up token and see a different error", out="invalid or lacks"),
                        G("Call it properly using the env var", curl="authorization.*hx_test_7Kq2", out="clm_1"),
                    ],
                    [
                        "curl https://api.helix.dev/v1/claims",
                        'curl -H "Authorization: Bearer nope" https://api.helix.dev/v1/claims',
                        'curl -H "Authorization: Bearer $HELIX_TOKEN" https://api.helix.dev/v1/claims',
                    ],
                    [
                        "Add `-i` to see the status line.",
                        '`-H "Authorization: Bearer $HELIX_TOKEN"` (double quotes, so the variable expands).',
                    ],
                    files=False,
                ),
                code(
                    "Read a JWT",
                    "Write `jwt_claims(token)` that returns the **payload** of a JWT as a dict. Don't verify the signature, just decode it. Base64url drops `=` padding, so add it back first.",
                    "import base64, json\n\ndef jwt_claims(token):\n    pass\n",
                    'import base64, json\n\ndef jwt_claims(token):\n    payload = token.split(".")[1]\n    payload += "=" * (-len(payload) % 4)\n    return json.loads(base64.urlsafe_b64decode(payload))',
                    [
                        T(f'jwt_claims("{JWT}")["role"]', '"adjuster"'),
                        T(f'jwt_claims("{JWT}")["sub"]', '"usr_42"'),
                        T(f'sorted(jwt_claims("{JWT}"))', '["exp", "role", "sub"]'),
                    ],
                    [
                        "Split on `.` and take part 1.",
                        'Pad with `"=" * (-len(p) % 4)`, then `base64.urlsafe_b64decode` and `json.loads`.',
                    ],
                    lang="py",
                ),
                mcq(
                    "Your nightly sync service calls the client's API with no user involved. Which OAuth flow?",
                    ["Client credentials", "Authorization code", "Implicit", "Device code"],
                    0,
                    "Machine to machine means client credentials: a short-lived token from a client id and secret.",
                ),
                mcq(
                    "Anyone can decode a JWT payload. So what stops forgery?",
                    ["The signature, checked with the issuer's key", "Base64 encoding", "HTTPS alone", "The exp claim"],
                    0,
                    "Never trust claims from a token you have not verified, including the `alg` header.",
                ),
            ],
            node="authentication",
        ),
        L(
            "api5",
            "Errors, retries and rate limits",
            "Back off politely and never double-charge.",
            "The client's ERP API allows 100 requests a minute and goes down every Tuesday. Your sync must handle both without waking anyone up.",
            [
                learn(
                    "Retry the right things, the right way",
                    "Retry **429** and **5xx** responses, and network errors. Never retry 4xx validation errors. Back off exponentially with **jitter** (1s, 2s, 4s… plus randomness), honour `Retry-After`, and cap your attempts. Make writes idempotent so a retry cannot double-apply.",
                    "delay = min(cap, base * 2 ** attempt) + random.uniform(0, 1)",
                    lang="py",
                ),
                term(
                    "Hit the limit",
                    "This endpoint allows 3 calls. Find the limit and the server's advice.",
                    {"api": [{"u": "https://api.helix.dev/v1/inventory", "rate": 3, "b": {"sku": "HX-9", "qty": 41}}]},
                    [
                        G("Call it until you get rate limited", out="rate_limited"),
                        G("Read the Retry-After header", out="retry-after: 2"),
                    ],
                    [
                        "curl https://api.helix.dev/v1/inventory",
                        "curl https://api.helix.dev/v1/inventory",
                        "curl https://api.helix.dev/v1/inventory",
                        "curl https://api.helix.dev/v1/inventory",
                        "curl -i https://api.helix.dev/v1/inventory",
                    ],
                    ["Use ↑ to repeat the last command.", "`curl -i` shows the headers."],
                    files=False,
                ),
                code(
                    "Should we retry?",
                    "Write `should_retry(status)`: True for 408, 429 and any 5xx, otherwise False.",
                    "def should_retry(status):\n    pass\n",
                    "def should_retry(status):\n    return status in (408, 429) or 500 <= status <= 599",
                    [
                        T("should_retry(429)", "True"),
                        T("should_retry(503)", "True"),
                        T("should_retry(400)", "False"),
                        T("should_retry(422)", "False"),
                        T("should_retry(200)", "False"),
                        T("should_retry(408)", "True"),
                    ],
                    lang="py",
                ),
                code(
                    "Call with retry",
                    "Write `call_with_retry(fn, max_attempts, sleep)`. `fn()` returns `(status, body)`. Return `body` on a 2xx. On a retryable status (use the rule above), call `sleep(seconds)` with `2 ** attempt` (1, 2, 4…) and try again. On any other status, raise `RuntimeError` immediately. After `max_attempts` calls, raise `RuntimeError`.",
                    "def call_with_retry(fn, max_attempts, sleep):\n    pass\n",
                    'def call_with_retry(fn, max_attempts, sleep):\n    for attempt in range(max_attempts):\n        status, body = fn()\n        if 200 <= status < 300:\n            return body\n        if not (status in (408, 429) or 500 <= status <= 599):\n            raise RuntimeError(f"non-retryable {status}")\n        if attempt < max_attempts - 1:\n            sleep(2 ** attempt)\n    raise RuntimeError("gave up")',
                    [
                        X(
                            'seq = iter([(503, None), (429, None), (200, {"ok": 1})])\nwaits = []\nassert call_with_retry(lambda: next(seq), 5, waits.append) == {"ok": 1}\nassert waits == [1, 2], f"sleeps were {waits}"',
                            "retries 503 and 429 with 1s and 2s backoff",
                        ),
                        X(
                            'calls = []\ndef f():\n    calls.append(1)\n    return (422, {"error": "bad"})\ntry:\n    call_with_retry(f, 5, lambda s: None)\n    raise AssertionError("should raise")\nexcept RuntimeError:\n    pass\nassert len(calls) == 1, "422 must not be retried"',
                            "does not retry a 422",
                        ),
                        X(
                            'n = []\ndef f():\n    n.append(1)\n    return (500, None)\ntry:\n    call_with_retry(f, 3, lambda s: None)\n    raise AssertionError("should raise")\nexcept RuntimeError:\n    pass\nassert len(n) == 3',
                            "gives up after max_attempts",
                        ),
                    ],
                    [
                        "Loop `for attempt in range(max_attempts):` and unpack `status, body = fn()`.",
                        "The sleep is `2 ** attempt`, and only between attempts.",
                    ],
                    lang="py",
                ),
                flash(
                    "Which errors should you NOT retry?",
                    "4xx client errors such as 400, 401, 403, 404 and 422. Retrying won't fix bad input. The exceptions are 408 and 429.",
                ),
            ],
        ),
        L(
            "api6",
            "Webhooks and API security",
            "Verify signatures, validate input, avoid the OWASP classics.",
            "You expose a webhook so the client's system can notify your service. Anyone on the internet can also POST to it unless you verify signatures.",
            [
                learn(
                    "Trust, but verify",
                    "Webhook senders sign the raw body with a shared secret, using **HMAC-SHA256**. Recompute the signature and compare with `hmac.compare_digest`, which runs in constant time.\n\nThen validate the payload, reject anything stale, and make processing idempotent by event id. The top API risk is **BOLA**: always check that this caller may access *this* object id.",
                    "import hmac, hashlib\nexpected = hmac.new(secret, raw_body, hashlib.sha256).hexdigest()\nok = hmac.compare_digest(expected, header_sig)",
                    lang="py",
                ),
                code(
                    "Verify a webhook",
                    "Write `verify(secret, body, signature)`: all three are strings. Compute the HMAC-SHA256 hex digest of `body` with `secret` (both UTF-8) and return whether it equals `signature`, compared in constant time. A signature written as `sha256=<hex>` must also work.",
                    "import hmac, hashlib\n\ndef verify(secret, body, signature):\n    pass\n",
                    'import hmac, hashlib\n\ndef verify(secret, body, signature):\n    sig = signature.split("=", 1)[1] if signature.startswith("sha256=") else signature\n    expected = hmac.new(secret.encode(), body.encode(), hashlib.sha256).hexdigest()\n    return hmac.compare_digest(expected, sig)',
                    [
                        X(
                            's = hmac.new(b"whsec", b\'{"id":1}\', hashlib.sha256).hexdigest()\nassert verify("whsec", \'{"id":1}\', s) is True',
                            "accepts a valid signature",
                        ),
                        X(
                            's = hmac.new(b"whsec", b\'{"id":1}\', hashlib.sha256).hexdigest()\nassert verify("whsec", \'{"id":1}\', "sha256=" + s) is True',
                            "accepts the sha256= prefix",
                        ),
                        X('assert verify("whsec", \'{"id":2}\', "deadbeef") is False', "rejects a forged one"),
                        {"src": "compare_digest", "n": "uses a constant-time comparison"},
                    ],
                    [
                        "`hmac.new(secret.encode(), body.encode(), hashlib.sha256).hexdigest()`",
                        "Strip an optional `sha256=` prefix, then use `hmac.compare_digest`.",
                    ],
                    lang="py",
                ),
                term(
                    "Register a webhook",
                    "Create a webhook subscription. The API is strict about its input.",
                    {
                        "api": [
                            {
                                "m": "POST",
                                "u": "https://api.helix.dev/v1/webhooks",
                                "auth": "Bearer hx_test_7Kq2",
                                "json": ["url", "events"],
                                "s": 201,
                                "b": {"id": "wh_77", "secret": "whsec_…"},
                            }
                        ],
                        "env": {"HELIX_TOKEN": "hx_test_7Kq2"},
                    },
                    [
                        G("POST without a JSON content type and see 415", out="unsupported_media_type"),
                        G("Send JSON missing a field and see 422", out="validation_error"),
                        G("Create it (201) with `url` and `events`", out="wh_77"),
                    ],
                    [
                        'curl -X POST -H "Authorization: Bearer $HELIX_TOKEN" -d \'{"url":"https://x"}\' https://api.helix.dev/v1/webhooks',
                        'curl -X POST -H "Authorization: Bearer $HELIX_TOKEN" -H "Content-Type: application/json" -d \'{"url":"https://x"}\' https://api.helix.dev/v1/webhooks',
                        'curl -X POST -H "Authorization: Bearer $HELIX_TOKEN" -H "Content-Type: application/json" -d \'{"url":"https://hooks.fde.dev/helix","events":["order.paid"]}\' https://api.helix.dev/v1/webhooks',
                    ],
                    [
                        "`curl -X POST -H \"Authorization: Bearer $HELIX_TOKEN\" -d '{…}' URL`",
                        'Add `-H "Content-Type: application/json"`.',
                        'The body needs `"url"` and `"events"` (a list).',
                    ],
                    files=False,
                ),
                mcq(
                    "`GET /v1/claims/1043` returns another customer's claim when you are logged in as yourself. Which OWASP risk is this?",
                    ["Broken Object Level Authorization (BOLA)", "SQL injection", "XSS", "Rate limiting"],
                    0,
                    "Authentication passed, but the object-level check is missing. It is the number one API vulnerability.",
                ),
                mcq(
                    "Why `hmac.compare_digest` instead of `==`?",
                    [
                        "It takes the same time whatever the input, so attackers cannot learn the signature byte by byte from timing",
                        "It is faster",
                        "It handles unicode",
                        "It is required by HTTP",
                    ],
                    0,
                    "Comparing with == can return early at the first wrong byte, and that timing difference leaks information.",
                ),
            ],
            node="api-security",
        ),
    ],
    boss=dict(
        t="Sync the flaky partner API",
        client="Kestrel Parts · their ERP team",
        who="Tomás (Kestrel IT)",
        time=720,
        xp=340,
        brief="Kestrel's ERP API pages with cursors, rate limits you at random and sometimes returns the same record twice. Write the sync that gets every record exactly once.",
        open="our ERP API is… quirky. the last vendor's sync missed about 8% of orders. can you do better?",
        pings=[
            [120, "Tomás (Kestrel IT)", "oh and it 429s when you look at it funny"],
            [420, "Tomás (Kestrel IT)", "duplicates across pages are a known bug on our side, sorry"],
            [600, "Tomás (Kestrel IT)", "how is it going?"],
        ],
        steps=[
            code(
                "Page through it",
                'Write `fetch_all(get_page)`. `get_page(cursor)` returns `{"items": [...], "next": cursor_or_None}`; the first call uses `cursor=None`. Return every item across all pages, in order.',
                "def fetch_all(get_page):\n    pass\n",
                'def fetch_all(get_page):\n    out, cursor = [], None\n    while True:\n        page = get_page(cursor)\n        out.extend(page["items"])\n        cursor = page["next"]\n        if cursor is None:\n            return out',
                [
                    X(
                        'pages = {None: {"items": [1, 2], "next": "a"}, "a": {"items": [3], "next": "b"}, "b": {"items": [], "next": None}}\nassert fetch_all(lambda c: pages[c]) == [1, 2, 3]',
                        "follows cursors to the end",
                    ),
                    X('assert fetch_all(lambda c: {"items": [], "next": None}) == []', "handles an empty result"),
                ],
                lang="py",
            ),
            code(
                "Exactly once, under fire",
                'Write `sync(get_page, sleep)`. Like before, except `get_page` sometimes returns `{"status": 429}` instead of a page: call `sleep(1)` and retry the **same** cursor, at most 5 times in a row (then raise `RuntimeError`). Items are dicts with an `id`; drop duplicates (keep the first). Return the list.',
                "def sync(get_page, sleep):\n    pass\n",
                'def sync(get_page, sleep):\n    out, seen, cursor = [], set(), None\n    while True:\n        for attempt in range(6):\n            page = get_page(cursor)\n            if page.get("status") != 429:\n                break\n            if attempt == 5:\n                raise RuntimeError("rate limited too long")\n            sleep(1)\n        for it in page["items"]:\n            if it["id"] not in seen:\n                seen.add(it["id"])\n                out.append(it)\n        cursor = page["next"]\n        if cursor is None:\n            return out',
                [
                    X(
                        'calls = {"n": 0}\ndef gp(c):\n    calls["n"] += 1\n    if calls["n"] in (1, 3):\n        return {"status": 429}\n    return {None: {"items": [{"id": 1}, {"id": 2}], "next": "x"}, "x": {"items": [{"id": 2}, {"id": 3}], "next": None}}[c]\nslept = []\nr = sync(gp, slept.append)\nassert [i["id"] for i in r] == [1, 2, 3], r\nassert slept == [1, 1]',
                        "retries 429s and removes duplicates",
                    ),
                    X(
                        'def gp(c):\n    return {"status": 429}\ntry:\n    sync(gp, lambda s: None)\n    raise AssertionError("should give up")\nexcept RuntimeError:\n    pass',
                        "gives up after 5 retries in a row",
                    ),
                ],
                [
                    "Keep a `seen` set of ids.",
                    "Wrap each page fetch in a small retry loop that re-asks for the same cursor.",
                ],
                lang="py",
            ),
        ],
    ),
)
