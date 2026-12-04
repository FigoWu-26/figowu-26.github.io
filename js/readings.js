(() => {
  const form = document.getElementById('bookmark-form');
  const list = document.getElementById('bookmarks');
  const status = document.getElementById('bookmark-status');
  const key = 'figo-reading-bookmarks';
  let entries = [], selected = 'All';
  try { const saved = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(saved)) entries = saved.filter(e => e && typeof e.url === 'string' && /^https?:\/\//i.test(e.url)); }
  catch { status.textContent = 'Saved bookmarks could not be loaded.'; }
  function save(next) {
    try { localStorage.setItem(key, JSON.stringify(next)); entries = next; return true; }
    catch { status.textContent = 'Unable to save. Check that browser storage is enabled.'; return false; }
  }
  function render() {
    list.replaceChildren();
    document.querySelectorAll('#reading-tags button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === selected)));
    const shown = entries.filter(e => selected === 'All' || e.category === selected);
    if (!shown.length) { const p = document.createElement('p'); p.className = 'empty-note'; p.textContent = selected === 'All' ? 'No bookmarks yet. Add your first interesting read above.' : 'No bookmarks in this category yet.'; list.append(p); }
    shown.forEach(entry => {
      const article = document.createElement('article');
      const h = document.createElement('h3'), a = document.createElement('a');
      a.href = entry.url; a.textContent = entry.title; a.target = '_blank'; a.rel = 'noopener noreferrer'; h.append(a);
      const category = document.createElement('span'); category.className = 'tag'; category.textContent = entry.category;
      const note = document.createElement('p'); note.textContent = entry.note || '';
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove'; remove.setAttribute('aria-label', 'Remove ' + entry.title);
      remove.onclick = () => { if (save(entries.filter(e => e.id !== entry.id))) { status.textContent = 'Bookmark removed.'; render(); } };
      article.append(h, category, note, remove); list.append(article);
    });
  }
  document.querySelectorAll('#reading-tags button').forEach(b => b.onclick = () => { selected = b.dataset.category; render(); });
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    let url;
    try { url = new URL(data.get('url')); if (!['https:', 'http:'].includes(url.protocol)) throw Error(); }
    catch { status.textContent = 'Please enter an http or https link.'; return; }
    const title = String(data.get('title')).trim();
    if (!title) { status.textContent = 'Please enter a title.'; return; }
    if (entries.some(e => e.url === url.href)) { status.textContent = 'This link is already saved.'; return; }
    if (save([{ id: crypto.randomUUID(), title, url: url.href, category: data.get('category'), note: String(data.get('note')).trim() }, ...entries])) {
      selected = 'All'; form.reset(); status.textContent = 'Bookmark saved.'; render();
    }
  };
  render();
})();
