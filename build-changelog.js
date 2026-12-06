// Builds changelog.html from changelog/entries.json. Run: node build-changelog.js
const fs = require('fs');
const path = require('path');

const entries = JSON.parse(fs.readFileSync(path.join(__dirname, 'changelog', 'entries.json'), 'utf8'));
const TAGS = { new: 'New', change: 'Changed', fix: 'Fixed', remove: 'Removed' };
const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

const sections = entries.map(entry => `
  <section class="release">
    <h2><time datetime="${escape(entry.date)}">${escape(day(entry.date))}</time> <span class="title">${escape(entry.title)}</span></h2>
    <ul>${entry.changes.map(change => `
      <li data-tag="${escape(change.tag)}">
        <span class="tag ${escape(change.tag)}">${escape(TAGS[change.tag] || change.tag)}</span>
        <span class="area">${escape(change.area)}</span>
        <span class="text">${escape(change.text)}${change.note ? ` <em class="note">${escape(change.note)}</em>` : ''}</span>
      </li>`).join('')}
    </ul>
  </section>`).join('');

const filters = Object.entries(TAGS).map(([key, label]) => `<button type="button" data-filter="${key}">${label}</button>`).join('');

fs.writeFileSync(path.join(__dirname, 'changelog.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rubix changelog</title>
  <meta name="description" content="Everything that has changed in the Rubix launcher and mod.">
  <style>
    :root { color-scheme: dark; font-family: system-ui, sans-serif; line-height: 1.6; }
    body { margin: 0; background: #111317; color: #e8eaed; }
    main { max-width: 760px; margin: 0 auto; padding: 48px 24px; }
    h1 { font-size: 36px; margin: 0 0 4px; }
    h2 { font-size: 18px; margin: 40px 0 10px; border-bottom: 1px solid #2a2e35; padding-bottom: 8px; }
    h2 .title { color: #a8adb6; font-weight: normal; margin-left: 8px; }
    a { color: #8ab4f8; }
    .lead { color: #a8adb6; margin: 0 0 24px; }
    .tools { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
    .tools input { flex: 1 1 200px; padding: 6px 10px; border-radius: 8px; border: 1px solid #3a3f48; background: #1a1d23; color: inherit; font: inherit; }
    .tools button { padding: 6px 12px; border-radius: 999px; border: 1px solid #3a3f48; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .tools button.on { background: #8ab4f8; color: #111317; border-color: #8ab4f8; }
    ul { list-style: none; margin: 0; padding: 0; }
    li { display: grid; grid-template-columns: 78px 120px 1fr; gap: 10px; padding: 6px 0; align-items: baseline; }
    li[hidden], .release[hidden] { display: none; }
    .tag { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; text-align: center; border-radius: 6px; padding: 1px 6px; }
    .tag.new { background: #1e3a2a; color: #7ddc9b; }
    .tag.change { background: #1f2f4a; color: #8ab4f8; }
    .tag.fix { background: #4a3a1a; color: #f0c36d; }
    .tag.remove { background: #4a2326; color: #f28b82; }
    .area { color: #a8adb6; font-size: 14px; }
    .note { color: #f0c36d; font-style: normal; font-size: 13px; margin-left: 6px; }
    .none { color: #a8adb6; display: none; }
    footer { margin-top: 56px; border-top: 1px solid #2a2e35; padding-top: 16px; font-size: 14px; color: #a8adb6; }
    @media (max-width: 560px) { li { grid-template-columns: 78px 1fr; } .area { grid-column: 2; } .text { grid-column: 1 / -1; } }
  </style>
</head>
<body>
<main>
  <h1>Changelog</h1>
  <p class="lead">Everything that changes in the Rubix launcher and mod, newest first. Rubix is still in development. <a href="index.html">Back to the Rubix page</a></p>
  <div class="tools">
    <input id="search" type="search" placeholder="Search the changes" aria-label="Search the changes">
    ${filters}
  </div>
${sections}
  <p class="none" id="none">Nothing matches.</p>
  <footer>
    <p>NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.</p>
  </footer>
</main>
<script>
  // Filters the lines by the kind of change picked, and by the words typed.
  const rows = [...document.querySelectorAll('li')];
  const releases = [...document.querySelectorAll('.release')];
  const search = document.getElementById('search');
  const picked = new Set();
  function show() {
    const words = search.value.trim().toLowerCase();
    for (const row of rows) {
      row.hidden = (picked.size > 0 && !picked.has(row.dataset.tag)) || (words && !row.textContent.toLowerCase().includes(words));
    }
    for (const release of releases) {
      release.hidden = !release.querySelector('li:not([hidden])');
    }
    document.getElementById('none').style.display = releases.every(release => release.hidden) ? 'block' : 'none';
  }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.filter;
    picked.has(key) ? picked.delete(key) : picked.add(key);
    button.classList.toggle('on', picked.has(key));
    show();
  }));
  search.addEventListener('input', show);
</script>
</body>
</html>
`);
console.log('Wrote changelog.html with', entries.length, 'releases');
