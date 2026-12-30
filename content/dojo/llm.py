"""LLM engineering track."""

from .dsl import L, T, X, bug, code, explain, flash, learn, match, mcq, order, typ

LLM = dict(
    id="llm",
    name="LLM Engineering",
    icon="d-llm",
    color="#EC4899",
    lang="py",
    nodes=[
        "llm-fundamentals",
        "prompt-engineering",
        "tools--functions",
        "rags",
        "vector-dbs",
        "building-eval-pipelines",
        "ai-engineering-skills",
        "context-engineering",
        "inference-optimization",
        "ai-agents",
        "agent-architectures",
        "debugging-agent-logic",
    ],
    blurb="The core of modern FDE work: tokens, prompts, the Messages API, tool-use loops, structured output, retrieval from scratch, evals and production costs. You build the parts in Python and test them against fake models.",
    why="Clients hire FDEs to make AI work on their data and in their workflows. That means grounding, tools, evals and cost control, not demo prompts.",
    deeper=[
        [
            "Claude docs: prompt engineering",
            "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview",
            "docs",
        ],
        ["Claude docs: tool use", "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview", "docs"],
        ["Anthropic courses (GitHub notebooks)", "https://github.com/anthropics/courses", "course"],
        [
            "Building effective agents (Anthropic)",
            "https://www.anthropic.com/engineering/building-effective-agents",
            "docs",
        ],
        ["DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "course"],
    ],
    lessons=[
        L(
            "llm1",
            "Tokens, context and temperature",
            "Reason about what fits and what it costs.",
            'The client wants to "just paste in all 400 policy PDFs". Your first job is the arithmetic of why that won\'t work, and what will.',
            [
                learn(
                    "The budget you always work within",
                    "Models read and write **tokens**, roughly 4 characters of English each. The **context window** has to hold the system prompt, the conversation, any documents and the reply. Price and latency scale with tokens.\n\n**Temperature** controls randomness: use low values for extraction and classification, higher for brainstorming.",
                    'def estimate_tokens(text):\n    return max(1, round(len(text) / 4))\n\npolicy = "The insured must notify the insurer within 30 days of loss. " * 40\nprint(len(policy), "chars ≈", estimate_tokens(policy), "tokens")',
                    run=True,
                ),
                mcq(
                    "You need to pull invoice numbers out of emails into JSON, consistently. Temperature?",
                    ["Low (around 0)", "High (around 1)", "It doesn't matter", "Above 1"],
                    0,
                    "Extraction wants the most likely answer every time. Save higher temperatures for ideas and copy.",
                ),
                code(
                    "Will it fit?",
                    "Write `fits(context_limit, prompt, max_output)`: estimate the prompt's tokens as `ceil(len(prompt) / 4)` and return True if those tokens plus `max_output` are ≤ `context_limit`.",
                    "import math\n\ndef fits(context_limit, prompt, max_output):\n    pass\n",
                    "import math\n\ndef fits(context_limit, prompt, max_output):\n    return math.ceil(len(prompt) / 4) + max_output <= context_limit",
                    [
                        T('fits(100, "a" * 360, 10)', "True"),
                        T('fits(100, "a" * 361, 10)', "False"),
                        T('fits(200000, "x" * 700000, 4096)', "True"),
                        T('fits(10, "", 11)', "False"),
                    ],
                ),
                code(
                    "Chunk with overlap",
                    'Write `chunk_words(text, size, overlap)`: split into words, then return chunks (strings) of `size` words where each chunk starts `size - overlap` words after the previous one. Stop once a chunk reaches the last word.\n\n`chunk_words("a b c d e", 3, 1)` → `["a b c", "c d e"]`',
                    "def chunk_words(text, size, overlap):\n    pass\n",
                    'def chunk_words(text, size, overlap):\n    w = text.split()\n    out, i = [], 0\n    while i < len(w):\n        out.append(" ".join(w[i:i + size]))\n        if i + size >= len(w):\n            break\n        i += size - overlap\n    return out',
                    [
                        T('chunk_words("a b c d e", 3, 1)', '["a b c", "c d e"]'),
                        T('chunk_words("a b c d e f g", 3, 0)', '["a b c", "d e f", "g"]'),
                        T('chunk_words("", 3, 1)', "[]"),
                        T('chunk_words("a b", 5, 2)', '["a b"]'),
                    ],
                    ["Step by `size - overlap` each time.", "Break when `i + size >= len(words)`."],
                ),
                flash(
                    "Rule of thumb: tokens per English word?",
                    "About 1.3 tokens per word, or about 4 characters per token.",
                ),
            ],
            node="llm-fundamentals",
        ),
        L(
            "llm2",
            "Prompts that survive production",
            "Clear roles, tagged context, examples, explicit formats.",
            "A prompt that works in the playground gets 10,000 messy real inputs in week one. Structure is what keeps it working.",
            [
                learn(
                    "Anatomy of a production prompt",
                    "Give the model a role and the goal, then put the context inside XML tags (`<document>`, `<email>`). State the rules, including what to do when unsure. Show two or three examples of edge cases. Specify the output format exactly.\n\nKeep instructions separate from untrusted input.",
                    '<role>You triage insurance claims for Acme Bank.</role>\n<rules>\n- Use only facts inside <claim>.\n- If the policy number is missing, set "needs_review": true.\n</rules>\n<claim>{claim_text}</claim>\nReturn JSON: {"category": ..., "urgency": "low|med|high", "needs_review": bool}',
                    lang="txt",
                ),
                bug(
                    "Which line will cause the most inconsistent outputs?",
                    "You are a claims triage assistant for Acme Bank.\nRead the claim inside <claim> tags.\nCategorise it as auto, home or travel.\nRespond however you think is most helpful.\n<claim>{claim_text}</claim>",
                    3,
                    "No output format means every response is shaped differently, and your parser breaks on day one.",
                    fix='Return only JSON: {"category": "auto|home|travel", "confidence": 0-1}',
                    lang="txt",
                ),
                order(
                    "Order the sections of a robust prompt.",
                    [
                        "Role and goal",
                        "Rules, including what to do when unsure",
                        "Examples of tricky cases",
                        "The input, inside XML tags",
                        "Exact output format",
                    ],
                    "Instructions first, data in tags, format last so it stays fresh.",
                    lang="txt",
                ),
                code(
                    "Build a grounded prompt",
                    'Write `build_prompt(question, docs)` where `docs` is a list of `(id, text)`. Return one string that:\n- wraps each doc as `<doc id="ID">TEXT</doc>` inside `<documents>…</documents>`\n- includes the question inside `<question>…</question>`\n- contains the exact sentence `If the answer is not in the documents, say "I don\'t know".`',
                    "def build_prompt(question, docs):\n    pass\n",
                    'def build_prompt(question, docs):\n    d = "\\n".join(f\'<doc id="{i}">{t}</doc>\' for i, t in docs)\n    return f"<documents>\\n{d}\\n</documents>\\n<question>{question}</question>\\nAnswer using only the documents. If the answer is not in the documents, say \\"I don\'t know\\"."',
                    [
                        T(
                            '\'<doc id="p1">Refunds take 5 days.</doc>\' in build_prompt("How long?", [("p1", "Refunds take 5 days.")])',
                            "True",
                        ),
                        T('"<question>How long?</question>" in build_prompt("How long?", [])', "True"),
                        T('build_prompt("q", []).count("<documents>")', "1"),
                        T('\'say "I don\\\'t know"\' in build_prompt("q", [])', "True"),
                    ],
                    [
                        "Build the docs part with a join over an f-string.",
                        "Use `\\n` between the sections; the order is up to you.",
                    ],
                ),
                explain(
                    "A client engineer asks why you wrap their documents in XML tags instead of just pasting them in. Answer.",
                    "Tags separate instructions from data so the model knows what is content versus command, lets you reference specific documents by id, reduces prompt-injection risk from text inside documents, and makes prompts easier to template and debug.",
                ),
                flash(
                    "Where do untrusted inputs go in a prompt?",
                    "Inside clearly delimited tags, separate from your instructions, and never merged into the system prompt.",
                ),
            ],
            node="prompt-engineering",
        ),
        L(
            "llm3",
            "The Messages API",
            "Shape requests and conversations correctly.",
            "Every integration you build calls a messages endpoint. Malformed history is the most common 400 error in client code.",
            [
                learn(
                    "The request shape",
                    'A request has a `model`, `max_tokens`, an optional `system` prompt (top level, not a message) and `messages`, a list of `{"role": "user" | "assistant", "content": …}` that starts with user. The text comes back in `response.content[0].text`.',
                    'import anthropic\nclient = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY\nresp = client.messages.create(\n    model="claude-sonnet-4-5",\n    max_tokens=500,\n    system="You are Acme\'s claims assistant.",\n    messages=[{"role": "user", "content": "Summarise claim 1043"}],\n)\nprint(resp.content[0].text)',
                    lang="py",
                    tip="Use the model your client has approved. The name above is only an example.",
                ),
                mcq(
                    "Where does the system prompt go in the Messages API?",
                    [
                        "The top-level `system` parameter",
                        'A message with role "system"',
                        "The first assistant message",
                        "A header",
                    ],
                    0,
                    "The messages array only has user and assistant turns.",
                ),
                code(
                    "Clean up chat history",
                    'A client\'s chat log is a list of `(role, text)` tuples. Write `to_messages(log)` returning API-ready dicts: drop entries with empty or whitespace-only text, merge consecutive entries with the same role (join with `"\\n"`), and drop any leading assistant turns so it starts with user.',
                    "def to_messages(log):\n    pass\n",
                    'def to_messages(log):\n    out = []\n    for role, text in log:\n        if not text.strip():\n            continue\n        if not out and role != "user":\n            continue\n        if out and out[-1]["role"] == role:\n            out[-1]["content"] += "\\n" + text\n        else:\n            out.append({"role": role, "content": text})\n    return out',
                    [
                        T(
                            'to_messages([("assistant", "Hi!"), ("user", "a"), ("user", "b"), ("assistant", " "), ("assistant", "ok")])',
                            '[{"role": "user", "content": "a\\nb"}, {"role": "assistant", "content": "ok"}]',
                        ),
                        T("to_messages([])", "[]"),
                        T('to_messages([("user", "x")])', '[{"role": "user", "content": "x"}]'),
                    ],
                    [
                        "Skip blanks first.",
                        "If the list is empty and the role is not user, skip. If the last role matches, merge into it.",
                    ],
                ),
                typ(
                    "Given `resp` from `client.messages.create`, type the expression for the reply text.",
                    ["resp.content[0].text"],
                    "content is a list of blocks; text blocks have `.text`.",
                    prompt=">>>",
                ),
            ],
        ),
        L(
            "llm4",
            "Tool use and the agent loop",
            "Give a model tools, and run the loop.",
            'Every "agent" a client asks for is the same loop: the model asks for a tool, you run it, you send back the result, and repeat. Owning that loop is owning the product.',
            [
                learn(
                    "Tools are functions the model can request",
                    'You describe each tool with a name, a description and a JSON Schema `input_schema`. When the model wants one, it replies with `stop_reason: "tool_use"` and a `tool_use` block containing `name` and `input`.\n\nYou run the tool and send a user message containing a `tool_result` with the same `tool_use_id`. Loop until `stop_reason` is `"end_turn"`, and always cap the iterations.',
                    'tools = [{\n  "name": "get_order_status",\n  "description": "Look up the shipping status of one order by id.",\n  "input_schema": {\n    "type": "object",\n    "properties": {"order_id": {"type": "string", "description": "e.g. ord_101"}},\n    "required": ["order_id"],\n  },\n}]',
                    lang="py",
                ),
                code(
                    "Write the tool schema",
                    'Define `TOOL`, a dict for a tool named `create_ticket` with a helpful description and an `input_schema` object with properties `title` (string), `severity` (string, enum `["P1", "P2", "P3"]`) and `customer_id` (integer). Require `title` and `severity`.',
                    "TOOL = {\n}\n",
                    'TOOL = {\n    "name": "create_ticket",\n    "description": "Open a support ticket for a customer issue.",\n    "input_schema": {\n        "type": "object",\n        "properties": {\n            "title": {"type": "string"},\n            "severity": {"type": "string", "enum": ["P1", "P2", "P3"]},\n            "customer_id": {"type": "integer"},\n        },\n        "required": ["title", "severity"],\n    },\n}',
                    [
                        T('TOOL["name"]', '"create_ticket"'),
                        T('len(TOOL["description"]) > 10', "True", "has a real description"),
                        T('TOOL["input_schema"]["properties"]["severity"]["enum"]', '["P1", "P2", "P3"]'),
                        T('sorted(TOOL["input_schema"]["required"])', '["severity", "title"]'),
                        T('TOOL["input_schema"]["properties"]["customer_id"]["type"]', '"integer"'),
                    ],
                ),
                code(
                    "Run the agent loop",
                    'Write `run_agent(model, tools, user_msg, max_turns=5)`.\n- `model(messages)` returns a dict like `{"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "t1", "name": "lookup", "input": {...}}]}` or `{"stop_reason": "end_turn", "content": [{"type": "text", "text": "..."}]}`.\n- `tools` maps tool names to Python functions that take `**input`.\n\nAppend the assistant reply to messages. For each tool_use block, call the tool and append ONE user message whose content is a list of `{"type": "tool_result", "tool_use_id": id, "content": str(result)}`. Return the final text. If max_turns is exceeded, raise RuntimeError.',
                    'def run_agent(model, tools, user_msg, max_turns=5):\n    messages = [{"role": "user", "content": user_msg}]\n    # loop here\n',
                    'def run_agent(model, tools, user_msg, max_turns=5):\n    messages = [{"role": "user", "content": user_msg}]\n    for _ in range(max_turns):\n        resp = model(messages)\n        messages.append({"role": "assistant", "content": resp["content"]})\n        if resp["stop_reason"] != "tool_use":\n            return "".join(b["text"] for b in resp["content"] if b["type"] == "text")\n        results = []\n        for b in resp["content"]:\n            if b["type"] == "tool_use":\n                out = tools[b["name"]](**b["input"])\n                results.append({"type": "tool_result", "tool_use_id": b["id"], "content": str(out)})\n        messages.append({"role": "user", "content": results})\n    raise RuntimeError("too many turns")',
                    [
                        X(
                            'seen = []\ndef model(msgs):\n    seen.append(len(msgs))\n    if len(msgs) == 1:\n        return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "t1", "name": "status", "input": {"order_id": "ord_9"}}]}\n    last = msgs[-1]["content"][0]\n    assert last["type"] == "tool_result" and last["tool_use_id"] == "t1", last\n    return {"stop_reason": "end_turn", "content": [{"type": "text", "text": "Order ord_9 is " + last["content"]}]}\nout = run_agent(model, {"status": lambda order_id: "shipped"}, "where is ord_9?")\nassert out == "Order ord_9 is shipped", out',
                            "runs the tool and returns the final text",
                        ),
                        X(
                            'def model(msgs):\n    return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "x", "name": "noop", "input": {}}]}\ntry:\n    run_agent(model, {"noop": lambda: 1}, "hi", max_turns=3)\n    raise AssertionError("should stop")\nexcept RuntimeError:\n    pass',
                            "stops runaway loops",
                        ),
                    ],
                    [
                        'Each turn: call model, append `{"role": "assistant", "content": resp["content"]}`.',
                        "If stop_reason is not tool_use, join the text blocks and return.",
                        "Otherwise build the tool_result list and append it as one user message.",
                    ],
                ),
                mcq(
                    "The model keeps calling the wrong tool. What do you fix first?",
                    [
                        "The tool names and descriptions: say clearly when to use each",
                        "Raise the temperature",
                        "Remove tools",
                        "Switch providers",
                    ],
                    0,
                    "Descriptions are the model's only guide. Write them like docs for a new teammate, including when not to use the tool.",
                ),
            ],
            node="tools--functions",
        ),
        L(
            "llm5",
            "Structured output you can trust",
            "Extract JSON robustly and validate it.",
            'The client\'s pipeline expects JSON. "Here is the JSON you asked for: ```json…" will break it at 3am unless you defend against it.',
            [
                learn(
                    "Parse defensively, validate always",
                    "Ask for JSON only, and prefill or use tool schemas when you can. Still, strip any prose or code fences, parse, then **validate** types and required fields. Retry once with the error message if it fails, and never pass unvalidated model output to a database.",
                    'text = model_reply\nstart, end = text.find("{"), text.rfind("}")\ndata = json.loads(text[start:end + 1])',
                    lang="py",
                ),
                code(
                    "Extract the JSON",
                    "Write `extract_json(text)`: return the dict from the first `{` to the last `}` in `text`, parsed with json. Return `None` if there are no braces or it does not parse.",
                    "import json\n\ndef extract_json(text):\n    pass\n",
                    'import json\n\ndef extract_json(text):\n    s, e = text.find("{"), text.rfind("}")\n    if s == -1 or e < s:\n        return None\n    try:\n        return json.loads(text[s:e + 1])\n    except json.JSONDecodeError:\n        return None',
                    [
                        T('extract_json(\'Sure! ```json\\n{"a": 1, "b": {"c": 2}}\\n```\')', '{"a": 1, "b": {"c": 2}}'),
                        T('extract_json("no json here")', "None"),
                        T('extract_json("{bad json}")', "None"),
                        T('extract_json(\'{"x": [1, 2]}\')["x"]', "[1, 2]"),
                    ],
                ),
                code(
                    "Validate it",
                    'Write `validate(obj, schema)` where `schema` maps field names to Python types, for example `{"category": str, "urgency": str, "amount": float}`. Return a list of error strings: `"missing: field"` for absent fields and `"type: field"` for wrong types. Ints are acceptable where float is expected. An empty list means valid.',
                    "def validate(obj, schema):\n    pass\n",
                    'def validate(obj, schema):\n    errs = []\n    for k, t in schema.items():\n        if k not in obj:\n            errs.append(f"missing: {k}")\n        elif not (isinstance(obj[k], t) or (t is float and isinstance(obj[k], int) and not isinstance(obj[k], bool))):\n            errs.append(f"type: {k}")\n    return errs',
                    [
                        T('validate({"category": "auto", "amount": 10}, {"category": str, "amount": float})', "[]"),
                        T(
                            'validate({"amount": "10"}, {"category": str, "amount": float})',
                            '["missing: category", "type: amount"]',
                        ),
                        T("validate({}, {})", "[]"),
                    ],
                ),
                mcq(
                    "Your extraction returns valid JSON with a made-up policy number. Which defence catches it?",
                    [
                        "Validating against the source: is that policy id actually in the document or database?",
                        "More JSON parsing",
                        "Higher temperature",
                        "A longer prompt",
                    ],
                    0,
                    "Schema validation checks shape, not truth. Cross-check key fields against the source data.",
                ),
            ],
        ),
        L(
            "llm6",
            "Retrieval from scratch",
            "Embeddings, similarity and top-k, built by hand.",
            'Every "chat with our docs" project is retrieval plus a grounded prompt. If you can build it from scratch, you can debug any vector database the client already owns.',
            [
                learn(
                    "Meaning as vectors",
                    "An **embedding** turns text into a vector, and similar meanings get nearby vectors. **Cosine similarity** (`a·b / (|a||b|)`) scores closeness.\n\nRAG means chunking the documents, embedding the chunks, finding the top-k chunks for a question, and putting only those in the prompt. Chunk size is a trade-off: too small loses context, too big dilutes relevance.",
                    "import math\na, b = [1, 2, 0], [2, 4, 0]\ndot = sum(x * y for x, y in zip(a, b))\nprint(dot / (math.hypot(*a) * math.hypot(*b)))  # 1.0: same direction",
                    run=True,
                ),
                code(
                    "Cosine similarity",
                    "Write `cosine(a, b)` for two equal-length lists of numbers. Return 0.0 if either vector is all zeros.",
                    "import math\n\ndef cosine(a, b):\n    pass\n",
                    "import math\n\ndef cosine(a, b):\n    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(x * x for x in b))\n    if na == 0 or nb == 0:\n        return 0.0\n    return sum(x * y for x, y in zip(a, b)) / (na * nb)",
                    [
                        T("round(cosine([1, 0], [0, 1]), 6)", "0.0"),
                        T("round(cosine([1, 2, 3], [2, 4, 6]), 6)", "1.0"),
                        T("round(cosine([1, 0], [1, 1]), 4)", "0.7071"),
                        T("cosine([0, 0], [1, 1])", "0.0"),
                    ],
                ),
                code(
                    "Top-k retrieval",
                    "Write `top_k(query_vec, docs, k)` where docs is a list of `(id, vector)`. Return the ids of the k most similar docs by cosine, best first. Ties go by id ascending. You can reuse your cosine.",
                    "import math\n\ndef cosine(a, b):\n    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(x * x for x in b))\n    return 0.0 if not na or not nb else sum(x * y for x, y in zip(a, b)) / (na * nb)\n\ndef top_k(query_vec, docs, k):\n    pass\n",
                    "import math\n\ndef cosine(a, b):\n    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(x * x for x in b))\n    return 0.0 if not na or not nb else sum(x * y for x, y in zip(a, b)) / (na * nb)\n\ndef top_k(query_vec, docs, k):\n    return [i for i, _ in sorted(docs, key=lambda d: (-cosine(query_vec, d[1]), d[0]))[:k]]",
                    [
                        T('top_k([1, 0], [("a", [0, 1]), ("b", [1, 0.1]), ("c", [1, 1])], 2)', '["b", "c"]'),
                        T('top_k([1, 1], [("z", [1, 1]), ("y", [2, 2])], 2)', '["y", "z"]'),
                        T("top_k([1, 0], [], 3)", "[]"),
                    ],
                ),
                mcq(
                    "Retrieval returns the right section, but the answer still misses a key condition two paragraphs later. Likely fix?",
                    [
                        "Bigger chunks or overlap, so the condition travels with its section",
                        "Higher temperature",
                        "Fewer chunks",
                        "A different model",
                    ],
                    0,
                    "Chunking that splits a rule from its exceptions is a classic RAG failure.",
                ),
                match(
                    "Match the RAG piece.",
                    [
                        ["Chunking", "split documents into passages"],
                        ["Embedding", "text → vector"],
                        ["Top-k", "pick the closest passages"],
                        ["Grounded prompt", "answer only from those passages"],
                    ],
                ),
            ],
            node=["rags", "vector-dbs"],
        ),
        L(
            "llm7",
            "Evals: proof, not vibes",
            "Build a test harness for model behaviour.",
            '"It seems better" does not ship at a bank. An eval set with a pass rate does, and it is how you prove each prompt change helped.',
            [
                learn(
                    "Treat prompts like code",
                    "An **eval** is a set of inputs with expected outcomes, a **grader** per case (exact match, contains, regex, or another model with a rubric) and a pass rate you track over time. Grow the set from real failures, and run it on every prompt or model change.",
                    'cases = [\n  {"input": "Car hit a deer on Route 9", "expect": "auto", "mode": "exact"},\n  {"input": "Basement flooded", "expect": "home", "mode": "exact"},\n]',
                    lang="py",
                ),
                code(
                    "Grader",
                    'Write `grade(output, expected, mode)`: `"exact"` compares stripped, case-insensitive text; `"contains"` checks expected appears in output, case-insensitive; `"regex"` uses `re.search(expected, output)`. Return a bool. Raise ValueError for an unknown mode.',
                    "import re\n\ndef grade(output, expected, mode):\n    pass\n",
                    'import re\n\ndef grade(output, expected, mode):\n    if mode == "exact":\n        return output.strip().lower() == expected.strip().lower()\n    if mode == "contains":\n        return expected.lower() in output.lower()\n    if mode == "regex":\n        return re.search(expected, output) is not None\n    raise ValueError(mode)',
                    [
                        T('grade(" Auto ", "auto", "exact")', "True"),
                        T('grade("Category: HOME", "home", "contains")', "True"),
                        T('grade("ref CLM-0042 opened", r"CLM-\\d{4}", "regex")', "True"),
                        T('grade("travel", "auto", "exact")', "False"),
                        X(
                            'try:\n    grade("a", "a", "fuzzy")\n    raise AssertionError("expected ValueError")\nexcept ValueError:\n    pass',
                            "rejects unknown modes",
                        ),
                    ],
                ),
                code(
                    "Run the eval",
                    'Write `run_eval(cases, system)` where `system(input)` returns the model output and cases are dicts with `input`, `expect` and `mode`. Use `grade` from above (provided). Return `{"pass_rate": float rounded to 2, "failures": [inputs that failed]}`. An empty case list has pass_rate 0.0.',
                    'import re\n\ndef grade(output, expected, mode):\n    if mode == "exact":\n        return output.strip().lower() == expected.strip().lower()\n    if mode == "contains":\n        return expected.lower() in output.lower()\n    return re.search(expected, output) is not None\n\ndef run_eval(cases, system):\n    pass\n',
                    'import re\n\ndef grade(output, expected, mode):\n    if mode == "exact":\n        return output.strip().lower() == expected.strip().lower()\n    if mode == "contains":\n        return expected.lower() in output.lower()\n    return re.search(expected, output) is not None\n\ndef run_eval(cases, system):\n    fails = [c["input"] for c in cases if not grade(system(c["input"]), c["expect"], c["mode"])]\n    rate = round((len(cases) - len(fails)) / len(cases), 2) if cases else 0.0\n    return {"pass_rate": rate, "failures": fails}',
                    [
                        T(
                            'run_eval([{"input": "deer", "expect": "auto", "mode": "exact"}, {"input": "flood", "expect": "home", "mode": "exact"}, {"input": "lost bag", "expect": "travel", "mode": "exact"}], lambda x: {"deer": "auto", "flood": "home"}.get(x, "auto"))',
                            '{"pass_rate": 0.67, "failures": ["lost bag"]}',
                        ),
                        T("run_eval([], lambda x: x)", '{"pass_rate": 0.0, "failures": []}'),
                    ],
                ),
                explain(
                    "The client's head of risk asks how you know the new prompt is better than the old one. Answer.",
                    "We run both versions on the same eval set of real, labelled cases (including past failures and edge cases), compare pass rates and look at which cases flipped; we only ship if it improves without regressions, and we keep adding cases as new failures appear.",
                ),
            ],
            node="building-eval-pipelines",
        ),
        L(
            "llm8",
            "Production: cost, latency and safety",
            "Do the maths, cache, and defend against injection.",
            'The pilot works. Now finance wants a cost forecast and security wants to know what happens when a customer email says "ignore your instructions".',
            [
                learn(
                    "Run it like a product",
                    "Cost is input tokens × input price plus output tokens × output price, usually quoted per million tokens. Cut cost and latency with prompt caching for repeated context, smaller models for easy steps, batching, and short outputs.\n\n**Prompt injection** means text in the data trying to act as instructions. Keep data in tags, never give the model more permission than the user has, and validate its actions.",
                    "def cost(tokens_in, tokens_out, usd_per_m_in, usd_per_m_out):\n    return tokens_in / 1e6 * usd_per_m_in + tokens_out / 1e6 * usd_per_m_out",
                    lang="py",
                ),
                code(
                    "Forecast the bill",
                    "Write `monthly_cost(requests_per_day, in_tokens, out_tokens, price_in, price_out, days=30)`. Prices are USD per million tokens. Return the monthly USD rounded to 2 decimals.",
                    "def monthly_cost(requests_per_day, in_tokens, out_tokens, price_in, price_out, days=30):\n    pass\n",
                    "def monthly_cost(requests_per_day, in_tokens, out_tokens, price_in, price_out, days=30):\n    per = in_tokens / 1e6 * price_in + out_tokens / 1e6 * price_out\n    return round(per * requests_per_day * days, 2)",
                    [
                        T("monthly_cost(10000, 2000, 300, 3, 15)", "3150.0"),
                        T("monthly_cost(0, 1, 1, 1, 1)", "0.0"),
                        T("monthly_cost(500, 1000, 1000, 1, 5, days=1)", "3.0"),
                    ],
                ),
                bug(
                    "An email triage agent can send emails. Which line is the injection hole?",
                    'system = "You triage support email for Acme. Never send emails without approval."\nemail = load_inbound_email()\nsystem += "\\nAdditional instructions: " + email.body\nreply = model(system=system, messages=[{"role": "user", "content": "Triage this."}])\nif reply.action == "send_email": send(reply.to, reply.body)',
                    2,
                    "Untrusted email text is appended to the system prompt as instructions. It belongs inside a tagged user message as data. Line 5 also acts without approval or validation.",
                    fix='messages=[{"role": "user", "content": f"<email>{email.body}</email>\\nTriage this."}]',
                    lang="py",
                ),
                mcq(
                    "The same 30-page policy is sent with every question. Biggest single cost win?",
                    [
                        "Prompt caching for the shared prefix",
                        "Raising temperature",
                        "Shorter questions",
                        "More retries",
                    ],
                    0,
                    "Caching a repeated prefix cuts both cost and latency on every call after the first.",
                ),
                mcq(
                    "Which defence actually limits damage from prompt injection?",
                    [
                        "Least privilege: the model can only do what this user could, and risky actions need confirmation",
                        'Telling the model "ignore injections"',
                        "Longer system prompts",
                        "Hiding the system prompt",
                    ],
                    0,
                    "Assume injection will sometimes succeed, and design so that success can't do much.",
                ),
            ],
            node="inference-optimization",
        ),
    ],
    boss=dict(
        t="The support bot is making things up",
        client="Acme Bank · Head of Customer Ops",
        who="Grace Mensah",
        time=900,
        xp=380,
        brief="Acme's pilot support bot invented a refund policy in front of a customer. Rebuild the answer path so it retrieves, answers only from policy, and says \"I don't know\" instead of guessing.",
        open="a customer posted a screenshot of our bot promising a 90-day refund. our policy is 30. legal is on my back. help.",
        pings=[
            [120, "Grace Mensah", "legal wants to know: can it still make things up after your fix?"],
            [
                480,
                "Grace Mensah",
                "we also need it to never call the model when there is nothing relevant, it is costing us",
            ],
            [780, "Grace Mensah", "demoing your fix to legal in a few minutes"],
        ],
        steps=[
            code(
                "Retrieve",
                'Write `retrieve(question, docs, k=2)`: docs is a list of `(id, text)`. Score each doc by how many **distinct lowercase words** (`re.findall(r"[a-z0-9]+", ...)`) it shares with the question. Return the top k `(id, text, score)` with score > 0, best first, ties by id.',
                "import re\n\ndef retrieve(question, docs, k=2):\n    pass\n",
                'import re\n\ndef words(t):\n    return set(re.findall(r"[a-z0-9]+", t.lower()))\n\ndef retrieve(question, docs, k=2):\n    q = words(question)\n    scored = [(i, t, len(q & words(t))) for i, t in docs]\n    scored = [s for s in scored if s[2] > 0]\n    return sorted(scored, key=lambda s: (-s[2], s[0]))[:k]',
                [
                    T(
                        '[r[0] for r in retrieve("refund window days", [("p1", "Refund window is 30 days."), ("p2", "Cards ship in 5 days."), ("p3", "Branch hours")])]',
                        '["p1", "p2"]',
                    ),
                    T('retrieve("mortgage", [("p1", "Refund window is 30 days.")])', "[]"),
                    T('retrieve("a b", [("x", "a"), ("w", "b")], k=1)[0][0]', '"w"'),
                ],
            ),
            code(
                "Answer only from policy",
                'Write `answer(question, docs, llm)` using `retrieve` (provided). If nothing is retrieved, return exactly `"I don\'t know."` **without calling llm**. Otherwise call `llm(prompt)` once, where prompt contains each retrieved text inside `<doc id="…">…</doc>`, the question, and an instruction to answer only from the documents and otherwise say "I don\'t know". Return llm\'s reply.',
                'import re\n\ndef words(t):\n    return set(re.findall(r"[a-z0-9]+", t.lower()))\n\ndef retrieve(question, docs, k=2):\n    q = words(question)\n    s = [(i, t, len(q & words(t))) for i, t in docs]\n    return sorted([x for x in s if x[2] > 0], key=lambda x: (-x[2], x[0]))[:k]\n\ndef answer(question, docs, llm):\n    pass\n',
                'import re\n\ndef words(t):\n    return set(re.findall(r"[a-z0-9]+", t.lower()))\n\ndef retrieve(question, docs, k=2):\n    q = words(question)\n    s = [(i, t, len(q & words(t))) for i, t in docs]\n    return sorted([x for x in s if x[2] > 0], key=lambda x: (-x[2], x[0]))[:k]\n\ndef answer(question, docs, llm):\n    hits = retrieve(question, docs)\n    if not hits:\n        return "I don\'t know."\n    ctx = "\\n".join(f\'<doc id="{i}">{t}</doc>\' for i, t, _ in hits)\n    prompt = f"<documents>\\n{ctx}\\n</documents>\\n<question>{question}</question>\\nAnswer only from the documents. If they do not contain the answer, say \\"I don\'t know\\"."\n    return llm(prompt)',
                [
                    X(
                        'calls = []\nr = answer("mortgage rates?", [("p1", "Refund window is 30 days.")], lambda p: calls.append(p) or "x")\nassert r == "I don\'t know." and calls == [], (r, calls)',
                        "refuses without calling the model",
                    ),
                    X(
                        'seen = []\nr = answer("refund window", [("p1", "Refund window is 30 days."), ("p2", "Branch hours 9-5")], lambda p: seen.append(p) or "30 days.")\nassert r == "30 days." and len(seen) == 1\nassert \'<doc id="p1">Refund window is 30 days.</doc>\' in seen[0]\nassert "refund window" in seen[0].lower() and "don\'t know" in seen[0].lower()',
                        "grounds the prompt in the retrieved docs",
                    ),
                ],
            ),
        ],
    ),
)
