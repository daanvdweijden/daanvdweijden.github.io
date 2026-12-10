#!/usr/bin/env python3
"""
Tell search engines about changed pages via IndexNow (Bing, Yandex, Seznam,
Naver; Bing passes it on to DuckDuckGo, Ecosia and ChatGPT search). Google
doesn't use IndexNow: request indexing in Search Console by hand.

Run by the deploy workflow after the site is live:

    python3 -I scripts/indexnow.py <before-sha> <after-sha>

Only for new notes: a note whose index.mdx didn't exist at <before-sha>
or was still a draft there, and that is in the live sitemap now (so it is
public). Pings that note and /notes/. Edits, news and data updates send
nothing. The key is the public/<key>.txt
file, which IndexNow fetches to check the site is ours.
"""

import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

SITE = "https://daanvdweijden.com"
HOST = "daanvdweijden.com"
ROOT = Path(__file__).resolve().parent.parent
UA = "daanvdweijden.com-indexnow/1.0"
NOTE = re.compile(r"^src/content/notes/([^/]+)/index\.mdx$")


def key() -> str:
    keys = [p.stem for p in (ROOT / "public").glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem)]
    if len(keys) != 1:
        sys.exit(f"expected one IndexNow key file in public/, found {len(keys)}")
    return keys[0]


def git(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)


def new_notes(before: str, after: str) -> list[str]:
    """Slugs of notes that were absent or a draft at `before`."""
    if not before or set(before) == {"0"}:
        return []
    files = git("diff", "--name-only", before, after).stdout.split()
    slugs = []
    for f in files:
        if not (m := NOTE.match(f)):
            continue
        old = git("show", f"{before}:{f}")
        if old.returncode != 0 or re.search(r"^draft:\s*true\s*$", old.stdout, re.M):
            slugs.append(m[1])
    return slugs


def live_urls() -> set[str]:
    req = urllib.request.Request(f"{SITE}/sitemap-0.xml", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return set(re.findall(r"<loc>([^<]+)</loc>", r.read().decode()))


def main() -> None:
    before, after = sys.argv[1], sys.argv[2]
    live = live_urls()
    notes = [f"{SITE}/notes/{s}/" for s in new_notes(before, after) if f"{SITE}/notes/{s}/" in live]
    if not notes:
        print("IndexNow: no new notes")
        return
    urls = set(notes) | {f"{SITE}/notes/"}
    k = key()
    body = {"host": HOST, "key": k, "keyLocation": f"{SITE}/{k}.txt", "urlList": sorted(urls)}
    req = urllib.request.Request("https://api.indexnow.org/indexnow", method="POST",
                                 data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        print(f"IndexNow: {r.status} for", *sorted(urls), sep="\n  ")


if __name__ == "__main__":
    main()
