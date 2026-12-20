#!/usr/bin/env python3
"""정미년 사주 타로 — 단일 파일 조립.

src/index.template.html 의 자리표시자에 CSS와 JS 모듈을 그대로 끼워 넣는다.
외부 요청이 하나도 없는 정적 파일 하나가 나오고, GitHub Pages에 그대로 올릴 수 있다.
"""
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")

PARTS = {
    "{{CSS}}": "styles.css",
    "{{DATA}}": "data.js",
    "{{ENGINE}}": "engine.js",
    "{{COPY}}": "copy-saju.js",
    "{{READ}}": "reading.js",
    "{{ART}}": "tarot-art.js",
    "{{TAROT}}": "tarot-data.js",
    "{{APP}}": "app.js",
}


def read(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as f:
        return f.read()


def main():
    html = read("index.template.html")
    for key, name in PARTS.items():
        if key not in html:
            raise SystemExit("missing placeholder " + key)
        body = read(name)
        if "</script" in body or "</style" in body:
            raise SystemExit("module %s contains a closing tag that breaks inlining" % name)
        html = html.replace(key, body)
    if "{{" in html:
        raise SystemExit("unreplaced placeholder remains")
    out = os.path.join(ROOT, "index.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote %s (%.1f KB)" % (out, os.path.getsize(out) / 1024))


if __name__ == "__main__":
    main()
