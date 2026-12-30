"""Helix Logistics: the sample client database used by the SQL track."""

import random


def literal(value):
    """Write a Python value as a SQL literal."""
    if value is None:
        return "NULL"
    if isinstance(value, (int, float)):
        return repr(value)
    return "'" + str(value).replace("'", "''") + "'"


def insert(table, rows):
    return "".join(f"INSERT INTO {table} VALUES ({', '.join(map(literal, row))});\n" for row in rows)


def helix_sql():
    rnd = random.Random(7)
    cust = [
        (1, "Northwind Freight", "NA", "Enterprise", "2024-03-12"),
        (2, "Blue Harbor Shipping", "EMEA", "Enterprise", "2023-11-02"),
        (3, "Atlas Cold Chain", "NA", "Growth", "2025-01-20"),
        (4, "Kestrel Parts", "APAC", "Starter", "2025-06-01"),
        (5, "Maple Route Logistics", "NA", "Growth", "2024-08-15"),
        (6, "Orion Medical Supply", "EMEA", "Enterprise", "2024-01-30"),
        (7, "Sakura Retail Group", "APAC", "Enterprise", "2025-02-11"),
        (8, "Fjord Fisheries", "EMEA", "Starter", "2025-09-09"),
        (9, "Cactus Freight Co", None, "Growth", "2025-10-01"),
        (10, "Pampas Agro", "LATAM", "Growth", "2024-12-05"),
        (11, "Delta Pharma Freight", "NA", "Enterprise", "2023-07-19"),
        (12, "Quiet Owl Books", "NA", "Starter", "2026-02-14"),
    ]
    st = ["paid", "paid", "paid", "paid", "pending", "refunded", "cancelled"]
    orders, oid = [], 100
    for c in cust:
        n = {12: 0, 8: 1, 4: 2}.get(c[0], rnd.randint(3, 6))
        for _ in range(n):
            oid += 1
            m = rnd.randint(7, 12)
            d = f"2026-{m:02d}-{rnd.randint(1, 28):02d}"
            base = 9000 if c[3] == "Enterprise" else 3000 if c[3] == "Growth" else 800
            orders.append((oid, c[0], d, rnd.choice(st), round(base * rnd.uniform(0.4, 2.2), 2)))
    carriers = ["Fastline", "Polar Express Cargo", "Route 9", "BlueSky Air"]
    ships, sid = [], 500
    for o in orders:
        if o[3] in ("paid", "refunded"):
            sid += 1
            delay = rnd.choice([0, 0, 0, 1, 2, 3, 5, 8]) + (3 if carriers[sid % 4] == "Route 9" else 0)
            dd = None if rnd.random() < 0.15 else o[2]
            ships.append((sid, o[0], carriers[sid % 4], o[2], dd, delay))
    tickets, tid = [], 900
    for c in cust:
        for _ in range(rnd.randint(0, 3)):
            tid += 1
            sev = rnd.choice(["P1", "P2", "P2", "P3", "P3"])
            stt = rnd.choice(["open", "resolved", "resolved", "resolved"])
            hrs = None if stt == "open" else round(rnd.uniform(1, 60), 1)
            tickets.append((tid, c[0], f"2026-{rnd.randint(9, 12):02d}-{rnd.randint(1, 28):02d}", sev, stt, hrs))
    tickets.append((tid + 1, 1, "2026-12-03", "P1", "open", None))
    tickets.append((tid + 2, 6, "2026-12-04", "P1", "open", None))
    return (
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, region TEXT, tier TEXT, signed_on TEXT);\n"
        "CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), ordered_on TEXT, status TEXT, amount REAL);\n"
        "CREATE TABLE shipments (id INTEGER PRIMARY KEY, order_id INTEGER REFERENCES orders(id), carrier TEXT, shipped_on TEXT, delivered_on TEXT, delay_days INTEGER);\n"
        "CREATE TABLE tickets (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), opened_on TEXT, severity TEXT, status TEXT, resolved_hours REAL);\n"
        + insert("customers", cust)
        + insert("orders", orders)
        + insert("shipments", ships)
        + insert("tickets", tickets)
    )


HELIX_SCHEMA = """**Helix Logistics** (your client's ops database)
- `customers(id, name, region, tier, signed_on)` tier is Enterprise, Growth or Starter; region can be NULL
- `orders(id, customer_id, ordered_on, status, amount)` status: paid, pending, refunded, cancelled
- `shipments(id, order_id, carrier, shipped_on, delivered_on, delay_days)` delivered_on is NULL while in transit
- `tickets(id, customer_id, opened_on, severity, status, resolved_hours)` severity P1 to P3; resolved_hours is NULL while open
Dates are text like `2026-11-04`."""
