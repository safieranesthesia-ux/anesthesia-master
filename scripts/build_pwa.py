#!/usr/bin/env python3
"""Build index.html (PWA edition) from the Anesthesia Master source HTML.

Usage:
  python scripts/build_pwa.py                       # local defaults
  python scripts/build_pwa.py /path/to/source.html  # explicit source
  python scripts/build_pwa.py /path/to/source.html /path/to/index.html
  python scripts/build_pwa.py --url https://host/app.html [out.html]

The build performs three verified injections on the source app:
  1. deep-link hook:  xi.useState("home") -> xi.useState(window.__PWA_TAB__())
  2. head block:      manifest / theme-color / icons / apple metas / __PWA_TAB__ / pwa.js
and asserts the document structure stays intact.
"""
import os
import re
import sys
import urllib.request

HOOK = 'xi.useState("home")'
HOOK_NEW = 'xi.useState(window.__PWA_TAB__())'
ANCHOR = '</style>\n</head>'

HEAD_BLOCK = '''<!-- ===== Anesthesia Master PWA v2 — Offline-First layer ===== -->
<script>window.__PWA_TAB__=function(){try{var m=location.search.match(/[?&]tab=([a-z_]+)/)||location.hash.match(/^#tab=([a-z_]+)/);return m?m[1]:"home"}catch(e){return"home"}};</script>
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#1F3A93">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="AnesthMaster">
<script src="pwa.js" defer></script>
<!-- ===== /Anesthesia Master PWA v2 ===== -->
</style>
</head>'''


def main():
    argv = sys.argv[1:]
    here = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.normpath(os.path.join(here, '..'))

    src_html = None
    if argv and argv[0] == '--url':
        url = argv[1]
        req = urllib.request.Request(url, headers={'User-Agent': 'anesthesia-pwa-build/2.0'})
        with urllib.request.urlopen(req, timeout=90) as r:
            src_html = r.read().decode('utf-8')
        argv = argv[2:]

    if src_html is not None:
        # --url flow: the remaining argv is the optional output path
        out_path = argv[0] if argv else os.path.join(repo, 'index.html')
        argv = []
    else:
        out_path = argv[1] if len(argv) > 1 else os.path.join(repo, 'index.html')

    if src_html is None:
        src_path = argv[0] if argv else os.path.normpath(os.path.join(repo, '..', 'master-anesthesia-pro.html'))
        with open(src_path, encoding='utf-8') as f:
            src_html = f.read()
        print(f'source : {src_path} ({len(src_html):,} chars)')

    orig_len = len(src_html)

    # 0. strip platform-injected badge scripts (e.g. /.__zcode/... served by some hosts)
    src_html, n_strip = re.subn(
        r'<script src="/\\.__zcode/[^"]*"[^>]*>\\s*</script>\\s*', '', src_html)
    if n_strip:
        print(f'sanitized: removed {n_strip} platform-injected script tag(s)')

    # 1. deep-link hook
    n = src_html.count(HOOK)
    assert n == 1, f'hook anchor count = {n} (need exactly 1)'
    src_html = src_html.replace(HOOK, HOOK_NEW)

    # 2. head block
    n = src_html.count(ANCHOR)
    assert n == 1, f'head anchor count = {n} (need exactly 1)'
    src_html = src_html.replace(ANCHOR, HEAD_BLOCK)

    # sanity
    assert src_html.rstrip().endswith('</html>'), 'missing closing </html>'
    assert src_html.count('id="root"') == 1, 'app root missing'
    for token in ('rel="manifest"', 'src="pwa.js"', 'window.__PWA_TAB__', 'manifest.json'):
        assert token in src_html, f'missing injection token: {token}'

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(src_html)

    print(f'output : {out_path} ({len(src_html):,} chars, was {orig_len:,})')
    print('injections: deep-link hook OK, head block OK, </html> intact')
    print('BUILD OK')


if __name__ == '__main__':
    main()
