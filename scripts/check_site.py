"""Validate generated output, local links, RSS, and search data."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json, re, sys, xml.etree.ElementTree as ET


def check(destination):
    root = Path(destination).resolve()
    assert root.is_dir(), 'Run bundle exec jekyll build first'
    for forbidden in ['studio', 'wordpress', 'scripts', 'vendor', '_drafts', '_posts', 'README.md', 'Figo Studio.command', 'Connect GitHub.command', 'demos.html', 'refined-demos.html']:
        assert not (root / forbidden).exists(), f'Excluded source leaked: {forbidden}'
    ET.parse(root / 'rss.xml')
    search = (root / 'search.html').read_text()
    records = json.loads(re.search(r'<script id="search-index" type="application/json">(.*?)</script>', search, re.S)[1])
    assert records, 'Search is empty'
    class Links(HTMLParser):
        def __init__(self):
            super().__init__(); self.links = []
        def handle_starttag(self, tag, attrs):
            for key, value in attrs:
                if key in ('href', 'src', 'action') and value:
                    self.links.append(value)
    failures = []
    for page in root.rglob('*.html'):
        source = page.read_text()
        assert '{% ' not in source and '{{ ' not in source, f'Unrendered Liquid: {page}'
        parser = Links(); parser.feed(source)
        for link in parser.links:
            parsed = urlsplit(link)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            path = unquote(parsed.path)
            target = (root / path.lstrip('/')) if path.startswith('/') else page.parent / path
            if target.is_dir(): target /= 'index.html'
            if not target.exists(): failures.append(f'{page.relative_to(root)} → {link}')
    assert not failures, 'Broken local links:\n' + '\n'.join(failures)
    print(f'Checked {len(list(root.rglob("*.html")))} pages, {len(records)} search records, RSS, and private-file exclusions.')

if __name__ == '__main__':
    check(sys.argv[1] if len(sys.argv) > 1 else '_site')
