"""Exercise the complete Markdown publishing path in an isolated source copy."""
from pathlib import Path
import json, re, shutil, subprocess, tempfile
from check_site import check

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='figo-jekyll-test-') as tmp:
    source = Path(tmp) / 'source'
    shutil.copytree(root, source, ignore=shutil.ignore_patterns('.git', 'vendor', '_site', '.jekyll-cache', '.bundle', 'studio', 'wordpress'))
    sections = ['writing', 'investment-research', 'ai-lab', 'projects', 'readings']
    targets = ['writing.html', 'investment-research.html', 'ai-lab.html', 'prototyping.html', 'readings.html']
    for section in sections:
        (source / '_posts' / f'2026-12-09-fixture-{section}.md').write_text('---\n' +
          f'title: "Publishing fixture {section}"\nsection: {section}\n' +
          'description: "A test with quotes & punctuation."\ntags: ["Mind & Reasoning"]\n---\n\n## Body\n\n**Markdown works.**\n\n![Signature](/assets/signature.png)\n')
    (source / '_posts' / '2026-12-09-unpublished-fixture.md').write_text('---\ntitle: Hidden fixture\npublished: false\n---\nPrivate draft\n')
    (source / '_posts' / '2099-12-09-future-fixture.md').write_text('---\ntitle: Future fixture\n---\nNot yet\n')
    destination = Path(tmp) / 'built'
    subprocess.run(['bundle', 'exec', 'jekyll', 'build', '--source', str(source), '--destination', str(destination)], cwd=root, check=True)
    check(destination)
    index = (destination / 'index.html').read_text()
    search = (destination / 'search.html').read_text()
    rss = (destination / 'rss.xml').read_text()
    for section, target in zip(sections, targets):
        title = f'Publishing fixture {section}'
        assert title in index and title in search and title in rss
        listing = (destination / target).read_text()
        assert title in listing and 'data-tag="Mind &amp; Reasoning"' in listing
        for other in targets:
            if other != target: assert title not in (destination / other).read_text()
        article = (destination / 'posts' / f'fixture-{section}.html').read_text()
        assert '<strong>Markdown works.</strong>' in article
        assert '/css/ledger.css' in article and 'aria-current="page"' in article
    for title in ['Hidden fixture', 'Future fixture', 'Your title']:
        assert title not in index + search + rss
    for slug in ['unpublished-fixture', 'future-fixture', 'new-post']:
        assert not (destination / 'posts' / f'{slug}.html').exists()
    print('All five sections publish automatically; unpublished and future posts stay excluded.')
