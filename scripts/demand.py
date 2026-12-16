#!/usr/bin/env python3
"""Face Fund demand report: waitlist signups in Kit, by procedure, plan amount and city.

    python3 scripts/demand.py

Reads KIT_API_KEY (a Kit v4 key) from the environment or from .env in the repo root.
Counts confirmed and unconfirmed signups; unsubscribed ones are left out.
"""
import json, os, pathlib, urllib.request

API = "https://api.kit.com/v4"
GROUPS = ["Procedure", "Plan", "City"]  # tag prefixes, e.g. "Procedure: Facelift"


def key():
    if os.environ.get("KIT_API_KEY"):
        return os.environ["KIT_API_KEY"]
    env = pathlib.Path(__file__).resolve().parent.parent / ".env"
    for line in env.read_text().splitlines() if env.exists() else []:
        k, _, v = line.partition("=")
        if k.strip() == "KIT_API_KEY":
            return v.split("#")[0].strip()
    raise SystemExit("Set KIT_API_KEY in .env (a Kit v4 key: Settings → Developer).")


def get(path, k):
    req = urllib.request.Request(API + path, headers={"X-Kit-Api-Key": k, "Accept": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def pages(path, field, k):
    sep = "&" if "?" in path else "?"
    cursor = ""
    while True:
        d = get(f"{path}{sep}per_page=1000{cursor}", k)
        yield from d[field]
        if not d["pagination"]["has_next_page"]:
            return
        cursor = "&after=" + d["pagination"]["end_cursor"]


def main():
    k = key()
    tags = {t["name"]: t["id"] for t in pages("/tags", "tags", k)}
    people = {}  # tag name -> set of subscriber ids still on the list
    for name, tid in tags.items():
        people[name] = {s["id"] for s in pages(f"/tags/{tid}/subscribers?status=all", "subscribers", k)
                        if s.get("state") in ("active", "inactive")}

    everyone = people.get("Source: website calculator", set())
    print(f"# Face Fund demand\n\nSignups from the website calculator: **{len(everyone)}**\n")
    for g in GROUPS:
        rows = sorted(((n.split(": ", 1)[1], len(ids)) for n, ids in people.items() if n.startswith(g + ": ")),
                      key=lambda r: -r[1])
        print(f"## By {g.lower()}\n\n| {g} | Signups |\n|---|---|")
        for label, n in rows:
            print(f"| {label} | {n} |")
        print()

    procs = [n for n in people if n.startswith("Procedure: ")]
    bands = [n for n in people if n.startswith("Plan: ")]
    print("## Procedure × plan amount\n\n| Procedure | " + " | ".join(b[6:] for b in bands) + " |")
    print("|---|" + "---|" * len(bands))
    for p in procs:
        print(f"| {p[11:]} | " + " | ".join(str(len(people[p] & people[b])) for b in bands) + " |")


if __name__ == "__main__":
    main()
