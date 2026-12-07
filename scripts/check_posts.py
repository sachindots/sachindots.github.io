#!/usr/bin/env python3
"""Check every post in _posts/ against the blog's front-matter rules. Exit 1 on any problem."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME = re.compile(r"^(\d{4}-\d{2}-\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$")
YT_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
IG_URL = re.compile(r"^https://www\.instagram\.com/(reel|p)/[A-Za-z0-9_-]+/$")


def front_matter(text):
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
    if not m:
        return None, ""
    fields = {}
    for line in m.group(1).splitlines():
        kv = re.match(r"^([a-z_]+):\s*(.*)$", line)
        if kv:
            fields[kv.group(1)] = kv.group(2).strip().strip('"').strip("'")
    return fields, m.group(2)


def check(path):
    problems = []
    name = NAME.match(path.name)
    if not name:
        return [f"file name must be YYYY-MM-DD-lowercase-slug.md"]
    fm, body = front_matter(path.read_text(encoding="utf-8"))
    if fm is None:
        return ["missing front matter between --- lines"]
    for key in ("title", "description", "tags"):
        if not fm.get(key):
            problems.append(f"missing {key}")
    if fm.get("date") and not fm["date"].startswith(name.group(1)):
        problems.append(f"date {fm['date']} does not match file name {name.group(1)}")
    if len(fm.get("description", "")) > 160:
        problems.append(f"description is {len(fm['description'])} chars, keep it under 160 for search results")
    if fm.get("tags") and not fm["tags"].startswith("["):
        problems.append("tags must be a list like [AI, Security]")
    yt, ig = fm.get("youtube_id"), fm.get("instagram")
    if not yt and not ig and not fm.get("image"):
        problems.append("a post without youtube_id or instagram needs image: for cards and search")
    if fm.get("video", "").startswith("/") and not (ROOT / fm["video"].lstrip("/")).is_file():
        problems.append(f"video {fm['video']} does not exist")
    if yt and not YT_ID.match(yt):
        problems.append(f"youtube_id {yt!r} is not an 11-character video id")
    if ig and not IG_URL.match(ig):
        problems.append(f"instagram {ig!r} must look like https://www.instagram.com/reel/CODE/")
    if yt and not fm.get("image"):
        problems.append(f"set image: https://i.ytimg.com/vi/{yt}/hqdefault.jpg so shares and search show the video frame")
    if ig and not yt and not fm.get("image"):
        problems.append("Instagram-only posts need image: (a thumbnail in assets/img/posts/) for cards and search")
    if fm.get("image", "").startswith("/") and not (ROOT / fm["image"].lstrip("/")).is_file():
        problems.append(f"image {fm['image']} does not exist")
    words = len(re.findall(r"\w+", body))
    if words < 150:
        problems.append(f"body is {words} words, write at least 150 so search engines have something to index")
    return problems


def main():
    posts = sorted((ROOT / "_posts").glob("*.md"))
    failed = 0
    for p in posts:
        for problem in check(p):
            print(f"{p.relative_to(ROOT)}: {problem}")
            failed += 1
    print(f"checked {len(posts)} posts, {failed} problems")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
