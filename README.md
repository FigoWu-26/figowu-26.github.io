# Figo Wu — Markdown publishing

This is the Ledger website, built with Jekyll. Its existing colors, typography,
compact cards, navigation, and dark mode are shared by every page and post.

## Publish a post

Create `_posts/2026-12-10-my-new-post.md` (use your actual publication date):

```markdown
---
title: "My new post"
description: "A short summary for the cards, search results, and RSS."
section: writing
tags: [learning, notes]
---

Write your opening paragraph here.

## A heading

Use **bold**, *italics*, [links](https://example.com), lists, and code blocks.

![Describe the image](/assets/images/my-photo.jpg)
```

Upload your image to `assets/images/` using the same filename as the Markdown link.
The title is supplied by the page layout, so start your body with text or `##`.

Choose exactly one section:

- `writing` → Writing
- `investment-research` → Investment Research
- `ai-lab` → AI Lab
- `projects` → Projects
- `readings` → Readings

New posts automatically appear in Latest (the five newest posts across all
sections), All posts, their section page, search, and RSS. The four homepage
section cards show the three newest posts in each section. Tags are generated
from posts, including tags with spaces such as `["Mind & Reasoning"]`.
Existing project cards remain alongside new project posts. Readings posts are
public; the separate browser-saved bookmarks are still local to that browser.

New posts use `/posts/my-new-post.html`. Optionally add
`permalink: /writing/my-new-post.html` to choose a stable URL. The eight migrated
articles already have explicit permalinks to preserve their original links.
Avoid changing a published filename or permalink, as existing links may break.

Once this migration is deployed, commit your file and images to the `main` branch
in GitHub. The **Publish website** action builds and deploys the updated site.
You can do this entirely in GitHub's browser editor: open `_posts`, choose
**Add file → Create new file**, paste your Markdown, then commit the change.
Local edits are not published until committed and pushed to GitHub.

## Drafts and dates

Keep work in progress in `_drafts/`, or use `published: false` in the front matter.
The included `_drafts/new-post.md` is a template. To publish it, copy it into
`_posts/` with a dated filename, edit it, and remove `published: false`.

The repository is public: committed draft source can still be read on GitHub,
even though it is omitted from the website. Keep private drafts only on your Mac.
Future-dated posts are omitted until a build happens after their date. Builds run
when you commit changes or manually run **Publish website**; dates alone do not
trigger publication.

## Preview on your Mac

Requires Ruby 3.3 and Bundler:

```sh
bundle install
bundle exec jekyll serve --host 127.0.0.1 --port 4173
```

Open http://127.0.0.1:4173. Jekyll rebuilds when you save a post. To preview drafts,
add `--drafts --unpublished` to the serve command. Never use those flags for a
production build.

## Check the site

```sh
bundle exec jekyll build
python3 scripts/check_site.py
python3 scripts/test_publishing.py
```

The publishing test builds temporary copies with a new post in each section and
checks the homepage, section listings, tags, search, RSS, draft exclusion, and
private-file exclusion. It does not add test content to your real posts.

## GitHub Pages setup (one time)

In this repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
The workflow is `.github/workflows/pages.yml`; it builds Jekyll and uploads only
`_site`. It uses GitHub's built-in deployment credentials, with no extra secrets.
The website URL is https://figowu-26.github.io.

`_layouts/` and `_includes/` control the shared design; `css/ledger.css` is the
Ledger theme. `_data/projects.json` maintains the legacy project cards.
`_config.yml` excludes local tools, design demos, dependencies, and private studio
files. Do not upload the old studio or generated `_site` folder as source.
